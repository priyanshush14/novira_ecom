import { AnalyticsEvent, Coupon, Order, Product } from '../models/index.js';
import { computeCouponDiscount } from './couponController.js';
import { escapeRegex, normalizePhone } from '../utils/helpers.js';

const generateOrderNumbers = async () => {
  const count = await Order.countDocuments();
  const seq = 1040 + count + 1;
  const rand = Math.floor(10 + Math.random() * 89);
  const orderNumber = `NVR-${seq}${rand}`;
  const year = new Date().getFullYear();
  const invoiceNumber = `INV-${year}-${seq}${rand}`;
  return { orderNumber, invoiceNumber };
};

export const createOrder = async (req, res, next) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      items,
      couponCode,
      paymentMethod,
      source,
      campaignUtm,
      notes,
      sessionId,
    } = req.body;

    if (!customerName || !customerPhone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: 'Customer name, WhatsApp phone number, and at least one item are required',
      });
    }

    const hydratedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product || item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found for item ${item.title || ''}` });
      }
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const unitPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
      const lineTotal = unitPrice * quantity;
      subtotal += lineTotal;

      hydratedItems.push({
        product: product._id,
        title: product.title?.en || item.title,
        colorName: item.colorName || '',
        colorHex: item.colorHex || '',
        sizeLabel: item.sizeLabel || '',
        quantity,
        unitPrice,
        lineTotal,
        imageUrl: product.images?.[0]?.url || item.imageUrl || '',
      });
    }

    let discountAmount = 0;
    let appliedCouponCode = '';
    if (couponCode && couponCode.trim()) {
      const coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase() });
      const check = computeCouponDiscount(coupon, subtotal);
      if (check.valid) {
        discountAmount = check.discountAmount;
        appliedCouponCode = coupon.code;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const shippingFee = 0;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
    const { orderNumber, invoiceNumber } = await generateOrderNumbers();

    const order = await Order.create({
      orderNumber,
      invoiceNumber,
      customerName: customerName.trim(),
      customerPhone: normalizePhone(customerPhone) || customerPhone.trim(),
      customerEmail: (customerEmail || '').trim(),
      shippingAddress: (shippingAddress || '').trim(),
      items: hydratedItems,
      couponCode: appliedCouponCode,
      discountAmount,
      subtotal,
      shippingFee,
      totalAmount,
      paymentMethod: paymentMethod || 'whatsapp_upi',
      source: source || 'whatsapp_checkout',
      campaignUtm: campaignUtm || {},
      notes: (notes || '').trim(),
      status: 'confirmed',
      statusHistory: [
        {
          status: 'confirmed',
          note: 'Order received via Novira WhatsApp Checkout',
          updatedAt: new Date(),
        },
      ],
    });

    await Promise.all(
      hydratedItems.map((it) =>
        Product.findByIdAndUpdate(it.product, { $inc: { orderCount: it.quantity } })
      )
    );

    if (sessionId) {
      await AnalyticsEvent.create({
        sessionId,
        eventType: 'order_confirmed',
        trafficSource: campaignUtm?.source ? 'UTM' : 'Direct',
        utm: campaignUtm || {},
        metadata: { orderNumber, totalAmount, customerPhone: order.customerPhone },
      });
    }

    return res.status(201).json({ order });
  } catch (error) {
    return next(error);
  }
};

export const trackOrder = async (req, res, next) => {
  try {
    const query = (req.query.query || '').trim();
    if (!query) {
      return res.status(400).json({ message: 'Please enter an Order ID or WhatsApp phone number' });
    }

    const normalizedDigits = normalizePhone(query);
    const cleanUpper = query.toUpperCase();

    const orders = await Order.find({
      $or: [
        { orderNumber: cleanUpper },
        ...(normalizedDigits.length >= 6
          ? [{ customerPhone: new RegExp(`${escapeRegex(normalizedDigits)}$`) }]
          : []),
      ],
    })
      .sort({ createdAt: -1 })
      .select(
        'orderNumber customerName items subtotal discountAmount totalAmount couponCode status statusHistory trackingNumber trackingUrl createdAt updatedAt'
      );

    if (orders.length === 0) {
      return res.status(404).json({
        message: 'No order found matching that Order ID or WhatsApp number',
      });
    }

    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ orderNumber: regex }, { customerName: regex }, { customerPhone: regex }];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, trackingNumber, trackingUrl, paymentStatus, paymentProofUrl } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (status && status !== order.status) {
      order.status = status;
      order.statusHistory.push({
        status,
        note: note || `Order status updated to ${status}`,
        updatedAt: new Date(),
      });
    } else if (note) {
      order.statusHistory.push({
        status: order.status,
        note,
        updatedAt: new Date(),
      });
    }

    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (trackingUrl !== undefined) order.trackingUrl = trackingUrl;
    if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;
    if (paymentProofUrl !== undefined) order.paymentProofUrl = paymentProofUrl;

    await order.save();
    return res.json({ order });
  } catch (error) {
    return next(error);
  }
};
