import 'dotenv/config';
import { pathToFileURL } from 'url';
import { connectDB } from '../config/db.js';
import {
  AnalyticsEvent,
  Category,
  Coupon,
  Order,
  Product,
  StoreSettings,
  User,
  VideoCallSlot,
} from '../models/index.js';

export const seedDatabase = async () => {
  // 1. Seed Owner Admin
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@novira.in').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'NoviraAdmin@2026';
  const whatsappBusinessNumber = process.env.WHATSAPP_BUSINESS_NUMBER || '919876543210';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Novira Founder',
      email: adminEmail,
      passwordHash: adminPassword,
      role: 'owner',
      whatsappNumber: whatsappBusinessNumber,
    });
  }

  // 2. Seed Dynamic Categories
  const categorySeeds = [
    {
      name: { en: 'Everyday Totes', hi: 'एवरीडे टोट बैग्स' },
      slug: 'everyday-totes',
      description: {
        en: 'Structured work and travel totes designed for daily elegance.',
        hi: 'रोज़मर्रा की स्टाइल और सुविधा के लिए बने स्ट्रक्चर्ड टोट बैग्स।',
      },
      displayOrder: 0,
      isVisible: true,
      isComingSoon: false,
    },
    {
      name: { en: 'Crossbody Bags', hi: 'क्रॉसबॉडी बैग्स' },
      slug: 'crossbody-bags',
      description: {
        en: 'Hands-free silhouettes crafted for effortless city errands.',
        hi: 'हल्के और स्टाइलिश क्रॉसबॉडी बैग्स हर सफ़र के लिए।',
      },
      displayOrder: 1,
      isVisible: true,
      isComingSoon: false,
    },
    {
      name: { en: 'Backpacks', hi: 'बैकपैक्स' },
      slug: 'backpacks',
      description: {
        en: 'Minimalist laptop-ready packs with cushioned everyday comfort.',
        hi: 'लैपटॉप और रोज़ के सामान के लिए मिनिमलिस्ट बैकपैक्स।',
      },
      displayOrder: 2,
      isVisible: true,
      isComingSoon: false,
    },
    {
      name: { en: 'Clutches & Mini', hi: 'क्लच और मिनी बैग्स' },
      slug: 'clutches-mini',
      description: {
        en: 'Compact evening essentials with tactile finishes.',
        hi: 'शाम और खास मौकों के लिए कॉम्पैक्ट मिनी बैग्स।',
      },
      displayOrder: 3,
      isVisible: true,
      isComingSoon: false,
    },
    {
      name: { en: 'Apparel & Custom', hi: 'परिधान और कस्टम' },
      slug: 'apparel-custom',
      description: {
        en: 'Curated clothing, custom accessories, and phone covers arriving soon.',
        hi: 'कपड़े, कस्टम एक्सेसरीज़ और फोन कवर जल्द आ रहे हैं।',
      },
      displayOrder: 4,
      isVisible: true,
      isComingSoon: true,
    },
  ];

  const categoryMap = {};
  for (const cat of categorySeeds) {
    let doc = await Category.findOne({ slug: cat.slug });
    if (!doc) {
      doc = await Category.create(cat);
    }
    categoryMap[cat.slug] = doc;
  }

  // 3. Seed Signature Products
  const productSeeds = [
    {
      title: { en: 'The Astra Minimalist Tote', hi: 'एस्ट्रा मिनिमलिस्ट टोट' },
      slug: 'astra-minimalist-tote',
      subtitle: {
        en: 'Structured everyday tote with 14-inch laptop sleeve',
        hi: '14-इंच लैपटॉप स्लीव के साथ स्ट्रक्चर्ड टोट बैग',
      },
      description: {
        en: 'Structured, lightweight, and spacious enough for your daily essentials—crafted with durable vegan leather and smooth brass zippers.',
        hi: 'टिकाऊ वीगन लेदर और स्मूथ ब्रास ज़िपर से बना हल्का और स्पेशियस टोट बैग।',
      },
      highlights: [
        { en: 'Fits up to a 14-inch laptop + daily essentials', hi: '14-इंच लैपटॉप और रोज़मर्रा का सामान आसानी से फिट' },
        { en: 'Water-resistant matte finish with soft inner lining', hi: 'वॉटर-रेज़िस्टेंट मैट फ़िनिश और सॉफ्ट इनर लाइनिंग' },
        { en: 'Adjustable & detachable shoulder strap', hi: 'एडजस्टेबल और डिटैचेबल शोल्डर स्ट्रैप' },
        { en: 'Dimensions: 34 cm (L) × 12 cm (W) × 26 cm (H)', hi: 'आकार: 34 सेमी × 12 सेमी × 26 सेमी' },
      ],
      category: categoryMap['everyday-totes']._id,
      sku: 'NVR-TOT-001',
      price: 1599,
      discountPrice: 1299,
      images: [
        { url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80', alt: 'Astra Minimalist Tote front' },
        { url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80', alt: 'Astra Tote studio angle' },
        { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80', alt: 'Astra Tote texture' },
        { url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80', alt: 'Astra Tote lifestyle' },
      ],
      model3d: { url: '', format: '', proceduralShape: 'tote' },
      colorVariants: [
        { name: { en: 'Warm Sand', hi: 'वॉर्म सैंड' }, hex: '#C8B8A2', stock: 12, imageIndex: 0 },
        { name: { en: 'Classic Onyx', hi: 'क्लासिक ऑनिक्स' }, hex: '#23201E', stock: 9, imageIndex: 1 },
        { name: { en: 'Olive Mist', hi: 'ऑलिव मिस्ट' }, hex: '#6B705C', stock: 6, imageIndex: 2 },
      ],
      totalStock: 27,
      lowStockThreshold: 5,
      dimensions: '34 × 12 × 26 cm',
      material: 'Pebbled Vegan Leather',
      badge: 'Bestseller',
      status: 'active',
      isFeaturedHero: true,
      isFeaturedBestSeller: true,
      ratingAverage: 4.9,
      ratingCount: 42,
      reviews: [
        {
          customerName: 'Ananya Sharma',
          rating: 5,
          comment: 'Booked a 5-minute video look first and the Sand shade matched the call in person. Fits my MacBook Air effortlessly.',
          verified: true,
        },
      ],
      viewCount: 184,
      orderCount: 38,
    },
    {
      title: { en: 'Luna Crossbody Bag', hi: 'लूना क्रॉसबॉडी बैग' },
      slug: 'luna-crossbody-bag',
      subtitle: {
        en: 'Compact crescent sling with magnetic clasp',
        hi: 'मैग्नेटिक क्लैस्प वाला कॉम्पैक्ट क्रॉसबॉडी बैग',
      },
      description: {
        en: 'Designed for effortless hands-free days, Luna pairs a soft curved silhouette with organized dual compartments and brushed gold hardware.',
        hi: 'हल्का और कॉम्पैक्ट क्रॉसबॉडी बैग जिसमें डबल पॉकेट और स्मूथ हार्डवेयर मिलता है।',
      },
      highlights: [
        { en: 'Dual zippered compartments + quick-access card slot', hi: 'डबल ज़िपर कम्पार्टमेंट और कार्ड स्लॉट' },
        { en: 'Ultra-lightweight 340g construction', hi: 'बेहद हल्का 340 ग्राम वज़न' },
        { en: 'Dimensions: 24 cm (L) × 8 cm (W) × 17 cm (H)', hi: 'आकार: 24 सेमी × 8 सेमी × 17 सेमी' },
      ],
      category: categoryMap['crossbody-bags']._id,
      sku: 'NVR-CRB-002',
      price: 1399,
      discountPrice: 1199,
      images: [
        { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80', alt: 'Luna Crossbody main' },
        { url: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=80', alt: 'Luna Crossbody side' },
        { url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80', alt: 'Luna Crossbody detail' },
      ],
      model3d: { url: '', format: '', proceduralShape: 'crossbody' },
      colorVariants: [
        { name: { en: 'Classic Onyx', hi: 'क्लासिक ऑनिक्स' }, hex: '#1C1B1A', stock: 14, imageIndex: 0 },
        { name: { en: 'Espresso Tan', hi: 'एस्प्रेसो टैन' }, hex: '#6E4F3A', stock: 4, imageIndex: 1 },
      ],
      totalStock: 18,
      lowStockThreshold: 5,
      dimensions: '24 × 8 × 17 cm',
      material: 'Matte Vegan Grain',
      badge: 'Video Look Ready',
      status: 'active',
      isFeaturedHero: false,
      isFeaturedBestSeller: true,
      ratingAverage: 4.8,
      ratingCount: 29,
      viewCount: 132,
      orderCount: 24,
    },
    {
      title: { en: 'Sienna Structured Backpack', hi: 'सिएना स्ट्रक्चर्ड बैकपैक' },
      slug: 'sienna-structured-backpack',
      subtitle: {
        en: 'Clean architectural commuter pack with padded sleeve',
        hi: 'पैडेड लैपटॉप स्लीव के साथ मॉडर्न बैकपैक',
      },
      description: {
        en: 'A clean-lined commuter backpack built for college, studio, and weekend flights—featuring hidden anti-theft pocket and water-repellent finish.',
        hi: 'ऑफिस, कॉलेज और ट्रैवल के लिए डिज़ाइन किया गया स्टाइलिश और वॉटर-रिपेलेंट बैकपैक।',
      },
      highlights: [
        { en: 'Padded 15-inch laptop compartment', hi: 'पैडेड 15-इंच लैपटॉप पॉकेट' },
        { en: 'Hidden back passport & wallet zipper', hi: 'सुरक्षित बैक ज़िपर पॉकेट' },
        { en: 'Breathable shoulder padding for all-day carry', hi: 'आरामदायक पैडेड स्ट्रैप्स' },
      ],
      category: categoryMap['backpacks']._id,
      sku: 'NVR-BPK-003',
      price: 1999,
      discountPrice: 1699,
      images: [
        { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80', alt: 'Sienna Backpack front' },
        { url: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=80', alt: 'Sienna Backpack detail' },
      ],
      model3d: { url: '', format: '', proceduralShape: 'backpack' },
      colorVariants: [
        { name: { en: 'Stone Grey', hi: 'स्टोन ग्रे' }, hex: '#8A847C', stock: 3, imageIndex: 0 },
        { name: { en: 'Deep Espresso', hi: 'डीप एस्प्रेसो' }, hex: '#2C2520', stock: 8, imageIndex: 1 },
      ],
      totalStock: 11,
      lowStockThreshold: 5,
      dimensions: '30 × 14 × 40 cm',
      material: 'Water-Repellent Canvas & Vegan Trim',
      badge: 'New Arrival',
      status: 'active',
      isFeaturedHero: false,
      isFeaturedBestSeller: true,
      ratingAverage: 4.9,
      ratingCount: 19,
      viewCount: 98,
      orderCount: 15,
    },
    {
      title: { en: 'Vera Mini Bucket Bag', hi: 'वेरा मिनी बकेट बैग' },
      slug: 'vera-mini-bucket-bag',
      subtitle: {
        en: 'Drawstring silhouette with top handle & crossbody strap',
        hi: 'टॉप हैंडल और स्ट्रैप वाला मिनी बकेट बैग',
      },
      description: {
        en: 'Compact yet surprisingly roomy, Vera transitions effortlessly from brunch dates to evening outings with its soft cinched closure.',
        hi: 'ब्रंच से लेकर शाम की पार्टी तक हर मौके के लिए परफेक्ट कॉम्पैक्ट बकेट बैग।',
      },
      highlights: [
        { en: 'Includes removable inner zip pouch', hi: 'डिटैचेबल इनर ज़िप पाउच शामिल' },
        { en: 'Soft drawstring + magnetic snap', hi: 'ड्रॉस्ट्रिंग और मैग्नेटिक लॉक' },
        { en: 'Dimensions: 20 × 13 × 22 cm', hi: 'आकार: 20 × 13 × 22 सेमी' },
      ],
      category: categoryMap['clutches-mini']._id,
      sku: 'NVR-CLU-004',
      price: 1249,
      discountPrice: 999,
      images: [
        { url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80', alt: 'Vera Bucket Bag' },
        { url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80', alt: 'Vera Bucket detail' },
      ],
      model3d: { url: '', format: '', proceduralShape: 'clutch' },
      colorVariants: [
        { name: { en: 'Alabaster Cream', hi: 'क्रीम' }, hex: '#EAE4DA', stock: 3, imageIndex: 0 },
        { name: { en: 'Terracotta Clay', hi: 'टेराकोटा' }, hex: '#9E5B46', stock: 1, imageIndex: 1 },
      ],
      totalStock: 4, // Deliberately <= 5 to demonstrate Low-Stock Alert in Admin!
      lowStockThreshold: 5,
      dimensions: '20 × 13 × 22 cm',
      material: 'Supple Vegan Leather',
      badge: 'Low Stock',
      status: 'active',
      isFeaturedHero: false,
      isFeaturedBestSeller: true,
      ratingAverage: 4.8,
      ratingCount: 16,
      viewCount: 86,
      orderCount: 19,
    },
    {
      title: { en: 'Nora Architectural Work Tote', hi: 'नोरा वर्क टोट' },
      slug: 'nora-architectural-work-tote',
      subtitle: {
        en: 'Wide-base office tote with insulated bottle pocket',
        hi: 'ऑफिस और मीटिंग्स के लिए वाइड-बेस टोट बैग',
      },
      description: {
        en: 'Built to stand upright on your desk with reinforced base studs, central laptop divider, and dedicated tumbler sleeve.',
        hi: 'मज़बूत बेस, लैपटॉप डिवाइडर और बॉटल स्लीव के साथ डिज़ाइन किया गया प्रीमियम वर्क टोट।',
      },
      highlights: [
        { en: 'Structured base with 4 metal feet', hi: 'मज़बूत बेस और मेटल प्रोटेक्शन' },
        { en: 'Dedicated bottle & charger pockets', hi: 'बॉटल और चार्जर के लिए अलग पॉकेट' },
      ],
      category: categoryMap['everyday-totes']._id,
      sku: 'NVR-TOT-005',
      price: 1799,
      discountPrice: 1499,
      images: [
        { url: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=80', alt: 'Nora Work Tote' },
        { url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80', alt: 'Nora Work Tote side' },
      ],
      model3d: { url: '', format: '', proceduralShape: 'tote' },
      colorVariants: [
        { name: { en: 'Deep Espresso', hi: 'डीप एस्प्रेसो' }, hex: '#2C2520', stock: 10, imageIndex: 0 },
        { name: { en: 'Warm Taupe', hi: 'वॉर्म टौप' }, hex: '#A89B8C', stock: 7, imageIndex: 1 },
      ],
      totalStock: 17,
      lowStockThreshold: 5,
      dimensions: '38 × 14 × 28 cm',
      material: 'Saffiano Vegan Leather',
      badge: 'Video Look Ready',
      status: 'active',
      isFeaturedHero: false,
      isFeaturedBestSeller: false,
      ratingAverage: 4.9,
      ratingCount: 22,
      viewCount: 74,
      orderCount: 11,
    },
    {
      title: { en: 'Kaya Everyday Saddle Sling', hi: 'काया सैडल स्लिंग बैग' },
      slug: 'kaya-everyday-saddle-sling',
      subtitle: {
        en: 'Minimalist flap sling with stitched edge detailing',
        hi: 'स्टिच्ड एज डिटेलिंग वाला एवरीडे स्लिंग बैग',
      },
      description: {
        en: 'Slim profile that holds your phone, sunglasses, keys, and compact wallet without bulk.',
        hi: 'फोन, चश्मे और ज़रूरी सामान के लिए हल्का और स्लिम स्लिंग बैग।',
      },
      highlights: [
        { en: 'Wide woven strap for shoulder comfort', hi: 'आरामदायक चौड़ा स्ट्रैप' },
        { en: 'Scratch-resistant satin lining', hi: 'स्क्रैच-रेज़िस्टेंट लाइनिंग' },
      ],
      category: categoryMap['crossbody-bags']._id,
      sku: 'NVR-CRB-006',
      price: 1199,
      discountPrice: 949,
      images: [
        { url: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=80', alt: 'Kaya Sling' },
        { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80', alt: 'Kaya Sling detail' },
      ],
      model3d: { url: '', format: '', proceduralShape: 'crossbody' },
      colorVariants: [
        { name: { en: 'Warm Cognac', hi: 'कॉन्यैक' }, hex: '#8B5A3C', stock: 9, imageIndex: 0 },
        { name: { en: 'Studio Charcoal', hi: 'चारकोल' }, hex: '#1C1B1A', stock: 8, imageIndex: 1 },
      ],
      totalStock: 17,
      lowStockThreshold: 5,
      dimensions: '22 × 7 × 16 cm',
      material: 'Smooth Vegan Leather',
      badge: 'New Arrival',
      status: 'active',
      isFeaturedHero: false,
      isFeaturedBestSeller: false,
      ratingAverage: 4.7,
      ratingCount: 14,
      viewCount: 65,
      orderCount: 9,
    },
  ];

  const productMap = {};
  for (const prod of productSeeds) {
    let doc = await Product.findOne({ slug: prod.slug });
    if (!doc) {
      doc = await Product.create(prod);
    }
    productMap[prod.slug] = doc;
  }

  // 4. StoreSettings Singleton
  await StoreSettings.findOneAndUpdate(
    { singletonKey: 'novira_global_settings' },
    {
      $setOnInsert: {
        singletonKey: 'novira_global_settings',
        brandName: 'NOVIRA',
        whatsappBusinessNumber,
        instagramHandle: '@novira.official',
        supportEmail: 'care@novira.in',
        heroProduct: productMap['astra-minimalist-tote']._id,
        defaultVideoCallSlots: ['11:00 AM', '2:30 PM', '5:00 PM', '7:30 PM'],
        defaultLowStockThreshold: 5,
      },
    },
    { upsert: true, new: true }
  );

  // 5. Coupons
  const couponSeeds = [
    {
      code: 'FIRST10',
      description: '10% off on your first direct Novira order',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 999,
      maxDiscountAmount: 350,
      isActive: true,
      campaignName: 'Welcome D2C Launch',
    },
    {
      code: 'FESTIVE200',
      description: 'Flat ₹200 off on orders above ₹1,500',
      discountType: 'flat',
      discountValue: 200,
      minOrderAmount: 1500,
      isActive: true,
      campaignName: 'Festive Capsule',
    },
  ];

  for (const c of couponSeeds) {
    await Coupon.findOneAndUpdate({ code: c.code }, { $setOnInsert: c }, { upsert: true });
  }

  // 6. Sample Orders for Order Tracking & Admin Operations
  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    const astra = productMap['astra-minimalist-tote'];
    const luna = productMap['luna-crossbody-bag'];
    await Order.create([
      {
        orderNumber: 'NVR-1041',
        invoiceNumber: 'INV-2026-1041',
        customerName: 'Meera Nair',
        customerPhone: '9820112233',
        shippingAddress: 'Bandra West, Mumbai 400050',
        items: [
          {
            product: astra._id,
            title: astra.title.en,
            colorName: 'Warm Sand',
            colorHex: '#C8B8A2',
            quantity: 1,
            unitPrice: 1299,
            lineTotal: 1299,
            imageUrl: astra.images[0].url,
          },
        ],
        subtotal: 1299,
        discountAmount: 0,
        totalAmount: 1299,
        status: 'shipped',
        trackingNumber: 'DELHIVERY-99812',
        trackingUrl: 'https://www.delhivery.com/track/package/DELHIVERY-99812',
        paymentStatus: 'verified',
        source: 'whatsapp_checkout',
        statusHistory: [
          { status: 'confirmed', note: 'Order confirmed on WhatsApp', updatedAt: new Date(Date.now() - 86400000 * 3) },
          { status: 'packed', note: 'Quality checked and packed at Novira Studio', updatedAt: new Date(Date.now() - 86400000 * 2) },
          { status: 'shipped', note: 'Dispatched via Delhivery Express', updatedAt: new Date(Date.now() - 86400000) },
        ],
      },
      {
        orderNumber: 'NVR-1042',
        invoiceNumber: 'INV-2026-1042',
        customerName: 'Riya Kapoor',
        customerPhone: '9876543210',
        shippingAddress: 'Indiranagar, Bengaluru 560038',
        items: [
          {
            product: astra._id,
            title: astra.title.en,
            colorName: 'Warm Sand',
            colorHex: '#C8B8A2',
            quantity: 1,
            unitPrice: 1299,
            lineTotal: 1299,
            imageUrl: astra.images[0].url,
          },
          {
            product: luna._id,
            title: luna.title.en,
            colorName: 'Classic Onyx',
            colorHex: '#1C1B1A',
            quantity: 1,
            unitPrice: 1199,
            lineTotal: 1199,
            imageUrl: luna.images[0].url,
          },
        ],
        subtotal: 2498,
        discountAmount: 250,
        couponCode: 'FIRST10',
        totalAmount: 2248,
        status: 'packed',
        paymentStatus: 'verified',
        source: 'whatsapp_checkout',
        statusHistory: [
          { status: 'confirmed', note: 'Order received on WhatsApp', updatedAt: new Date(Date.now() - 43200000) },
          { status: 'packed', note: 'Packed with care; ready for pickup', updatedAt: new Date(Date.now() - 14400000) },
        ],
      },
    ]);
  }

  // 7. Sample Video Call Slot
  const today = new Date().toISOString().slice(0, 10);
  await VideoCallSlot.findOneAndUpdate(
    { date: today, timeSlot: '5:00 PM' },
    {
      $setOnInsert: {
        date: today,
        timeSlot: '5:00 PM',
        status: 'booked',
        booking: {
          product: productMap['astra-minimalist-tote']._id,
          productTitle: 'The Astra Minimalist Tote',
          colorSelected: 'Warm Sand',
          customerName: 'Kavya Mehta',
          customerPhone: '9811223344',
          notes: 'Would love to see laptop compartment size',
          bookedAt: new Date(),
        },
      },
    },
    { upsert: true }
  );

  // 8. Sample Analytics Events (only if empty)
  const analyticsCount = await AnalyticsEvent.countDocuments();
  if (analyticsCount === 0) {
    const astraId = productMap['astra-minimalist-tote']._id;
    const lunaId = productMap['luna-crossbody-bag']._id;
    const sources = ['Instagram', 'WhatsApp', 'Google', 'Direct'];
    const events = [];

    for (let dayOffset = 6; dayOffset >= 0; dayOffset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - dayOffset);
      for (let i = 0; i < 6; i += 1) {
        const sid = `seed-sess-${dayOffset}-${i}`;
        const src = sources[(dayOffset + i) % sources.length];
        events.push({ sessionId: sid, visitorId: sid, eventType: 'page_view', trafficSource: src, createdAt: date });
        if (i % 2 === 0) {
          events.push({
            sessionId: sid,
            visitorId: sid,
            eventType: 'product_click_3d',
            product: i % 4 === 0 ? astraId : lunaId,
            trafficSource: src,
            createdAt: date,
          });
        }
        if (i === 0) {
          events.push({
            sessionId: sid,
            visitorId: sid,
            eventType: 'add_to_cart',
            product: astraId,
            metadata: { productTitle: 'The Astra Minimalist Tote', totalAmount: 1299 },
            createdAt: date,
          });
        }
      }
    }

    events.push(
      { sessionId: 'seed-search-1', eventType: 'search', searchQuery: 'tote bag', searchResultsCount: 2 },
      { sessionId: 'seed-search-2', eventType: 'zero_result_search', searchQuery: 'phone cover', searchResultsCount: 0 },
      { sessionId: 'seed-search-3', eventType: 'zero_result_search', searchQuery: 'cotton kurti', searchResultsCount: 0 }
    );

    await AnalyticsEvent.insertMany(events);
  }

  return { adminEmail };
};

// Allow standalone CLI execution: `node src/seed/seed.js`
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  connectDB()
    .then(() => seedDatabase())
    .then(({ adminEmail }) => {
      console.log(`Seed complete! Admin account: ${adminEmail}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
