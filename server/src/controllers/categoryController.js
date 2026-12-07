import { Category, Product } from '../models/index.js';
import { toSlug } from '../utils/helpers.js';

export const getCategories = async (req, res, next) => {
  try {
    const includeHidden = req.query.includeHidden === 'true';
    const filter = includeHidden ? {} : { isVisible: true };
    const categories = await Category.find(filter).sort({ displayOrder: 1, createdAt: 1 });
    return res.json({ categories });
  } catch (error) {
    return next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, slug, description, imageUrl, imagePublicId, displayOrder, isVisible, isComingSoon } = req.body;
    if (!name?.en) {
      return res.status(400).json({ message: 'Category English name is required' });
    }

    const resolvedSlug = toSlug(slug || name.en);
    const existing = await Category.findOne({ slug: resolvedSlug });
    if (existing) {
      return res.status(409).json({ message: 'A category with this slug already exists' });
    }

    const count = await Category.countDocuments();
    const category = await Category.create({
      name: { en: name.en.trim(), hi: (name.hi || '').trim() },
      slug: resolvedSlug,
      description: { en: description?.en || '', hi: description?.hi || '' },
      imageUrl: imageUrl || '',
      imagePublicId: imagePublicId || '',
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : count,
      isVisible: isVisible !== undefined ? Boolean(isVisible) : true,
      isComingSoon: Boolean(isComingSoon),
    });

    return res.status(201).json({ category });
  } catch (error) {
    return next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const { name, slug, description, imageUrl, imagePublicId, displayOrder, isVisible, isComingSoon } = req.body;
    if (name !== undefined) {
      category.name = {
        en: name.en !== undefined ? name.en.trim() : category.name.en,
        hi: name.hi !== undefined ? name.hi.trim() : category.name.hi,
      };
    }
    if (slug !== undefined && slug.trim()) category.slug = toSlug(slug);
    if (description !== undefined) category.description = description;
    if (imageUrl !== undefined) category.imageUrl = imageUrl;
    if (imagePublicId !== undefined) category.imagePublicId = imagePublicId;
    if (displayOrder !== undefined) category.displayOrder = Number(displayOrder);
    if (isVisible !== undefined) category.isVisible = Boolean(isVisible);
    if (isComingSoon !== undefined) category.isComingSoon = Boolean(isComingSoon);

    await category.save();
    return res.json({ category });
  } catch (error) {
    return next(error);
  }
};

export const reorderCategories = async (req, res, next) => {
  try {
    const { order } = req.body; // [{ id, displayOrder }]
    if (!Array.isArray(order)) {
      return res.status(400).json({ message: 'order array is required' });
    }

    await Promise.all(
      order.map((item) =>
        Category.findByIdAndUpdate(item.id, { $set: { displayOrder: Number(item.displayOrder) } })
      )
    );

    const categories = await Category.find().sort({ displayOrder: 1, createdAt: 1 });
    return res.json({ categories });
  } catch (error) {
    return next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const productCount = await Product.countDocuments({ category: req.params.id });
    if (productCount > 0) {
      return res.status(409).json({
        message: `Cannot delete category with ${productCount} assigned product(s). Reassign or remove those products first.`,
      });
    }

    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Category not found' });
    }
    return res.json({ message: 'Category deleted' });
  } catch (error) {
    return next(error);
  }
};
