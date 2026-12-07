import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { seedDatabase } from '../src/seed/seed.js';

let mongod;
let adminToken;

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedDatabase();
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('GET /api/health returns ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('Admin authentication & protected route guard', async () => {
  const unauth = await request(app).get('/api/orders');
  assert.equal(unauth.status, 401);

  const loginRes = await request(app).post('/api/auth/login').send({
    email: process.env.ADMIN_EMAIL || 'admin@novira.in',
    password: process.env.ADMIN_PASSWORD || 'NoviraAdmin@2026',
  });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.token);
  assert.equal(loginRes.body.user.role, 'owner');
  adminToken = loginRes.body.token;

  const meRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.email, 'admin@novira.in');
});

test('Store settings, categories, and products CRUD + low-stock', async () => {
  const settingsRes = await request(app).get('/api/settings');
  assert.equal(settingsRes.status, 200);
  assert.equal(settingsRes.body.settings.brandName, 'NOVIRA');
  assert.ok(settingsRes.body.settings.heroProduct);

  const catCreate = await request(app)
    .post('/api/categories')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: { en: 'Phone Covers', hi: 'फोन कवर' },
      description: { en: 'Minimalist cases', hi: 'मिनिमलिस्ट केस' },
      isVisible: true,
    });
  assert.equal(catCreate.status, 201);
  const newCategoryId = catCreate.body.category._id;

  const prodCreate = await request(app)
    .post('/api/products')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: { en: 'Studio Matte Phone Case', hi: 'स्टूडियो मैट फोन केस' },
      category: newCategoryId,
      price: 599,
      colorVariants: [{ name: { en: 'Warm Sand', hi: 'सैंड' }, hex: '#C8B8A2', stock: 2 }],
      lowStockThreshold: 5,
    });
  assert.equal(prodCreate.status, 201);
  assert.equal(prodCreate.body.product.totalStock, 2);

  const lowStockRes = await request(app)
    .get('/api/products/low-stock')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(lowStockRes.status, 200);
  assert.ok(lowStockRes.body.products.some((p) => p.sku === 'NVR-CLU-004' || p.totalStock <= 5));
});

test('Coupon validation & Order lifecycle + tracking', async () => {
  const couponRes = await request(app)
    .post('/api/coupons/validate')
    .send({ code: 'FIRST10', subtotal: 1299 });
  assert.equal(couponRes.status, 200);
  assert.equal(couponRes.body.discountAmount, 130);

  const productsRes = await request(app).get('/api/products?search=Astra');
  assert.equal(productsRes.status, 200);
  const astra = productsRes.body.products[0];
  assert.ok(astra);

  const orderRes = await request(app).post('/api/orders').send({
    customerName: 'Priya Verma',
    customerPhone: '+91 98111 22334',
    items: [{ productId: astra._id, quantity: 1, colorName: 'Warm Sand' }],
    couponCode: 'FIRST10',
    sessionId: 'test-session-1',
  });
  assert.equal(orderRes.status, 201);
  assert.equal(orderRes.body.order.totalAmount, 1169);

  const trackById = await request(app).get(`/api/orders/track?query=${orderRes.body.order.orderNumber}`);
  assert.equal(trackById.status, 200);
  assert.equal(trackById.body.orders[0].status, 'confirmed');

  const trackByPhone = await request(app).get('/api/orders/track?query=9811122334');
  assert.equal(trackByPhone.status, 200);
  assert.ok(trackByPhone.body.orders.length >= 1);

  const updateRes = await request(app)
    .put(`/api/orders/${orderRes.body.order._id}/status`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'packed', note: 'Quality checked' });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.order.status, 'packed');
});

test('Video call slot booking prevents double booking', async () => {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const availRes = await request(app).get(`/api/video-calls/available?date=${tomorrow}`);
  assert.equal(availRes.status, 200);
  assert.ok(availRes.body.slots.length >= 4);

  const book1 = await request(app).post('/api/video-calls/book').send({
    date: tomorrow,
    timeSlot: '11:00 AM',
    customerName: 'Aarav',
    customerPhone: '9988776655',
    sessionId: 'test-session-1',
  });
  assert.equal(book1.status, 201);

  const book2 = await request(app).post('/api/video-calls/book').send({
    date: tomorrow,
    timeSlot: '11:00 AM',
    customerName: 'Neha',
    customerPhone: '9988776600',
  });
  assert.equal(book2.status, 409);
});

test('Analytics event tracking & dashboard aggregation', async () => {
  const evRes = await request(app).post('/api/analytics/event').send({
    sessionId: 'test-session-2',
    eventType: 'zero_result_search',
    searchQuery: 'leather belt',
    searchResultsCount: 0,
    trafficSource: 'Instagram',
  });
  assert.equal(evRes.status, 201);

  const dashRes = await request(app)
    .get('/api/analytics/dashboard?days=14')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(dashRes.status, 200);
  assert.ok(dashRes.body.summary.totalOrders >= 3);
  assert.ok(dashRes.body.zeroResultSearches.some((z) => z.keyword === 'leather belt'));
  assert.ok(dashRes.body.funnel.length === 6);
});
