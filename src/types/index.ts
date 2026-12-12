export type Category =
  | 'Oversized Hoodies'
  | 'Graphic Hoodies'
  | 'Baggy Jeans'
  | 'Wide-Leg Denim'
  | 'Cargo Pants'
  | 'Oversized T-Shirts'
  | 'Zip-Up Jackets'
  | 'Streetwear Accessories';

export type CatalogueFilterGroup = 'ALL' | 'OUTERWEAR' | 'TOPS' | 'BOTTOMS' | 'HARDWARE';

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type ProductBadge = 'NEW' | 'LIMITED' | 'ARCHIVE' | 'RESTOCK' | 'DROP_001';

export interface ColorOption {
  name: string;
  hex: string;
  trimHex?: string;
  code: string;
  image?: string;
}

export interface ProductAngle {
  label: string;
  src: string;
  viewType: 'front' | 'back' | 'detail' | 'editorial' | 'cutout';
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  category: Category;
  filterGroup: CatalogueFilterGroup;
  priceInr: number;
  compareAtInr?: number;
  badge?: ProductBadge;
  collection: string;
  ringSlot?: number; // 0..5 for the 6 hero 3D ring garments
  modelUrl: string; // /assets/models/*.glb
  animaSync: number; // Gachiakuta Vital Instrument resonance %
  jinkiCode: string; // e.g. "JINKI_01 // ABYSS_FLEECE"
  jinkiNote: string; // subtle Gachiakuta trash-punk craftsmanship lore
  description: string;
  fabricDetails: string;
  fitNotes: string;
  careNotes: string;
  colors: ColorOption[];
  sizes: Size[];
  stock: number;
  available: boolean;
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
  primaryImage: string;
  hoverImage: string;
  angles: ProductAngle[];
}

export interface CartItem {
  id: string;
  productId: string;
  sku: string;
  name: string;
  slug: string;
  priceInr: number;
  image: string;
  color: ColorOption;
  size: Size;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Completed' | 'Cancelled';
export type PaymentMethod = 'UPI' | 'Card' | 'COD';
export type DeliveryMethod = 'Standard Dispatch (4-6 Days)' | 'Express Air (1-2 Days)' | 'Studio Pickup (Mumbai)';
export type InvoiceStatus = 'Paid' | 'Pending' | 'Cancelled';

export interface CustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  customer: CustomerInfo;
  items: CartItem[];
  subtotalInr: number;
  discountCode?: string;
  discountInr: number;
  shippingInr: number;
  gstRatePercent: number;
  gstInr: number;
  totalInr: number;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  status: OrderStatus;
  invoiceStatus: InvoiceStatus;
  isDemo: true;
}

export type SessionType =
  | 'Personal Styling Session'
  | 'Private Collection Preview'
  | 'Virtual Styling Consultation'
  | 'New Drop Preview Appointment';

export type BookingStatus = 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';

export interface StudioBooking {
  id: string;
  reference: string;
  sessionType: SessionType;
  date: string;
  timeSlot: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string;
  status: BookingStatus;
  createdAt: string;
  isDemo: true;
}

export interface CollectionMeta {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  season: string;
  description: string;
  coverImage: string;
  accentColor: string;
  productCount: number;
}
