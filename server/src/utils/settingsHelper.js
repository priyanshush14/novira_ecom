import { StoreSettings } from '../models/index.js';

/**
 * Ensures the singleton StoreSettings document exists and returns it.
 */
export const getOrCreateSettings = async () => {
  let settings = await StoreSettings.findOne({ singletonKey: 'novira_global_settings' }).populate({
    path: 'heroProduct',
    populate: { path: 'category' },
  });

  if (!settings) {
    settings = await StoreSettings.create({ singletonKey: 'novira_global_settings' });
  }
  return settings;
};
