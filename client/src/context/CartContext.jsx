import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';
import { trackEvent } from '../utils/analytics.js';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('novira_cart') || '[]');
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('novira_wishlist') || '[]');
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    localStorage.setItem('novira_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('novira_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    if (subtotal === 0) return 0;
    if (coupon.discountType === 'percentage') {
      return Math.round((subtotal * coupon.discountValue) / 100);
    }
    return Math.min(subtotal, coupon.discountValue);
  }, [coupon, subtotal]);

  const totalPayable = Math.max(0, subtotal - discountAmount);
  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const addToCart = (product, { colorVariant = null, sizeVariant = null, quantity = 1 } = {}) => {
    const basePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
    const unitPrice = basePrice + (sizeVariant?.priceDelta || 0);
    const colorName = colorVariant?.name?.en || '';
    const colorHex = colorVariant?.hex || '';
    const sizeLabel = sizeVariant?.label || '';
    const key = `${product._id}::${colorName}::${sizeLabel}`;

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          slug: product.slug,
          title: product.title?.en || 'Novira Bag',
          titleHi: product.title?.hi || '',
          unitPrice,
          quantity,
          colorName,
          colorHex,
          sizeLabel,
          imageUrl: product.images?.[colorVariant?.imageIndex || 0]?.url || product.images?.[0]?.url || '',
        },
      ];
    });

    trackEvent({
      eventType: 'add_to_cart',
      productId: product._id,
      metadata: {
        productTitle: product.title?.en,
        totalAmount: unitPrice * quantity,
        itemsCount: totalCount + quantity,
      },
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (key) => {
    const target = items.find((i) => i.key === key);
    setItems((prev) => prev.filter((item) => item.key !== key));
    if (target) {
      trackEvent({
        eventType: 'remove_from_cart',
        productId: target.productId,
      });
    }
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
    setCouponError('');
  };

  const applyCouponCode = async (code) => {
    setCouponError('');
    try {
      const res = await api.post('/coupons/validate', { code, subtotal });
      setCoupon(res.data);
      return res.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Invalid coupon code';
      setCouponError(msg);
      setCoupon(null);
      throw new Error(msg);
    }
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        discountAmount,
        totalPayable,
        coupon,
        couponError,
        setCoupon,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCouponCode,
        wishlist,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
