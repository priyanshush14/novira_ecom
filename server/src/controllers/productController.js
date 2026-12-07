import mongoose from 'mongoose';
import { Category, Product, StoreSettings } from '../models/index.js';
import { escapeRegex, resolveTotalStock, toSlug } from '../utils/helpers.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      search,
      color,
      minPrice,
      maxPrice,
      featuredBestSeller,
      status,
      sort = 'newest',
    } = req.query;

    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    } else if (!status) {
      // Public storefront shows active & out_of_stock (not drafts) unless admin requests status=all
      filter.status = { $in: ['active', 'out_of_stock'] };
    }

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.json({ products: [] });
        }
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { 'title.en': regex },
        { 'title.hi': regex },
        { 'subtitle.en': regex },
        { 'description.en': regex },
        { 'description.hi': regex },
        { material: regex },
      ];
    }

    if (color && color.trim()) {
      const colorRegex = new RegExp(escapeRegex(color.trim()), 'i');
      filter['colorVariants.name.en'] = colorRegex;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (featuredBestSeller === 'true') {
      filter.isFeaturedBestSeller = true;
    }

    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      popular: { viewCount: -1, orderCount: -1 },
    };

    const products = await Product.find(filter)
      .populate('category')
      .sort(sortMap[sort] || sortMap.newest);

    return res.json({ products });
  } catch (error) {
    return next(error);
  }
};

export const getLowStockProducts = async (_req, res, next) => {
  try {
    const products = await Product.find({
      status: { $ne: 'draft' },
      $expr: { $lte: ['$totalStock', '$lowStockThreshold'] },
    })
      .populate('category')
      .sort({ totalStock: 1 });

    return res.json({ products });
  } catch (error) {
    return next(error);
  }
};

export const getProductByIdOrSlug = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const product = await Product.findOne(query).populate('category');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
};

const syncHeroSetting = async (product) => {
  if (product.isFeaturedHero) {
    await Product.updateMany(
      { _id: { $ne: product._id }, isFeaturedHero: true },
      { $set: { isFeaturedHero: false } }
    );
    await StoreSettings.findOneAndUpdate(
      { singletonKey: 'novira_global_settings' },
      { $set: { heroProduct: product._id } },
      { upsert: true }
    );
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const body = req.body;
    if (!body.title?.en || !body.category || body.price === undefined) {
      return res.status(400).json({ message: 'Product English title, category, and price are required' });
    }

    const baseSlug = toSlug(body.slug || body.title.en);
    const existing = await Product.findOne({ slug: baseSlug });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const totalStock = resolveTotalStock(body);
    const status = body.status || (totalStock === 0 ? 'out_of_stock' : 'active');

    const product = await Product.create({
      ...body,
      slug,
      totalStock,
      status,
      images: Array.isArray(body.images) ? body.images.slice(0, 4) : [],
    });

    await syncHeroSetting(product);
    const populated = await Product.findById(product._id).populate('category');
    return res.status(201).json({ product: populated });
  } catch (error) {
    return next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const body = req.body;
    if (body.slug && body.slug.trim()) {
      product.slug = toSlug(body.slug);
    }

    const fields = [
      'title',
      'subtitle',
      'description',
      'highlights',
      'category',
      'sku',
      'price',
      'discountPrice',
      'model3d',
      'colorVariants',
      'sizeVariants',
      'lowStockThreshold',
      'dimensions',
      'material',
      'badge',
      'status',
      'isFeaturedHero',
      'isFeaturedBestSeller',
    ];

    for (const field of fields) {
      if (body[field] !== undefined) {
        product[field] = body[field];
      }
    }

    if (body.images !== undefined) {
      product.images = Array.isArray(body.images) ? body.images.slice(0, 4) : [];
    }

    if (
      body.totalStock !== undefined ||
      body.colorVariants !== undefined ||
      body.sizeVariants !== undefined
    ) {
      product.totalStock = resolveTotalStock({
        colorVariants: product.colorVariants,
        sizeVariants: product.sizeVariants,
        totalStock: body.totalStock !== undefined ? body.totalStock : product.totalStock,
      });
    }

    await product.save();
    await syncHeroSetting(product);

    const populated = await Product.findById(product._id).populate('category');
    return res.json({ product: populated });
  } catch (error) {
    return next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json({ message: 'Product deleted' });
  } catch (error) {
    return next(error);
  }
};

export const addProductReview = async (req, res, next) => {
  try {
    const { customerName, rating, comment, photoUrl } = req.body;
    if (!customerName || !rating) {
      return res.status(400).json({ message: 'Customer name and rating are required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.reviews.unshift({
      customerName: customerName.trim(),
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: (comment || '').trim(),
      photoUrl: (photoUrl || '').trim(),
      verified: true,
    });

    const totalScore = product.reviews.reduce((acc, r) => acc + r.rating, 0);
    product.ratingCount = product.reviews.length;
    product.ratingAverage = Number((totalScore / product.reviews.length).toFixed(1));

    await product.save();
    return res.status(201).json({ product });
  } catch (error) {
    return next(error);
  }
};
