import mongoose from 'mongoose';

const bilingualFieldSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: '' },
    hi: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true, default: '' },
    alt: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const colorVariantSchema = new mongoose.Schema(
  {
    name: {
      en: { type: String, required: true, trim: true },
      hi: { type: String, trim: true, default: '' },
    },
    hex: {
      type: String,
      required: true,
      trim: true,
      default: '#2C2520',
    },
    stock: {
      type: Number,
      min: 0,
      default: 0,
    },
    imageIndex: {
      type: Number,
      min: 0,
      max: 3,
      default: 0,
    },
  },
  { _id: true }
);

const sizeVariantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    stock: { type: Number, min: 0, default: 0 },
    priceDelta: { type: Number, default: 0 },
  },
  { _id: true }
);

const reviewSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, default: '' },
    photoUrl: { type: String, trim: true, default: '' },
    verified: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    title: {
      en: { type: String, required: [true, 'Product title (EN) is required'], trim: true },
      hi: { type: String, trim: true, default: '' },
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    subtitle: {
      type: bilingualFieldSchema,
      default: () => ({ en: '', hi: '' }),
    },
    description: {
      type: bilingualFieldSchema,
      default: () => ({ en: '', hi: '' }),
    },
    highlights: {
      type: [bilingualFieldSchema],
      default: [],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    sku: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPrice: {
      type: Number,
      min: [0, 'Discount price cannot be negative'],
      default: null,
    },
    images: {
      type: [productImageSchema],
      validate: {
        validator: (arr) => arr.length <= 4,
        message: 'A product can have at most 4 images',
      },
      default: [],
    },
    model3d: {
      url: { type: String, trim: true, default: '' },
      publicId: { type: String, trim: true, default: '' },
      fileSizeBytes: { type: Number, default: 0 },
      format: { type: String, enum: ['glb', 'gltf', ''], default: '' },
      proceduralShape: {
        type: String,
        enum: ['tote', 'crossbody', 'backpack', 'clutch', 'apparel', 'custom'],
        default: 'tote',
      },
    },
    colorVariants: {
      type: [colorVariantSchema],
      default: [],
    },
    sizeVariants: {
      type: [sizeVariantSchema],
      default: [],
    },
    totalStock: {
      type: Number,
      min: 0,
      default: 0,
    },
    lowStockThreshold: {
      type: Number,
      min: 0,
      default: 5,
    },
    dimensions: {
      type: String,
      trim: true,
      default: '',
    },
    material: {
      type: String,
      trim: true,
      default: '',
    },
    badge: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'out_of_stock'],
      default: 'active',
    },
    isFeaturedHero: {
      type: Boolean,
      default: false,
    },
    isFeaturedBestSeller: {
      type: Boolean,
      default: false,
    },
    ratingAverage: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.9,
    },
    ratingCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    reviews: {
      type: [reviewSchema],
      default: [],
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    orderCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, status: 1 });
productSchema.index({ 'title.en': 'text', 'title.hi': 'text', 'description.en': 'text' });
productSchema.index({ isFeaturedHero: 1, isFeaturedBestSeller: 1 });

const Product = mongoose.model('Product', productSchema);
export default Product;
