import React, { useState } from 'react';
import { Download, Plus, Printer, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, formatShortDate } from '../utils/format';
import { generateInvoicePdf } from '../utils/invoicePdf';
import type { CartItem, InvoiceStatus, Order, OrderStatus } from '../types';

export const InvoicePreviewModal: React.FC<{
  order: Order;
  onClose: () => void;
}> = ({ order, onClose }) => {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#2c2c36] bg-[#0e0e12] p-6 sm:p-8 text-[#F3F1EC]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.1] pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#E63242]">
              DEMO GST INVOICE
            </span>
            <h3 className="mt-1 font-display text-2xl uppercase">{order.invoiceNumber}</h3>
            <p className="font-mono text-[11px] text-[#77777D]">
              ORDER {order.id} · {formatShortDate(order.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice preview"
            className="border border-[#2c2c36] p-1.5 text-[#C0C0C5] hover:text-[#F3F1EC] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="border border-[#22222a] bg-[#141418] p-3.5 space-y-1">
            <p className="font-mono text-[10px] text-[#77777D]">CUSTOMER</p>
            <p className="font-bold">{order.customer.fullName}</p>
            <p className="text-[#C0C0C5]">{order.customer.email}</p>
            <p className="text-[#C0C0C5]">{order.customer.phone}</p>
            <p className="text-[#77777D]">
              {order.customer.addressLine1}, {order.customer.city} {order.customer.postalCode}
            </p>
          </div>
          <div className="border border-[#22222a] bg-[#141418] p-3.5 space-y-1 font-mono">
            <p className="text-[10px] text-[#77777D]">BILLING STATUS</p>
            <p className="text-[#D6C9A7]">INVOICE: {order.invoiceStatus.toUpperCase()}</p>
            <p className="text-[#C0C0C5]">ORDER: {order.status.toUpperCase()}</p>
            <p className="text-[#77777D]">PAYMENT: {order.paymentMethod} (MOCK)</p>
            <p className="text-[#77777D]">REF: {order.paymentRef}</p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full font-mono text-xs">
            <thead>
              <tr className="border-b border-white/[0.1] text-[#77777D]">
                <th className="py-2 text-left">ITEM</th>
                <th className="py-2 text-right">QTY</th>
                <th className="py-2 text-right">UNIT</th>
                <th className="py-2 text-right">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((it) => (
                <tr key={it.id} className="border-b border-white/[0.05]">
                  <td className="py-2.5">
                    {it.name} <span className="text-[#77777D]">({it.size})</span>
                  </td>
                  <td className="py-2.5 text-right">{it.quantity}</td>
                  <td className="py-2.5 text-right">{formatINR(it.priceInr)}</td>
                  <td className="py-2.5 text-right">{formatINR(it.priceInr * it.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 ml-auto max-w-xs space-y-1.5 font-mono text-xs">
          <div className="flex justify-between text-[#C0C0C5]">
            <span>SUBTOTAL</span>
            <span>{formatINR(order.subtotalInr)}</span>
          </div>
          <div className="flex justify-between text-[#E63242]">
            <span>DISCOUNT</span>
            <span>- {formatINR(order.discountInr)}</span>
          </div>
          <div className="flex justify-between text-[#C0C0C5]">
            <span>SHIPPING</span>
            <span>{formatINR(order.shippingInr)}</span>
          </div>
          <div className="flex justify-between text-[#C0C0C5]">
            <span>GST ({order.gstRatePercent}%)</span>
            <span>{formatINR(order.gstInr)}</span>
          </div>
          <div className="flex justify-between border-t border-white/[0.12] pt-2 text-sm font-bold">
            <span>GRAND TOTAL</span>
            <span>{formatINR(order.totalInr)}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 border border-[#2c2c36] px-4 py-2.5 font-mono text-xs hover:border-[#F3F1EC] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            PRINT
          </button>
          <button
            type="button"
            onClick={() => generateInvoicePdf(order)}
            className="inline-flex items-center gap-2 bg-[#E63242] px-5 py-2.5 font-mono text-xs font-bold text-[#F3F1EC] hover:bg-[#c82332] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            DOWNLOAD PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export const CreateInvoiceForm: React.FC<{ onCreated: (order: Order) => void }> = ({
  onCreated,
}) => {
  const { products, createManualInvoiceOrder } = useStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [city, setCity] = useState('Mumbai');
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id ?? '');
  const [qty, setQty] = useState(1);
  const [lineItems, setLineItems] = useState<CartItem[]>([]);
  const [discountInr, setDiscountInr] = useState(0);
  const [shippingInr, setShippingInr] = useState(0);
  const [gstRate, setGstRate] = useState(18);
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatus>('Paid');

  const addLineItem = () => {
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod) return;
    const color = prod.colors[0];
    const size = prod.sizes[0];
    const key = `${prod.id}__${color.name}__${size}`;
    setLineItems((prev) => {
      const ex = prev.find((i) => i.id === key);
      if (ex) {
        return prev.map((i) => (i.id === key ? { ...i, quantity: i.quantity + qty } : i));
      }
      return [
        ...prev,
        {
          id: key,
          productId: prod.id,
          sku: prod.sku,
          name: prod.name,
          slug: prod.slug,
          priceInr: prod.priceInr,
          image: prod.primaryImage,
          color,
          size,
          quantity: qty,
        },
      ];
    });
  };

  const subtotalInr = lineItems.reduce((s, i) => s + i.priceInr * i.quantity, 0);
  const taxable = Math.max(0, subtotalInr - discountInr);
  const gstInr = Math.round((taxable * gstRate) / 100);
  const totalInr = taxable + shippingInr + gstInr;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || lineItems.length === 0) return;

    const status: OrderStatus =
      invoiceStatus === 'Paid'
        ? 'Completed'
        : invoiceStatus === 'Cancelled'
          ? 'Cancelled'
          : 'Pending';

    const created = createManualInvoiceOrder({
      customer: {
        fullName: fullName.trim(),
        email: email.trim() || 'client@nosmith.demo',
        phone: phone.trim(),
        addressLine1: 'Studio Counter / Custom Dispatch',
        city: city.trim() || 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400013',
        country: 'India',
      },
      items: lineItems,
      subtotalInr,
      discountInr,
      shippingInr,
      gstRatePercent: gstRate,
      gstInr,
      totalInr,
      deliveryMethod: 'Studio Pickup (Mumbai)',
      paymentMethod: 'UPI',
      paymentRef: `MOCK-INV-${Math.floor(1000 + Math.random() * 9000)}`,
      status,
      invoiceStatus,
    });

    setLineItems([]);
    setFullName('');
    setEmail('');
    onCreated(created);
  };

  return (
    <form
      onSubmit={handleCreate}
      className="border border-[#1f1f27] bg-[#111114] p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
        <h3 className="font-mono text-xs tracking-[0.22em] text-[#E63242] uppercase">
          CREATE MOCK INVOICE
        </h3>
        <span className="font-mono text-[10px] text-[#77777D]">AUTO GST + PDF</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Customer Name *"
          className="border border-[#2a2a33] bg-[#080808] px-3 py-2 text-xs text-[#F3F1EC]"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Customer Email"
          className="border border-[#2a2a33] bg-[#080808] px-3 py-2 text-xs text-[#F3F1EC]"
        />
        <input
          type="text"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone"
          className="border border-[#2a2a33] bg-[#080808] px-3 py-2 text-xs text-[#F3F1EC]"
        />
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City"
          className="border border-[#2a2a33] bg-[#080808] px-3 py-2 text-xs text-[#F3F1EC]"
        />
      </div>

      {/* Add product line */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <select
          value={selectedProdId}
          onChange={(e) => setSelectedProdId(e.target.value)}
          className="flex-1 border border-[#2a2a33] bg-[#080808] px-3 py-2 text-xs text-[#F3F1EC]"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.sku} — {p.name} ({formatINR(p.priceInr)})
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          max={20}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
          className="w-20 border border-[#2a2a33] bg-[#080808] px-3 py-2 font-mono text-xs text-[#F3F1EC]"
        />
        <button
          type="button"
          onClick={addLineItem}
          className="inline-flex items-center justify-center gap-1.5 border border-[#2d2d37] bg-[#18181f] px-4 py-2 font-mono text-xs text-[#F3F1EC] hover:border-[#E63242] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          ADD LINE
        </button>
      </div>

      {/* Added lines */}
      {lineItems.length > 0 && (
        <div className="border border-[#24242c] bg-[#080808] p-3 space-y-2">
          {lineItems.map((it) => (
            <div key={it.id} className="flex items-center justify-between font-mono text-xs">
              <span>
                {it.name} × {it.quantity}
              </span>
              <div className="flex items-center gap-3">
                <span>{formatINR(it.priceInr * it.quantity)}</span>
                <button
                  type="button"
                  onClick={() => setLineItems((prev) => prev.filter((x) => x.id !== it.id))}
                  className="text-[#77777D] hover:text-[#E63242] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tax / Discount / Status */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
        <label className="space-y-1">
          <span className="block text-[10px] text-[#77777D]">DISCOUNT (₹)</span>
          <input
            type="number"
            min={0}
            value={discountInr}
            onChange={(e) => setDiscountInr(Math.max(0, Number(e.target.value)))}
            className="w-full border border-[#2a2a33] bg-[#080808] px-3 py-2 text-[#F3F1EC]"
          />
        </label>
        <label className="space-y-1">
          <span className="block text-[10px] text-[#77777D]">SHIPPING (₹)</span>
          <input
            type="number"
            min={0}
            value={shippingInr}
            onChange={(e) => setShippingInr(Math.max(0, Number(e.target.value)))}
            className="w-full border border-[#2a2a33] bg-[#080808] px-3 py-2 text-[#F3F1EC]"
          />
        </label>
        <label className="space-y-1">
          <span className="block text-[10px] text-[#77777D]">GST (%)</span>
          <input
            type="number"
            min={0}
            max={28}
            value={gstRate}
            onChange={(e) => setGstRate(Math.max(0, Number(e.target.value)))}
            className="w-full border border-[#2a2a33] bg-[#080808] px-3 py-2 text-[#F3F1EC]"
          />
        </label>
        <label className="space-y-1">
          <span className="block text-[10px] text-[#77777D]">STATUS</span>
          <select
            value={invoiceStatus}
            onChange={(e) => setInvoiceStatus(e.target.value as InvoiceStatus)}
            className="w-full border border-[#2a2a33] bg-[#080808] px-3 py-2 text-[#F3F1EC]"
          >
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </label>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
        <div className="font-mono text-xs text-[#C0C0C5]">
          GRAND TOTAL:{' '}
          <span className="text-base font-bold text-[#F3F1EC]">{formatINR(totalInr)}</span>{' '}
          <span className="text-[#77777D]">(INCL. {formatINR(gstInr)} GST)</span>
        </div>
        <button
          type="submit"
          disabled={lineItems.length === 0 || !fullName.trim()}
          className="bg-[#E63242] px-5 py-3 font-mono text-xs font-bold tracking-[0.2em] text-[#F3F1EC] disabled:opacity-40 cursor-pointer"
        >
          GENERATE INVOICE
        </button>
      </div>
    </form>
  );
};
