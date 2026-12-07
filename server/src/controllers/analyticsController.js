import { AnalyticsEvent, Order, Product, VideoCallSlot } from '../models/index.js';

export const trackEvent = async (req, res, next) => {
  try {
    const {
      sessionId,
      visitorId,
      eventType,
      productId,
      categoryId,
      searchQuery,
      searchResultsCount,
      trafficSource,
      utm,
      metadata,
    } = req.body;

    if (!sessionId || !eventType) {
      return res.status(400).json({ message: 'sessionId and eventType are required' });
    }

    const event = await AnalyticsEvent.create({
      sessionId,
      visitorId: visitorId || sessionId,
      eventType,
      product: productId || null,
      category: categoryId || null,
      searchQuery: (searchQuery || '').trim(),
      searchResultsCount: searchResultsCount ?? null,
      trafficSource: trafficSource || 'Direct',
      utm: utm || {},
      metadata: metadata || {},
    });

    if (eventType === 'product_click_3d' && productId) {
      await Product.findByIdAndUpdate(productId, { $inc: { viewCount: 1 } });
    }

    return res.status(201).json({ eventId: event._id });
  } catch (error) {
    return next(error);
  }
};

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const days = Math.min(90, Math.max(7, Number(req.query.days) || 14));
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [
      uniqueVisitorsAgg,
      totalPageViews,
      trafficSourcesAgg,
      funnelAgg,
      dailyVisitsAgg,
      dailyOrdersAgg,
      topSearchesAgg,
      zeroResultSearchesAgg,
      peakHoursAgg,
      topProducts,
      orders,
      bookedCalls,
      addToCartEvents,
    ] = await Promise.all([
      AnalyticsEvent.distinct('visitorId', { createdAt: { $gte: since } }),
      AnalyticsEvent.countDocuments({ eventType: 'page_view', createdAt: { $gte: since } }),
      AnalyticsEvent.aggregate([
        { $match: { eventType: 'page_view', createdAt: { $gte: since } } },
        { $group: { _id: '$trafficSource', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { eventType: 'page_view', createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            visits: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            orders: { $sum: 1 },
            revenue: { $sum: '$totalAmount' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        {
          $match: {
            eventType: { $in: ['search', 'zero_result_search'] },
            searchQuery: { $ne: '' },
            createdAt: { $gte: since },
          },
        },
        {
          $group: {
            _id: { $toLower: '$searchQuery' },
            count: { $sum: 1 },
            avgResults: { $avg: '$searchResultsCount' },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      AnalyticsEvent.aggregate([
        {
          $match: {
            eventType: 'zero_result_search',
            searchQuery: { $ne: '' },
            createdAt: { $gte: since },
          },
        },
        {
          $group: {
            _id: { $toLower: '$searchQuery' },
            count: { $sum: 1 },
            lastSearchedAt: { $max: '$createdAt' },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 12 },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { eventType: 'page_view', createdAt: { $gte: since } } },
        {
          $group: {
            _id: {
              dayOfWeek: { $dayOfWeek: '$createdAt' },
              hour: { $hour: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      Product.find({ status: { $ne: 'draft' } })
        .sort({ viewCount: -1, orderCount: -1 })
        .limit(8)
        .select('title price discountPrice viewCount orderCount totalStock lowStockThreshold images'),
      Order.find({ status: { $ne: 'cancelled' } }).sort({ createdAt: -1 }),
      VideoCallSlot.find({ status: { $in: ['booked', 'completed'] } }).populate('booking.product'),
      AnalyticsEvent.find({
        eventType: { $in: ['add_to_cart', 'cart_abandoned'] },
        createdAt: { $gte: since },
      })
        .populate('product', 'title price images')
        .sort({ createdAt: -1 })
        .limit(100),
    ]);

    // Build daily series merging visits and sales
    const visitsByDate = new Map(dailyVisitsAgg.map((d) => [d._id, d.visits]));
    const ordersByDate = new Map(dailyOrdersAgg.map((d) => [d._id, d]));
    const dailySeries = [];
    for (let i = days - 1; i >= 0; i -= 1) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const key = dt.toISOString().slice(0, 10);
      const ord = ordersByDate.get(key);
      dailySeries.push({
        date: key,
        label: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        visits: visitsByDate.get(key) || 0,
        orders: ord?.orders || 0,
        revenue: ord?.revenue || 0,
      });
    }

    // Build Funnel
    const funnelCounts = new Map(funnelAgg.map((f) => [f._id, f.count]));
    const confirmedOrdersCount = orders.filter((o) => o.createdAt >= since).length;
    const funnel = [
      { stage: 'Page Visits', key: 'page_view', count: funnelCounts.get('page_view') || 0 },
      { stage: '3D Product Views', key: 'product_click_3d', count: funnelCounts.get('product_click_3d') || 0 },
      { stage: 'Add to Cart', key: 'add_to_cart', count: funnelCounts.get('add_to_cart') || 0 },
      { stage: 'Video Calls Booked', key: 'book_video_call', count: funnelCounts.get('book_video_call') || 0 },
      { stage: 'WhatsApp Initiated', key: 'whatsapp_order_initiated', count: funnelCounts.get('whatsapp_order_initiated') || 0 },
      { stage: 'Orders Confirmed', key: 'order_confirmed', count: Math.max(funnelCounts.get('order_confirmed') || 0, confirmedOrdersCount) },
    ];

    // Identify abandoned cart sessions (sessions with add_to_cart or cart_abandoned and no order_confirmed)
    const confirmedSessionIds = new Set(
      (
        await AnalyticsEvent.find({
          eventType: { $in: ['order_confirmed', 'whatsapp_order_initiated'] },
          createdAt: { $gte: since },
        }).select('sessionId')
      ).map((e) => e.sessionId)
    );

    const abandonedBySession = new Map();
    for (const ev of addToCartEvents) {
      if (!confirmedSessionIds.has(ev.sessionId) && !abandonedBySession.has(ev.sessionId)) {
        abandonedBySession.set(ev.sessionId, {
          sessionId: ev.sessionId,
          productTitle: ev.product?.title?.en || ev.metadata?.productTitle || 'Cart Items',
          productPrice: ev.product?.price || ev.metadata?.totalAmount || 0,
          customerName: ev.metadata?.customerName || '',
          customerPhone: ev.metadata?.customerPhone || '',
          itemsCount: ev.metadata?.itemsCount || 1,
          lastActiveAt: ev.createdAt,
        });
      }
    }

    // Customer Segments (Repeat Buyers, High Spenders, Booked Call Did Not Buy)
    const ordersByPhone = new Map();
    for (const ord of orders) {
      const phone = ord.customerPhone;
      const existing = ordersByPhone.get(phone) || {
        customerName: ord.customerName,
        customerPhone: phone,
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: ord.createdAt,
      };
      existing.orderCount += 1;
      existing.totalSpent += ord.totalAmount;
      ordersByPhone.set(phone, existing);
    }

    const repeatBuyers = Array.from(ordersByPhone.values()).filter((c) => c.orderCount > 1);
    const highSpenders = Array.from(ordersByPhone.values()).filter((c) => c.totalSpent >= 2000);
    const bookedNotBought = bookedCalls
      .filter((slot) => !slot.booking?.convertedToOrder && !ordersByPhone.has(slot.booking?.customerPhone))
      .map((slot) => ({
        customerName: slot.booking?.customerName || 'Guest',
        customerPhone: slot.booking?.customerPhone || '',
        productTitle: slot.booking?.productTitle || 'Novira Bag',
        date: slot.date,
        timeSlot: slot.timeSlot,
      }));

    const totalRevenue = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);

    return res.json({
      summary: {
        uniqueVisitors: uniqueVisitorsAgg.length,
        totalPageViews,
        totalOrders: orders.length,
        totalRevenue,
        bookedCallsCount: bookedCalls.length,
        abandonedCartsCount: abandonedBySession.size,
      },
      trafficSources: trafficSourcesAgg.map((t) => ({ source: t._id || 'Direct', count: t.count })),
      dailySeries,
      funnel,
      topProducts: topProducts.map((p) => ({
        id: p._id,
        name: p.title?.en || 'Untitled',
        views: p.viewCount || 0,
        orders: p.orderCount || 0,
        stock: p.totalStock || 0,
        price: p.discountPrice > 0 ? p.discountPrice : p.price,
      })),
      topSearches: topSearchesAgg.map((s) => ({
        keyword: s._id,
        count: s.count,
        avgResults: Math.round(s.avgResults ?? 0),
      })),
      zeroResultSearches: zeroResultSearchesAgg.map((z) => ({
        keyword: z._id,
        count: z.count,
        lastSearchedAt: z.lastSearchedAt,
      })),
      peakHours: peakHoursAgg.map((p) => ({
        dayOfWeek: p._id.dayOfWeek,
        hour: p._id.hour,
        count: p.count,
      })),
      abandonedCarts: Array.from(abandonedBySession.values()).slice(0, 20),
      segments: {
        repeatBuyers,
        highSpenders,
        bookedNotBought,
      },
    });
  } catch (error) {
    return next(error);
  }
};
