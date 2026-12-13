import React, { useMemo, useState } from 'react';
import { GlitchDisplayText } from '../components/GlitchDisplayText';
import {
  AlertTriangle,
  Calendar,
  Download,
  Eye,
  FileText,
  IndianRupee,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, formatShortDate } from '../utils/format';
import { generateInvoicePdf } from '../utils/invoicePdf';
import { CreateInvoiceForm, InvoicePreviewModal } from '../components/Invoice';
import type { Category, Order, OrderStatus } from '../types';

type AdminTab = 'overview' | 'orders' | 'billing' | 'products' | 'bookings';

const CATEGORIES: Category[] = [
  'Oversized Hoodies',
  'Graphic Hoodies',
  'Baggy Jeans',
  'Wide-Leg Denim',
  'Cargo Pants',
  'Oversized T-Shirts',
  'Zip-Up Jackets',
  'Streetwear Accessories',
];

export const AdminDashboard: React.FC = () => {
  const {
    products,
    orders,
    bookings,
    updateOrderStatus,
    addProduct,
    updateProduct,
    updateBookingStatus,
    resetDemoState,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);

  // Add Product modal/form state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdSku, setNewProdSku] = useState('NEX-NEW-015');
  const [newProdCat, setNewProdCat] = useState<Category>('Oversized Hoodies');
  const [newProdPrice, setNewProdPrice] = useState(4599);
  const [newProdStock, setNewProdStock] = useState(20);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalInr, 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;
    const completedOrders = orders.filter((o) => o.status === 'Completed').length;
    const totalInventory = products.reduce((s, p) => s + p.stock, 0);
    const activeBookings = bookings.filter((b) => b.status !== 'Cancelled').length;
    return {
      totalRevenue,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalInventory,
      pendingOrders,
      completedOrders,
      activeBookings,
    };
  }, [orders, products, bookings]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'ALL' && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.invoiceNumber.toLowerCase().includes(q) ||
          o.customer.fullName.toLowerCase().includes(q) ||
          o.customer.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    addProduct({
      sku: newProdSku.trim().toUpperCase(),
      name: newProdName.trim(),
      subtitle: 'Studio Edition',
      category: newProdCat,
      filterGroup: 'OUTERWEAR',
      priceInr: Number(newProdPrice),
      badge: 'NEW',
      collection: 'DROP_001',
      modelUrl: '/assets/models/01-void-hoodie.glb',
      animaSync: 90,
      jinkiCode: 'SPEC_CUSTOM // STUDIO',
      jinkiNote: 'Created via NOSMITH.EXE Demo Admin Console.',
      description: 'Studio-created garment added via NOSMITH.EXE Demo Admin.',
      fabricDetails: '500 GSM Combed Heavyweight Cotton.',
      fitNotes: 'Boxy Y2K oversized fit.',
      careNotes: 'Cold wash inside out.',
      colors: [{ name: 'Obsidian Black', hex: '#0D0D10', trimHex: '#070709', code: 'OBK' }],
      sizes: ['S', 'M', 'L', 'XL'],
      stock: Number(newProdStock),
      available: Number(newProdStock) > 0,
      newArrival: true,
      primaryImage: '/assets/products/void01-front.jpg',
      hoverImage: '/assets/campaign/model-hoodie-back.jpg',
      angles: [
        { label: 'Front View', src: '/assets/products/void01-front.jpg', viewType: 'front' },
        { label: 'Back View', src: '/assets/campaign/model-hoodie-back.jpg', viewType: 'back' },
      ],
    });
    setNewProdName('');
    setShowAddProduct(false);
  };

  return (
    <div className="min-h-screen bg-[#080808] pt-28 pb-20 text-[#F2F0ED]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-8">
        {/* DEMO BANNER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#8D2338]/60 bg-[#8D2338]/10 p-4">
          <div className="flex items-start sm:items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-[#8D2338] shrink-0" />
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#F2F0ED]">
                DEMO MANAGEMENT DASHBOARD — NOT A PRODUCTION ADMIN SYSTEM
              </p>
              <p className="text-xs text-[#B8B8B8]">
                All revenue, invoices, stock edits, orders, and bookings are simulated in browser
                LocalStorage.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetDemoState}
            className="inline-flex items-center gap-2 border border-[#2f2f38] bg-[#080808] px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-[#D5C9BA] hover:border-[#8D2338] cursor-pointer self-start md:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            RESET DEMO DATA
          </button>
        </div>

        {/* Header + Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-[#1d1d24] pb-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338]">
              INTERNAL CONSOLE // NOSMITH.EXE
            </p>
            <GlitchDisplayText
              text="ADMIN & BILLING [DEMO]"
              as="h1"
              delayIndex={0}
              className="mt-1 font-display text-3xl sm:text-4xl uppercase tracking-tight"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'overview', label: 'OVERVIEW' },
                { id: 'orders', label: `ORDERS (${orders.length})` },
                { id: 'billing', label: 'BILLING & INVOICES' },
                { id: 'products', label: `PRODUCTS (${products.length})` },
                { id: 'bookings', label: `BOOKINGS (${bookings.length})` },
              ] as Array<{ id: AdminTab; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`border px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] transition-colors cursor-pointer ${tab === t.id
                    ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED] font-bold'
                    : 'border-[#25252e] bg-[#0c0c10] text-[#B8B8B8] hover:border-[#B8B8B8]'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards (Always visible on Overview, compact summary) */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-[#1f1f27] bg-[#0c0c10] p-5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#77777D]">
                  <span>TOTAL MOCK REVENUE</span>
                  <IndianRupee className="h-4 w-4 text-[#8D2338]" />
                </div>
                <p className="mt-2 font-display text-3xl text-[#F2F0ED]">
                  {formatINR(metrics.totalRevenue)}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#D5C9BA]">
                  EXCLUDING CANCELLED ORDERS
                </p>
              </div>

              <div className="border border-[#1f1f27] bg-[#0c0c10] p-5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#77777D]">
                  <span>ORDERS (PENDING / DONE)</span>
                  <ShoppingCart className="h-4 w-4 text-[#B8B8B8]" />
                </div>
                <p className="mt-2 font-display text-3xl text-[#F2F0ED]">{metrics.totalOrders}</p>
                <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  {metrics.pendingOrders} PENDING · {metrics.completedOrders} COMPLETED
                </p>
              </div>

              <div className="border border-[#1f1f27] bg-[#0c0c10] p-5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#77777D]">
                  <span>PRODUCTS & INVENTORY</span>
                  <Package className="h-4 w-4 text-[#D5C9BA]" />
                </div>
                <p className="mt-2 font-display text-3xl text-[#F2F0ED]">
                  {metrics.totalProducts} SKUS
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  {metrics.totalInventory} TOTAL UNITS IN STOCK
                </p>
              </div>

              <div className="border border-[#1f1f27] bg-[#0c0c10] p-5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#77777D]">
                  <span>STUDIO BOOKINGS</span>
                  <Calendar className="h-4 w-4 text-[#8D2338]" />
                </div>
                <p className="mt-2 font-display text-3xl text-[#F2F0ED]">
                  {metrics.activeBookings}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  ACTIVE STUDIO RESERVATIONS
                </p>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="border border-[#1f1f27] bg-[#0c0c10] p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-mono text-xs tracking-[0.22em] text-[#D5C9BA] uppercase">
                  RECENT MOCK TRANSACTIONS
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="font-mono text-[10px] text-[#8D2338] hover:underline cursor-pointer"
                >
                  MANAGE ALL ORDERS →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full font-mono text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[#77777D]">
                      <th className="py-2.5 text-left">INVOICE</th>
                      <th className="py-2.5 text-left">CUSTOMER</th>
                      <th className="py-2.5 text-left">METHOD</th>
                      <th className="py-2.5 text-left">STATUS</th>
                      <th className="py-2.5 text-right">TOTAL</th>
                      <th className="py-2.5 text-right">PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 6).map((o) => (
                      <tr key={o.id} className="border-b border-white/[0.04]">
                        <td className="py-3 text-[#F2F0ED]">{o.invoiceNumber}</td>
                        <td className="py-3 text-[#B8B8B8]">{o.customer.fullName}</td>
                        <td className="py-3 text-[#77777D]">{o.paymentMethod}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 text-[10px] ${o.status === 'Completed'
                                ? 'bg-[#D5C9BA]/20 text-[#D5C9BA]'
                                : o.status === 'Cancelled'
                                  ? 'bg-[#8D2338]/20 text-[#8D2338]'
                                  : 'bg-white/10 text-[#F2F0ED]'
                              }`}
                          >
                            {o.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 text-right font-bold">{formatINR(o.totalInr)}</td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => generateInvoicePdf(o)}
                            className="text-[#8D2338] hover:underline cursor-pointer"
                          >
                            PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#77777D]" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order ID, invoice, customer, city..."
                  className="w-full border border-[#2a2a33] bg-[#0c0c10] pl-9 pr-3 py-2.5 font-mono text-xs text-[#F2F0ED]"
                />
              </div>

              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value as 'ALL' | OrderStatus)}
                className="border border-[#2a2a33] bg-[#0c0c10] px-3 py-2.5 font-mono text-xs text-[#F2F0ED]"
              >
                <option value="ALL">ALL STATUSES</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="border border-[#1f1f27] bg-[#0c0c10] overflow-x-auto">
              <table className="w-full font-mono text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#77777D]">
                    <th className="p-4 text-left">ORDER / DATE</th>
                    <th className="p-4 text-left">CUSTOMER</th>
                    <th className="p-4 text-left">ITEMS</th>
                    <th className="p-4 text-left">STATUS</th>
                    <th className="p-4 text-right">TOTAL</th>
                    <th className="p-4 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => (
                    <tr key={o.id} className="border-b border-white/[0.05]">
                      <td className="p-4">
                        <div className="font-bold text-[#F2F0ED]">{o.id}</div>
                        <div className="text-[10px] text-[#77777D]">
                          {formatShortDate(o.createdAt)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div>{o.customer.fullName}</div>
                        <div className="text-[10px] text-[#77777D]">{o.customer.city}</div>
                      </td>
                      <td className="p-4 text-[#B8B8B8]">{o.items.length} line(s)</td>
                      <td className="p-4">
                        <select
                          value={o.status}
                          onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                          className="border border-[#2b2b34] bg-[#080808] px-2.5 py-1.5 text-xs text-[#F2F0ED] cursor-pointer"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="p-4 text-right font-bold">{formatINR(o.totalInr)}</td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setPreviewOrder(o)}
                          className="inline-flex items-center gap-1 border border-[#2b2b34] px-2.5 py-1 hover:border-[#8D2338] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          VIEW
                        </button>
                        <button
                          type="button"
                          onClick={() => generateInvoicePdf(o)}
                          className="inline-flex items-center gap-1 bg-[#8D2338] px-2.5 py-1 text-[#F2F0ED] cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BILLING & INVOICES TAB */}
        {tab === 'billing' && (
          <div className="space-y-8">
            <CreateInvoiceForm onCreated={(created) => setPreviewOrder(created)} />

            <div className="border border-[#1f1f27] bg-[#0c0c10] overflow-x-auto">
              <div className="border-b border-white/[0.08] p-4 font-mono text-xs tracking-[0.2em] text-[#B8B8B8]">
                ALL GENERATED MOCK INVOICES
              </div>
              <table className="w-full font-mono text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#77777D]">
                    <th className="p-4 text-left">INVOICE #</th>
                    <th className="p-4 text-left">CLIENT</th>
                    <th className="p-4 text-right">GST</th>
                    <th className="p-4 text-right">GRAND TOTAL</th>
                    <th className="p-4 text-left">STATUS</th>
                    <th className="p-4 text-right">EXPORT</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b border-white/[0.05]">
                      <td className="p-4 font-bold text-[#F2F0ED]">{o.invoiceNumber}</td>
                      <td className="p-4 text-[#B8B8B8]">{o.customer.fullName}</td>
                      <td className="p-4 text-right text-[#77777D]">
                        {formatINR(o.gstInr)} ({o.gstRatePercent}%)
                      </td>
                      <td className="p-4 text-right font-bold">{formatINR(o.totalInr)}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 text-[10px] ${o.invoiceStatus === 'Paid'
                              ? 'bg-[#D5C9BA]/20 text-[#D5C9BA]'
                              : o.invoiceStatus === 'Cancelled'
                                ? 'bg-[#8D2338]/20 text-[#8D2338]'
                                : 'bg-white/10 text-[#F2F0ED]'
                            }`}
                        >
                          {o.invoiceStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setPreviewOrder(o)}
                          className="inline-flex items-center gap-1 border border-[#2b2b34] px-2.5 py-1 hover:border-[#8D2338] cursor-pointer"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          PREVIEW
                        </button>
                        <button
                          type="button"
                          onClick={() => generateInvoicePdf(o)}
                          className="inline-flex items-center gap-1 bg-[#8D2338] px-2.5 py-1 text-[#F2F0ED] cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRODUCTS & INVENTORY TAB */}
        {tab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <p className="font-mono text-xs text-[#77777D]">
                EDIT PRICES, ADJUST INVENTORY, OR TOGGLE GARMENT AVAILABILITY IN REAL TIME.
              </p>
              <button
                type="button"
                onClick={() => setShowAddProduct((v) => !v)}
                className="inline-flex items-center gap-2 bg-[#8D2338] px-4 py-2.5 font-mono text-xs font-bold tracking-[0.18em] text-[#F2F0ED] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                ADD PRODUCT
              </button>
            </div>

            {showAddProduct && (
              <form
                onSubmit={handleAddProduct}
                className="border border-[#8D2338]/50 bg-[#0c0c10] p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
              >
                <label className="space-y-1 font-mono text-[10px] text-[#77777D]">
                  <span>GARMENT NAME *</span>
                  <input
                    type="text"
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="PHANTOM_02 Hoodie"
                    className="w-full border border-[#2a2a33] bg-[#080808] px-3 py-2 text-xs text-[#F2F0ED]"
                  />
                </label>
                <label className="space-y-1 font-mono text-[10px] text-[#77777D]">
                  <span>SKU</span>
                  <input
                    type="text"
                    value={newProdSku}
                    onChange={(e) => setNewProdSku(e.target.value)}
                    className="w-full border border-[#2a2a33] bg-[#080808] px-3 py-2 text-xs text-[#F2F0ED]"
                  />
                </label>
                <label className="space-y-1 font-mono text-[10px] text-[#77777D]">
                  <span>CATEGORY</span>
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value as Category)}
                    className="w-full border border-[#2a2a33] bg-[#080808] px-3 py-2 text-xs text-[#F2F0ED]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 font-mono text-[10px] text-[#77777D]">
                  <span>PRICE (₹) / STOCK</span>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={100}
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(Number(e.target.value))}
                      className="w-1/2 border border-[#2a2a33] bg-[#080808] px-2 py-2 text-xs text-[#F2F0ED]"
                    />
                    <input
                      type="number"
                      min={0}
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(Number(e.target.value))}
                      className="w-1/2 border border-[#2a2a33] bg-[#080808] px-2 py-2 text-xs text-[#F2F0ED]"
                    />
                  </div>
                </label>
                <button
                  type="submit"
                  className="bg-[#8D2338] py-2.5 font-mono text-xs font-bold text-[#F2F0ED] cursor-pointer"
                >
                  SAVE SKU
                </button>
              </form>
            )}

            <div className="border border-[#1f1f27] bg-[#0c0c10] overflow-x-auto">
              <table className="w-full font-mono text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#77777D]">
                    <th className="p-4 text-left">PRODUCT</th>
                    <th className="p-4 text-left">CATEGORY</th>
                    <th className="p-4 text-right">PRICE (₹)</th>
                    <th className="p-4 text-right">STOCK</th>
                    <th className="p-4 text-center">AVAILABILITY</th>
                    <th className="p-4 text-right">EDIT</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const isEditing = editingProdId === p.id;
                    return (
                      <tr key={p.id} className="border-b border-white/[0.05]">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.primaryImage}
                              alt={p.name}
                              className="h-12 w-9 object-cover bg-[#1a1a20]"
                            />
                            <div>
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={p.name}
                                  onChange={(e) => updateProduct({ ...p, name: e.target.value })}
                                  className="border border-[#8D2338] bg-[#080808] px-2 py-1 text-xs text-[#F2F0ED]"
                                />
                              ) : (
                                <div className="font-bold text-[#F2F0ED]">{p.name}</div>
                              )}
                              <div className="text-[10px] text-[#77777D]">{p.sku}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-[#B8B8B8]">{p.category}</td>
                        <td className="p-4 text-right">
                          {isEditing ? (
                            <input
                              type="number"
                              value={p.priceInr}
                              onChange={(e) =>
                                updateProduct({
                                  ...p,
                                  priceInr: Math.max(0, Number(e.target.value)),
                                })
                              }
                              className="w-24 border border-[#8D2338] bg-[#080808] px-2 py-1 text-right text-xs text-[#F2F0ED]"
                            />
                          ) : (
                            formatINR(p.priceInr)
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <input
                            type="number"
                            min={0}
                            value={p.stock}
                            aria-label={`Stock for ${p.name}`}
                            onChange={(e) => {
                              const nextStock = Math.max(0, Number(e.target.value));
                              updateProduct({
                                ...p,
                                stock: nextStock,
                                available: nextStock > 0 ? p.available : false,
                              });
                            }}
                            className="w-16 border border-[#2a2a33] bg-[#080808] px-2 py-1 text-right text-xs text-[#F2F0ED]"
                          />
                        </td>
                        <td className="p-4 text-center">
                          <button
                            type="button"
                            onClick={() => updateProduct({ ...p, available: !p.available })}
                            className={`px-3 py-1 text-[10px] font-bold cursor-pointer ${p.available
                                ? 'bg-[#D5C9BA]/20 text-[#D5C9BA]'
                                : 'bg-[#8D2338]/20 text-[#8D2338]'
                              }`}
                          >
                            {p.available ? 'AVAILABLE' : 'UNAVAILABLE'}
                          </button>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            type="button"
                            onClick={() => setEditingProdId(isEditing ? null : p.id)}
                            className="border border-[#2b2b34] px-3 py-1 hover:border-[#8D2338] cursor-pointer"
                          >
                            {isEditing ? 'DONE' : 'EDIT'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {tab === 'bookings' && (
          <div className="border border-[#1f1f27] bg-[#0c0c10] overflow-x-auto">
            <table className="w-full font-mono text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#77777D]">
                  <th className="p-4 text-left">REF</th>
                  <th className="p-4 text-left">CLIENT</th>
                  <th className="p-4 text-left">SESSION</th>
                  <th className="p-4 text-left">DATE / SLOT</th>
                  <th className="p-4 text-left">STATUS</th>
                  <th className="p-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((bk) => (
                  <tr key={bk.id} className="border-b border-white/[0.05]">
                    <td className="p-4 font-bold text-[#F2F0ED]">{bk.reference}</td>
                    <td className="p-4">
                      <div>{bk.customerName}</div>
                      <div className="text-[10px] text-[#77777D]">{bk.customerEmail}</div>
                    </td>
                    <td className="p-4 text-[#B8B8B8]">{bk.sessionType}</td>
                    <td className="p-4 text-[#D5C9BA]">
                      {bk.date} @ {bk.timeSlot}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 text-[10px] ${bk.status === 'Confirmed'
                            ? 'bg-[#D5C9BA]/20 text-[#D5C9BA]'
                            : bk.status === 'Cancelled'
                              ? 'bg-[#8D2338]/20 text-[#8D2338]'
                              : 'bg-white/10 text-[#F2F0ED]'
                          }`}
                      >
                        {bk.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(bk.id, 'Confirmed')}
                        className="border border-[#2b2b34] px-2.5 py-1 text-[#D5C9BA] hover:border-[#D5C9BA] cursor-pointer"
                      >
                        APPROVE
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(bk.id, 'Cancelled')}
                        className="border border-[#2b2b34] px-2.5 py-1 text-[#8D2338] hover:border-[#8D2338] cursor-pointer"
                      >
                        CANCEL
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {previewOrder && (
        <InvoicePreviewModal order={previewOrder} onClose={() => setPreviewOrder(null)} />
      )}
    </div>
  );
};
