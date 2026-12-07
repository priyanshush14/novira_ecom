import mongoose from 'mongoose';

const analyticsEventSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      trim: true,
    },
    visitorId: {
      type: String,
      trim: true,
      default: '',
    },
    eventType: {
      type: String,
      required: true,
      enum: [
        'page_view',
        'product_click_3d',
        'product_photo_toggle',
        'add_to_cart',
        'remove_from_cart',
        'search',
        'zero_result_search',
        'book_video_call',
        'whatsapp_order_initiated',
        'order_confirmed',
        'cart_abandoned',
      ],
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    searchQuery: {
      type: String,
      trim: true,
      default: '',
    },
    searchResultsCount: {
      type: Number,
      default: null,
    },
    trafficSource: {
      type: String,
      enum: ['Instagram', 'WhatsApp', 'Google', 'Direct', 'UTM', 'Other'],
      default: 'Direct',
    },
    utm: {
      source: { type: String, trim: true, default: '' },
      medium: { type: String, trim: true, default: '' },
      campaign: { type: String, trim: true, default: '' },
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

analyticsEventSchema.index({ eventType: 1, createdAt: -1 });
analyticsEventSchema.index({ sessionId: 1, createdAt: -1 });
analyticsEventSchema.index({ product: 1, eventType: 1 });
analyticsEventSchema.index({ searchQuery: 1, eventType: 1 });

const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);
export default AnalyticsEvent;
