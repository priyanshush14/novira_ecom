import { jsPDF } from 'jspdf';

/**
 * Generates and downloads a clean GST Tax Invoice PDF for a confirmed Novira order.
 */
export const downloadGstInvoicePdf = (order, settings = {}) => {
  const doc = new jsPDF();
  const brandName = settings.brandName || 'NOVIRA';
  const gstNumber = settings.gstNumber || '27AABCN0000A1Z5';
  const businessAddress = settings.businessAddress || 'Novira Studio, Mumbai, Maharashtra, India';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(brandName, 20, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90, 86, 80);
  doc.text('TAX INVOICE (GST)', 150, 20);
  doc.text(`Invoice No: ${order.invoiceNumber || order.orderNumber}`, 150, 26);
  doc.text(`Order Ref: ${order.orderNumber}`, 150, 32);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 150, 38);

  doc.text(businessAddress, 20, 30);
  doc.text(`GSTIN: ${gstNumber}`, 20, 36);

  doc.setDrawColor(229, 224, 216);
  doc.line(20, 44, 190, 44);

  doc.setTextColor(28, 27, 26);
  doc.setFont('helvetica', 'bold');
  doc.text('Billed To:', 20, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(order.customerName || 'Valued Customer', 20, 60);
  doc.text(`WhatsApp / Phone: ${order.customerPhone}`, 20, 66);
  if (order.shippingAddress) {
    doc.text(order.shippingAddress, 20, 72, { maxWidth: 120 });
  }

  let y = 88;
  doc.setFillColor(242, 239, 233);
  doc.rect(20, y - 6, 170, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Item', 24, y);
  doc.text('Qty', 115, y);
  doc.text('Rate', 135, y);
  doc.text('Amount', 165, y);

  y += 10;
  doc.setFont('helvetica', 'normal');

  (order.items || []).forEach((item) => {
    const label = `${item.title}${item.colorName ? ` (${item.colorName})` : ''}`;
    doc.text(label, 24, y, { maxWidth: 85 });
    doc.text(String(item.quantity), 117, y);
    doc.text(`Rs.${item.unitPrice}`, 135, y);
    doc.text(`Rs.${item.lineTotal}`, 165, y);
    y += 9;
  });

  y += 6;
  doc.line(20, y, 190, y);
  y += 10;

  const subtotal = order.subtotal || order.totalAmount;
  const taxableValue = Math.round(order.totalAmount / 1.12);
  const gstAmount = Math.max(0, order.totalAmount - taxableValue);

  doc.text(`Subtotal:`, 130, y);
  doc.text(`Rs.${subtotal}`, 165, y);
  y += 7;

  if (order.discountAmount > 0) {
    doc.text(`Discount (${order.couponCode || 'PROMO'}):`, 130, y);
    doc.text(`-Rs.${order.discountAmount}`, 165, y);
    y += 7;
  }

  doc.text(`Taxable Value (12% GST incl.):`, 110, y);
  doc.text(`Rs.${taxableValue}`, 165, y);
  y += 7;
  doc.text(`CGST (6%) + SGST (6%):`, 110, y);
  doc.text(`Rs.${gstAmount}`, 165, y);
  y += 9;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Total Paid (Inclusive of GST):', 100, y);
  doc.text(`Rs.${order.totalAmount}`, 165, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(110, 106, 100);
  doc.text('Thank you for choosing Novira. Easy 7-day exchange available.', 20, 275);

  doc.save(`${order.invoiceNumber || order.orderNumber}.pdf`);
};
