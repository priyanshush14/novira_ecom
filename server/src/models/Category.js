import mongoose from 'mongoose';

const bilingualTextSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: '' },
    hi: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    name: {
      en: { type: String, required: [true, 'Category English name is required'], trim: true },
      hi: { type: String, trim: true, default: '' },
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: bilingualTextSchema,
      default: () => ({ en: '', hi: '' }),
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    imagePublicId: {
      type: String,
      trim: true,
      default: '',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    isComingSoon: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

categorySchema.index({ displayOrder: 1, isVisible: 1 });

const Category = mongoose.model('Category', categorySchema);
export default Category;
