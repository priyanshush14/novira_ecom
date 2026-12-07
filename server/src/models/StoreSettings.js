import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'novira_global_settings',
      unique: true,
    },
    brandName: {
      type: String,
      default: 'NOVIRA',
      trim: true,
    },
    whatsappBusinessNumber: {
      type: String,
      default: '919876543210',
      trim: true,
    },
    instagramHandle: {
      type: String,
      default: '@novira.official',
      trim: true,
    },
    supportEmail: {
      type: String,
      default: 'care@novira.in',
      trim: true,
    },
    heroProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    announcementBanner: {
      enabled: { type: Boolean, default: true },
      text: {
        en: {
          type: String,
          default: 'Free shipping across India • Book a 1-on-1 Live Video Look on any bag',
        },
        hi: {
          type: String,
          default: 'पूरे भारत में मुफ़्त शिपिंग • किसी भी बैग के लिए 1-ऑन-1 लाइव वीडियो कॉल बुक करें',
        },
      },
      linkUrl: { type: String, default: '#collection' },
      couponHint: { type: String, default: 'FIRST10' },
    },
    defaultVideoCallSlots: {
      type: [String],
      default: ['11:00 AM', '2:30 PM', '5:00 PM', '7:30 PM'],
    },
    defaultLowStockThreshold: {
      type: Number,
      default: 5,
    },
    gstNumber: {
      type: String,
      default: '27AABCN0000A1Z5',
      trim: true,
    },
    businessAddress: {
      type: String,
      default: 'Novira Studio, Mumbai, Maharashtra, India',
      trim: true,
    },
    privacyNoticeEnabled: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const StoreSettings = mongoose.model('StoreSettings', storeSettingsSchema);
export default StoreSettings;
