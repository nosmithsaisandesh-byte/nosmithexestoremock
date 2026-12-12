import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_MOCK_ORDERS } from '../data/mockOrders';
import { INITIAL_MOCK_BOOKINGS } from '../data/mockBookings';
import { generateId, PROMO_CODES } from '../utils/format';
import type {
  BookingStatus,
  CartItem,
  ColorOption,
  CustomerInfo,
  DeliveryMethod,
  InvoiceStatus,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SessionType,
  Size,
  StudioBooking,
} from '../types';

const STORAGE_KEYS = {
  CART: 'nosmith_cart_v1',
  PRODUCTS: 'nosmith_products_v4',
  ORDERS: 'nosmith_orders_v4',
  BOOKINGS: 'nosmith_bookings_v1',
  GST_RATE: 'nosmith_gst_v4',
  DISCOUNT: 'nosmith_discount_v4',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface FlyingBagPayload {
  id: string;
  image: string;
  name: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  bookings: StudioBooking[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  discountCode: string;
  applyDiscountCode: (code: string) => { ok: boolean; message: string };
  clearDiscountCode: () => void;
  gstRatePercent: number;
  setGstRatePercent: (rate: number) => void;
  // Flying bag animation & feedback
  registerBagButton: (el: HTMLButtonElement | null) => void;
  flyingItems: FlyingBagPayload[];
  bagBounceTick: number;
  addedToast: string | null;
  // Cart operations
  addToCart: (
    product: Product,
    color: ColorOption,
    size: Size,
    quantity?: number,
    options?: { sourceEl?: HTMLElement | null; snapshotUrl?: string; openDrawer?: boolean }
  ) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  updateCartVariant: (cartItemId: string, newColor: ColorOption, newSize: Size) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  discountAmount: number;
  // Checkout
  placeMockOrder: (payload: {
    customer: CustomerInfo;
    deliveryMethod: DeliveryMethod;
    paymentMethod: PaymentMethod;
  }) => Order;
  // Admin / Orders
  updateOrderStatus: (orderId: string, status: OrderStatus, invoiceStatus?: InvoiceStatus) => void;
  createManualInvoiceOrder: (order: Omit<Order, 'id' | 'invoiceNumber' | 'createdAt' | 'isDemo'>) => Order;
  // Admin / Products
  addProduct: (product: Omit<Product, 'id' | 'slug'>) => Product;
  updateProduct: (product: Product) => void;
  // Bookings
  isSlotBooked: (date: string, timeSlot: string) => boolean;
  createBooking: (payload: {
    sessionType: SessionType;
    date: string;
    timeSlot: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    notes?: string;
  }) => { ok: boolean; booking?: StudioBooking; error?: string };
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  resetDemoState: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.CART, []));
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_MOCK_ORDERS)
  );
  const [bookings, setBookings] = useState<StudioBooking[]>(() =>
    readStorage(STORAGE_KEYS.BOOKINGS, INITIAL_MOCK_BOOKINGS)
  );
  const [gstRatePercent, setGstRatePercent] = useState<number>(() =>
    readStorage(STORAGE_KEYS.GST_RATE, 18)
  );
  const [discountCode, setDiscountCode] = useState<string>(() =>
    readStorage(STORAGE_KEYS.DISCOUNT, '')
  );
  const [cartOpen, setCartOpen] = useState(false);

  const bagBtnRef = useRef<HTMLButtonElement | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingBagPayload[]>([]);
  const [bagBounceTick, setBagBounceTick] = useState(0);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const registerBagButton = useCallback((el: HTMLButtonElement | null) => {
    bagBtnRef.current = el;
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GST_RATE, JSON.stringify(gstRatePercent));
  }, [gstRatePercent]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISCOUNT, JSON.stringify(discountCode));
  }, [discountCode]);

  const showToast = useCallback((msg: string) => {
    setAddedToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setAddedToast(null), 2200);
  }, []);

  const addToCart: StoreContextValue['addToCart'] = (
    product,
    color,
    size,
    quantity = 1,
    options
  ) => {
    const key = `${product.id}__${color.name}__${size}`;
    const resolvedImage = color.image ?? product.primaryImage;
    const flyImage = options?.snapshotUrl ?? resolvedImage;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === key);
      if (existing) {
        return prev.map((item) =>
          item.id === key ? { ...item, quantity: Math.min(10, item.quantity + quantity) } : item
        );
      }
      return [
        ...prev,
        {
          id: key,
          productId: product.id,
          sku: product.sku,
          name: product.name,
          slug: product.slug,
          priceInr: product.priceInr,
          image: resolvedImage,
          color,
          size,
          quantity,
        },
      ];
    });

    // Trigger 950ms curved Bézier flying garment animation towards top-right bag icon
    const bagRect = bagBtnRef.current?.getBoundingClientRect();
    const srcRect = options?.sourceEl?.getBoundingClientRect();
    const startX = srcRect ? srcRect.left + srcRect.width * 0.35 : window.innerWidth * 0.35;
    const startY = srcRect ? srcRect.top + srcRect.height * 0.5 : window.innerHeight * 0.5;
    const endX = bagRect ? bagRect.left + bagRect.width / 2 : window.innerWidth - 44;
    const endY = bagRect ? bagRect.top + bagRect.height / 2 : 32;

    const flyId = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setFlyingItems((prev) => [
      ...prev,
      { id: flyId, image: flyImage, name: product.name, startX, startY, endX, endY },
    ]);

    window.setTimeout(() => {
      setFlyingItems((prev) => prev.filter((f) => f.id !== flyId));
      setBagBounceTick((t) => t + 1);
      try {
        const chime = new Audio('/assets/audio/bag-land.wav');
        chime.volume = 0.25;
        chime.play().catch(() => {});
      } catch {
        // ignore audio policy block
      }
      showToast(`ADDED TO BAG ✓ — ${product.name} (${size})`);
      if (options?.openDrawer) setCartOpen(true);
    }, 950);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, quantity: Math.min(10, quantity) } : item
      )
    );
  };

  const updateCartVariant = (cartItemId: string, newColor: ColorOption, newSize: Size) => {
    setCart((prev) => {
      const target = prev.find((i) => i.id === cartItemId);
      if (!target) return prev;
      const newKey = `${target.productId}__${newColor.name}__${newSize}`;
      if (newKey === cartItemId) return prev;
      const withoutOld = prev.filter((i) => i.id !== cartItemId);
      const existing = withoutOld.find((i) => i.id === newKey);
      if (existing) {
        return withoutOld.map((i) =>
          i.id === newKey ? { ...i, quantity: Math.min(10, i.quantity + target.quantity) } : i
        );
      }
      return [
        ...withoutOld,
        {
          ...target,
          id: newKey,
          color: newColor,
          size: newSize,
          image: newColor.image ?? target.image,
        },
      ];
    });
  };

  const clearCart = () => setCart([]);

  const applyDiscountCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'Enter a promo code.' };
    if (PROMO_CODES[normalized]) {
      setDiscountCode(normalized);
      return { ok: true, message: `${PROMO_CODES[normalized].label} applied.` };
    }
    return { ok: false, message: 'Invalid code. Try DROP001, NOMADE15, or NEX20.' };
  };

  const clearDiscountCode = () => setDiscountCode('');

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.priceInr * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    const promo = PROMO_CODES[discountCode];
    if (!promo) return 0;
    return Math.round((cartSubtotal * promo.percent) / 100);
  }, [cartSubtotal, discountCode]);

  const placeMockOrder: StoreContextValue['placeMockOrder'] = ({
    customer,
    deliveryMethod,
    paymentMethod,
  }) => {
    const shippingInr =
      deliveryMethod === 'Studio Pickup (Mumbai)'
        ? 0
        : deliveryMethod === 'Express Air (1-2 Days)'
          ? 349
          : cartSubtotal >= 5000
            ? 0
            : 199;
    const taxable = Math.max(0, cartSubtotal - discountAmount);
    const gstInr = Math.round((taxable * gstRatePercent) / 100);
    const totalInr = taxable + shippingInr + gstInr;

    const orderNum = String(orders.length + 152).padStart(4, '0');
    const newOrder: Order = {
      id: `NEX-ORD-2026-${orderNum}`,
      invoiceNumber: `INV-NEX-2026-${orderNum}`,
      createdAt: new Date().toISOString(),
      customer,
      items: [...cart],
      subtotalInr: cartSubtotal,
      discountCode: discountCode || undefined,
      discountInr: discountAmount,
      shippingInr,
      gstRatePercent,
      gstInr,
      totalInr,
      deliveryMethod,
      paymentMethod,
      paymentRef:
        paymentMethod === 'COD'
          ? `MOCK-COD-${orderNum}`
          : `MOCK-${paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
      status: paymentMethod === 'COD' ? 'Pending' : 'Processing',
      invoiceStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
      isDemo: true,
    };

    setProducts((prev) =>
      prev.map((p) => {
        const bought = cart.filter((c) => c.productId === p.id).reduce((s, c) => s + c.quantity, 0);
        if (!bought) return p;
        const nextStock = Math.max(0, p.stock - bought);
        return { ...p, stock: nextStock, available: nextStock > 0 ? p.available : false };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setDiscountCode('');
    return newOrder;
  };

  const updateOrderStatus = (
    orderId: string,
    status: OrderStatus,
    invoiceStatus?: InvoiceStatus
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              invoiceStatus:
                invoiceStatus ??
                (status === 'Cancelled'
                  ? 'Cancelled'
                  : status === 'Completed'
                    ? 'Paid'
                    : o.invoiceStatus),
            }
          : o
      )
    );
  };

  const createManualInvoiceOrder: StoreContextValue['createManualInvoiceOrder'] = (payload) => {
    const orderNum = String(orders.length + 152).padStart(4, '0');
    const created: Order = {
      ...payload,
      id: `NEX-ORD-2026-${orderNum}`,
      invoiceNumber: `INV-NEX-2026-${orderNum}`,
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    setOrders((prev) => [created, ...prev]);
    return created;
  };

  const addProduct = (product: Omit<Product, 'id' | 'slug'>) => {
    const slug = product.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const created: Product = {
      ...product,
      id: generateId('prod').toLowerCase(),
      slug: `${slug}-${Math.floor(100 + Math.random() * 900)}`,
    };
    setProducts((prev) => [created, ...prev]);
    return created;
  };

  const updateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const isSlotBooked = (date: string, timeSlot: string) => {
    return bookings.some(
      (b) => b.date === date && b.timeSlot === timeSlot && b.status !== 'Cancelled'
    );
  };

  const createBooking: StoreContextValue['createBooking'] = (payload) => {
    if (isSlotBooked(payload.date, payload.timeSlot)) {
      return {
        ok: false,
        error: `Slot ${payload.timeSlot} on ${payload.date} is already reserved. Choose another slot.`,
      };
    }
    const refNum = Math.floor(1000 + Math.random() * 9000);
    const created: StudioBooking = {
      id: generateId('bk').toLowerCase(),
      reference: `NEX-STU-${refNum}`,
      ...payload,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    setBookings((prev) => [created, ...prev]);
    return { ok: true, booking: created };
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
  };

  const resetDemoState = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_MOCK_ORDERS);
    setBookings(INITIAL_MOCK_BOOKINGS);
    setCart([]);
    setDiscountCode('');
    setGstRatePercent(18);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        orders,
        bookings,
        cartOpen,
        setCartOpen,
        discountCode,
        applyDiscountCode,
        clearDiscountCode,
        gstRatePercent,
        setGstRatePercent,
        registerBagButton,
        flyingItems,
        bagBounceTick,
        addedToast,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        updateCartVariant,
        clearCart,
        cartCount,
        cartSubtotal,
        discountAmount,
        placeMockOrder,
        updateOrderStatus,
        createManualInvoiceOrder,
        addProduct,
        updateProduct,
        isSlotBooked,
        createBooking,
        updateBookingStatus,
        resetDemoState,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
