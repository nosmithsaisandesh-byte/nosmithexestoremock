import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Download, Printer, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, formatShortDate } from '../utils/format';
import { generateInvoicePdf } from '../utils/invoicePdf';

export const OrderSuccess: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useStore();

  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  if (!order) {
    return (
      <div className="min-h-screen bg-[#080808] pt-32 pb-20 px-4 text-center text-[#F3F1EC]">
        <h1 className="font-display text-3xl uppercase">ORDER NOT FOUND</h1>
        <Link
          to="/shop"
          className="mt-6 inline-block bg-[#E63242] px-6 py-3 font-mono text-xs tracking-[0.2em]"
        >
          RETURN TO SHOP
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] pt-28 pb-20 text-[#F3F1EC]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Confirmation Header */}
        <div className="border border-[#D6C9A7]/40 bg-[#111114] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="h-9 w-9 text-[#E63242] shrink-0" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.26em] text-[#D6C9A7]">
                  DEMO MODE // SIMULATED ORDER CONFIRMED
                </p>
                <h1 className="mt-1 font-display text-3xl sm:text-4xl uppercase">
                  DISPATCH LOGGED
                </h1>
                <p className="mt-1 font-mono text-xs text-[#C0C0C5]">
                  ORDER ID: <span className="text-[#F3F1EC] font-bold">{order.id}</span> · INVOICE:{' '}
                  <span className="text-[#E63242] font-bold">{order.invoiceNumber}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => generateInvoicePdf(order)}
                className="inline-flex items-center gap-2 bg-[#E63242] px-5 py-3 font-mono text-xs font-bold tracking-[0.18em] text-[#F3F1EC] hover:bg-[#c82332] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                DOWNLOAD PDF INVOICE
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 border border-[#2d2d37] bg-[#080808] px-4 py-3 font-mono text-xs tracking-[0.18em] text-[#C0C0C5] hover:border-[#C0C0C5] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                PRINT
              </button>
            </div>
          </div>
        </div>

        {/* Printable Invoice Card */}
        <div className="border border-[#22222a] bg-[#111114] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <p className="font-display text-xl italic">
                NOSMITH<span className="text-[#E63242]">.EXE</span>
              </p>
              <p className="font-mono text-[10px] text-[#77777D]">
                DATE: {formatShortDate(order.createdAt)} · REF: {order.paymentRef}
              </p>
            </div>
            <div className="sm:text-right font-mono text-xs">
              <p className="text-[#D6C9A7]">STATUS: {order.status.toUpperCase()}</p>
              <p className="text-[#77777D]">INVOICE: {order.invoiceStatus.toUpperCase()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <p className="font-mono text-[10px] text-[#77777D] mb-1">BILLED TO</p>
              <p className="font-bold text-[#F3F1EC]">{order.customer.fullName}</p>
              <p className="text-[#C0C0C5]">{order.customer.addressLine1}</p>
              <p className="text-[#C0C0C5]">
                {order.customer.city}, {order.customer.state} {order.customer.postalCode}
              </p>
              <p className="text-[#77777D]">{order.customer.email}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] text-[#77777D] mb-1">LOGISTICS & PAYMENT</p>
              <p className="text-[#F3F1EC]">{order.deliveryMethod}</p>
              <p className="text-[#C0C0C5]">Method: {order.paymentMethod} (MOCK)</p>
              <p className="text-[#77777D]">Simulated GST Rate: {order.gstRatePercent}%</p>
            </div>
          </div>

          {/* Items table */}
          <div className="overflow-x-auto border-t border-white/[0.08] pt-4">
            <table className="w-full font-mono text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#77777D]">
                  <th className="py-2 text-left">GARMENT</th>
                  <th className="py-2 text-left">SPEC</th>
                  <th className="py-2 text-right">QTY</th>
                  <th className="py-2 text-right">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-white/[0.04]">
                    <td className="py-3 text-[#F3F1EC]">{item.name}</td>
                    <td className="py-3 text-[#77777D]">
                      {item.size} / {item.color.name}
                    </td>
                    <td className="py-3 text-right">{item.quantity}</td>
                    <td className="py-3 text-right">{formatINR(item.priceInr * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="ml-auto max-w-xs space-y-1.5 font-mono text-xs">
            <div className="flex justify-between text-[#C0C0C5]">
              <span>SUBTOTAL</span>
              <span>{formatINR(order.subtotalInr)}</span>
            </div>
            {order.discountInr > 0 && (
              <div className="flex justify-between text-[#E63242]">
                <span>DISCOUNT</span>
                <span>- {formatINR(order.discountInr)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#C0C0C5]">
              <span>SHIPPING</span>
              <span>{order.shippingInr === 0 ? 'FREE' : formatINR(order.shippingInr)}</span>
            </div>
            <div className="flex justify-between text-[#C0C0C5]">
              <span>MOCK GST ({order.gstRatePercent}%)</span>
              <span>{formatINR(order.gstInr)}</span>
            </div>
            <div className="flex justify-between border-t border-white/[0.12] pt-2 text-base font-bold text-[#F3F1EC]">
              <span>GRAND TOTAL</span>
              <span>{formatINR(order.totalInr)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 border border-[#2b2b34] bg-[#111114] px-5 py-3 font-mono text-xs tracking-[0.2em] hover:border-[#E63242]"
          >
            <ShoppingBag className="h-4 w-4" />
            CONTINUE SHOPPING
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#D6C9A7] hover:text-[#E63242]"
          >
            VIEW IN ADMIN DASHBOARD [DEMO] →
          </Link>
        </div>
      </div>
    </div>
  );
};
