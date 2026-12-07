export const formatINR = (amount = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

/**
 * Formats WhatsApp click-to-chat URL with pre-filled message.
 */
export const buildWhatsAppUrl = (phoneNumber, message) => {
  const cleanPhone = (phoneNumber || '919876543210').replace(/\D/g, '');
  const fullPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
};

/**
 * Builds the exact WhatsApp checkout message from novira_website_copy.md.
 */
export const buildCartWhatsAppMessage = ({
  items = [],
  subtotal = 0,
  discountAmount = 0,
  couponCode = '',
  total = 0,
  orderNumber = '',
}) => {
  const lines = items.map((item, index) => {
    const variantParts = [item.colorName, item.sizeLabel].filter(Boolean).join(', ');
    const variantStr = variantParts ? ` (${variantParts})` : '';
    const qtyStr = item.quantity > 1 ? ` × ${item.quantity}` : '';
    return `${index + 1}. ${item.title}${variantStr}${qtyStr} - ${formatINR(item.unitPrice * item.quantity)}`;
  });

  const extra = [];
  if (orderNumber) extra.push(`Order Ref: ${orderNumber}`);
  if (couponCode && discountAmount > 0) {
    extra.push(`Coupon (${couponCode}): -${formatINR(discountAmount)}`);
  }

  return [
    'Hi Novira! 👋 I’d like to order the following items from your website:',
    ...lines,
    ...extra,
    `Total: ${formatINR(total)} (Subtotal: ${formatINR(subtotal)})`,
    'Please confirm availability and payment details!',
  ].join('\n');
};

/**
 * Builds a single-product quick WhatsApp order message.
 */
export const buildProductWhatsAppMessage = ({ productTitle, colorName, sizeLabel, price, orderNumber }) => {
  const variant = [colorName, sizeLabel].filter(Boolean).join(', ');
  return [
    'Hi Novira! 👋 I’d like to order:',
    `• ${productTitle}${variant ? ` (${variant})` : ''} - ${formatINR(price)}`,
    orderNumber ? `Order Ref: ${orderNumber}` : null,
    'Please confirm availability and payment details!',
  ]
    .filter(Boolean)
    .join('\n');
};

/**
 * Builds a WhatsApp video-call confirmation message.
 */
export const buildVideoCallWhatsAppMessage = ({ productTitle, date, timeSlot, customerName }) =>
  [
    'Hi Novira! 📹 I just booked a 1-on-1 Live Video Look:',
    `• Bag: ${productTitle}`,
    `• Date & Time: ${date} at ${timeSlot}`,
    `• Name: ${customerName}`,
    'Looking forward to seeing the bag live!',
  ].join('\n');
