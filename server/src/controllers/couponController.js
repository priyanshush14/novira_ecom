import { Coupon } from '../models/index.js';

export const computeCouponDiscount = (coupon, subtotal) => {
  if (!coupon || !coupon.isActive) {
    return { valid: false, message: 'Invalid or inactive coupon code' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { valid: false, message: 'This coupon has expired' };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, message: 'Coupon usage limit reached' };
  }
  if (subtotal < (coupon.minOrderAmount || 0)) {
    return {
      valid: false,
      message: `Minimum order amount of ₹${coupon.minOrderAmount} required`,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscountAmount) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
    }
  } else {
    discountAmount = Math.min(subtotal, coupon.discountValue);
  }

  return {
    valid: true,
    discountAmount,
    finalTotal: Math.max(0, subtotal - discountAmount),
    coupon,
  };
};

export const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code || !code.trim()) {
      return res.status(400).json({ message: 'Coupon code is required' });
    }

    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });
    const result = computeCouponDiscount(coupon, Number(subtotal));
    if (!result.valid) {
      return res.status(400).json({ message: result.message });
    }

    return res.json({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: result.discountAmount,
      finalTotal: result.finalTotal,
      description: coupon.description,
    });
  } catch (error) {
    return next(error);
  }
};

export const getCoupons = async (_req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    return res.json({ coupons });
  } catch (error) {
    return next(error);
  }
};

export const createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountValue } = req.body;
    if (!code || !discountValue) {
      return res.status(400).json({ message: 'Coupon code and discount value are required' });
    }

    const normalizedCode = code.trim().toUpperCase();
    const exists = await Coupon.findOne({ code: normalizedCode });
    if (exists) {
      return res.status(409).json({ message: 'Coupon code already exists' });
    }

    const coupon = await Coupon.create({
      ...req.body,
      code: normalizedCode,
      discountType: discountType || 'percentage',
      discountValue: Number(discountValue),
    });

    return res.status(201).json({ coupon });
  } catch (error) {
    return next(error);
  }
};

export const updateCoupon = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.code) payload.code = payload.code.trim().toUpperCase();

    const coupon = await Coupon.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    return res.json({ coupon });
  } catch (error) {
    return next(error);
  }
};

export const deleteCoupon = async (req, res, next) => {
  try {
    const deleted = await Coupon.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    return res.json({ message: 'Coupon deleted' });
  } catch (error) {
    return next(error);
  }
};
