import { jsPDF } from 'jspdf';
import type { Order } from '../types';

function formatInrPlain(amount: number): string {
  return `INR ${Math.round(amount).toLocaleString('en-IN')}`;
}

export function generateInvoicePdf(order: Order): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  let y = 48;

  // Dark obsidian header block
  doc.setFillColor(8, 8, 8);
  doc.rect(0, 0, pageWidth, 118, 'F');

  // Oxblood accent bar (#8D2338 = 141, 35, 56)
  doc.setFillColor(141, 35, 56);
  doc.rect(0, 114, pageWidth, 4, 'F');

  // Brand title
  doc.setTextColor(242, 240, 237);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('NOSMITH.EXE', margin, 52);

  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(192, 192, 197);
  doc.text('INDEPENDENT Y2K STREETWEAR // NOT MADE TO FIT IN.', margin, 70);
  doc.text('STUDIO HQ: LOWER PAREL INDUSTRIAL ESTATE, MUMBAI 400013', margin, 84);
  doc.text('SIMULATED GSTIN: 27AADCN0501M1Z9  |  DEMO MODE INVOICE', margin, 98);

  // Invoice meta on right
  doc.setTextColor(243, 241, 236);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('TAX INVOICE (DEMO)', pageWidth - margin, 48, { align: 'right' });

  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(214, 201, 167);
  doc.text(`INV NO: ${order.invoiceNumber}`, pageWidth - margin, 68, { align: 'right' });
  doc.text(`ORDER ID: ${order.id}`, pageWidth - margin, 82, { align: 'right' });
  doc.text(
    `DATE: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`,
    pageWidth - margin,
    96,
    { align: 'right' }
  );

  y = 148;

  // Demo watermark banner (Oxblood)
  doc.setFillColor(248, 241, 243);
  doc.setDrawColor(141, 35, 56);
  doc.rect(margin, y, pageWidth - margin * 2, 26, 'FD');
  doc.setTextColor(141, 35, 56);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    'DEMO SIMULATION ONLY — NO REAL TRANSACTION, TAX FILING, OR PAYMENT PROCESSED.',
    pageWidth / 2,
    y + 16,
    { align: 'center' }
  );

  y += 48;

  // Customer & Dispatch columns
  doc.setTextColor(20, 20, 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('BILLED / SHIPPED TO:', margin, y);
  doc.text('PAYMENT & DISPATCH:', pageWidth / 2 + 20, y);

  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(55, 55, 62);
  const addressLines = [
    order.customer.fullName,
    order.customer.addressLine1,
    order.customer.addressLine2 || '',
    `${order.customer.city}, ${order.customer.state} ${order.customer.postalCode}`,
    order.customer.country,
    `Email: ${order.customer.email}`,
    `Phone: ${order.customer.phone}`,
  ].filter(Boolean);

  addressLines.forEach((line, idx) => {
    doc.text(line, margin, y + idx * 14);
  });

  const metaLines = [
    `Payment Method: ${order.paymentMethod} (MOCK)`,
    `Payment Ref: ${order.paymentRef}`,
    `Invoice Status: ${order.invoiceStatus.toUpperCase()}`,
    `Order Status: ${order.status.toUpperCase()}`,
    `Delivery: ${order.deliveryMethod}`,
    `GST Applied: ${order.gstRatePercent}%`,
  ];

  metaLines.forEach((line, idx) => {
    doc.text(line, pageWidth / 2 + 20, y + idx * 14);
  });

  y += Math.max(addressLines.length, metaLines.length) * 14 + 26;

  // Table header
  doc.setFillColor(17, 17, 20);
  doc.rect(margin, y, pageWidth - margin * 2, 24, 'F');
  doc.setTextColor(243, 241, 236);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.text('SKU / ITEM', margin + 8, y + 15);
  doc.text('SPEC', margin + 235, y + 15);
  doc.text('QTY', margin + 325, y + 15, { align: 'right' });
  doc.text('UNIT', margin + 405, y + 15, { align: 'right' });
  doc.text('AMOUNT', pageWidth - margin - 8, y + 15, { align: 'right' });

  y += 24;

  // Table rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  order.items.forEach((item, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(246, 245, 242);
      doc.rect(margin, y, pageWidth - margin * 2, 26, 'F');
    }
    doc.setTextColor(20, 20, 24);
    doc.text(`${item.name} (${item.sku})`.slice(0, 38), margin + 8, y + 17);
    doc.setTextColor(90, 90, 98);
    doc.text(`${item.size} / ${item.color.name}`.slice(0, 18), margin + 235, y + 17);
    doc.setTextColor(20, 20, 24);
    doc.text(String(item.quantity), margin + 325, y + 17, { align: 'right' });
    doc.text(formatInrPlain(item.priceInr), margin + 405, y + 17, { align: 'right' });
    doc.text(formatInrPlain(item.priceInr * item.quantity), pageWidth - margin - 8, y + 17, {
      align: 'right',
    });
    y += 26;
  });

  // Divider
  doc.setDrawColor(200, 200, 205);
  doc.line(margin, y + 8, pageWidth - margin, y + 8);
  y += 26;

  // Totals block
  const summaryX = pageWidth - margin - 210;
  const drawTotalRow = (label: string, value: string, bold = false, red = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 11 : 9.5);
    doc.setTextColor(red ? 141 : 40, red ? 35 : 40, red ? 56 : 45);
    doc.text(label, summaryX, y);
    doc.text(value, pageWidth - margin - 8, y, { align: 'right' });
    y += bold ? 20 : 16;
  };

  drawTotalRow('Subtotal:', formatInrPlain(order.subtotalInr));
  if (order.discountInr > 0) {
    drawTotalRow(
      `Discount${order.discountCode ? ` (${order.discountCode})` : ''}:`,
      `- ${formatInrPlain(order.discountInr)}`,
      false,
      true
    );
  }
  drawTotalRow('Shipping:', order.shippingInr === 0 ? 'FREE' : formatInrPlain(order.shippingInr));
  drawTotalRow(`Mock GST (${order.gstRatePercent}%):`, formatInrPlain(order.gstInr));

  doc.setDrawColor(17, 17, 20);
  doc.line(summaryX, y - 4, pageWidth - margin, y - 4);
  y += 10;
  drawTotalRow('GRAND TOTAL:', formatInrPlain(order.totalInr), true);

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 46;
  doc.setDrawColor(220, 220, 224);
  doc.line(margin, footerY - 14, pageWidth - margin, footerY - 14);
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(119, 119, 125);
  doc.text(
    'NOSMITH.EXE // PORTFOLIO E-COMMERCE PROTOTYPE — ALL ITEMS, PRICES & GST ARE FICTIONAL MOCK DATA.',
    pageWidth / 2,
    footerY,
    { align: 'center' }
  );

  doc.save(`${order.invoiceNumber}.pdf`);
}
