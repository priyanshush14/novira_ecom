import { Product, StoreSettings } from '../models/index.js';
import { getOrCreateSettings } from '../utils/settingsHelper.js';

export const getSettings = async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ settings });
  } catch (error) {
    return next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    const updatableFields = [
      'brandName',
      'whatsappBusinessNumber',
      'instagramHandle',
      'supportEmail',
      'heroProduct',
      'announcementBanner',
      'defaultVideoCallSlots',
      'defaultLowStockThreshold',
      'gstNumber',
      'businessAddress',
      'privacyNoticeEnabled',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    }

    // Keep Product.isFeaturedHero synchronized with StoreSettings.heroProduct
    if (req.body.heroProduct !== undefined) {
      await Product.updateMany({ isFeaturedHero: true }, { $set: { isFeaturedHero: false } });
      if (req.body.heroProduct) {
        await Product.findByIdAndUpdate(req.body.heroProduct, { $set: { isFeaturedHero: true } });
      }
    }

    await settings.save();
    const populated = await StoreSettings.findById(settings._id).populate({
      path: 'heroProduct',
      populate: { path: 'category' },
    });

    return res.json({ settings: populated });
  } catch (error) {
    return next(error);
  }
};
