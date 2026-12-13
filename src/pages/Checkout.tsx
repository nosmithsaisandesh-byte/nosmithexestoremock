import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import type { CustomerInfo, DeliveryMethod, PaymentMethod } from '../types';

const STEPS = [
  { id: 1, label: 'CUSTOMER INFO' },
  { id: 2, label: 'SHIPPING ADDRESS' },
  { id: 3, label: 'DELIVERY METHOD' },
  { id: 4, label: 'PAYMENT (MOCK)' },
  { id: 5, label: 'ORDER REVIEW' },
];

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    cartSubtotal,
    discountAmount,
    discountCode,
    gstRatePercent,
    setGstRatePercent,
    placeMockOrder,
  } = useStore();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');

  const [customer, setCustomer] = useState<CustomerInfo>({
    fullName: 'Arjun Deshmukh',
    email: 'arjun.demo@nosmith.test',
    phone: '+91 98200 12345',
    addressLine1: '14th Road, Khar West',
    addressLine2: 'Suite 302, Studio Heights',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400052',
    country: 'India',
  });

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    'Standard Dispatch (4-6 Days)'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('nosmith.demo@okaxis');
  const [cardLast4, setCardLast4] = useState('4242');

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#080808] pt-32 pb-20 px-4 text-center text-[#F2F0ED]">
        <div className="mx-auto max-w-md border border-[#1f1f26] bg-[#0c0c10] p-10">
          <h1 className="font-display text-2xl uppercase">NO ITEMS IN BAG</h1>
          <p className="mt-2 text-xs text-[#77777D]">
            Your bag is empty. Add garments before opening mock checkout.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block bg-[#8D2338] px-6 py-3 font-mono text-xs font-bold tracking-[0.2em]"
          >
            RETURN TO SHOP
          </Link>
        </div>
      </div>
    );
  }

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

  const validateAndNext = () => {
    setError('');
    if (step === 1) {
      if (!customer.fullName.trim() || !customer.email.trim() || !customer.phone.trim()) {
        setError('Please complete full name, email, and phone number.');
        return;
      }
    }
    if (step === 2) {
      if (
        !customer.addressLine1.trim() ||
        !customer.city.trim() ||
        !customer.state.trim() ||
        !customer.postalCode.trim()
      ) {
        setError('Please complete street address, city, state, and PIN code.');
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleConfirmMockOrder = () => {
    const order = placeMockOrder({
      customer,
      deliveryMethod,
      paymentMethod,
    });
    navigate(`/order-success/${order.id}`);
  };

  return (
    <div className="min-h-screen bg-[#080808] pt-28 pb-20 text-[#F2F0ED]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* DEMO MODE BANNER */}
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-[#8D2338]/60 bg-[#8D2338]/10 px-4 py-3">
          <div className="flex items-center gap-2.5 font-mono text-xs text-[#F2F0ED]">
            <AlertTriangle className="h-4 w-4 text-[#8D2338] shrink-0" />
            <span>
              <strong>[DEMO_ENVIRONMENT // SIMULATED ORDER]:</strong> NO REAL PAYMENTS, CARDS, OR ORDERS ARE PROCESSED.
            </span>
          </div>
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#D5C9BA]">
            LOCALSTORAGE SIMULATION
          </span>
        </div>

        {/* Stepper */}
        <div className="mb-10 grid grid-cols-2 sm:grid-cols-5 gap-2">
          {STEPS.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => s.id <= step && setStep(s.id)}
                className={`flex items-center gap-2 border px-3 py-2.5 text-left font-mono text-[10px] tracking-[0.16em] transition-colors cursor-pointer ${
                  active
                    ? 'border-[#8D2338] bg-[#16161c] text-[#F2F0ED]'
                    : done
                      ? 'border-[#D5C9BA]/50 bg-[#0c0c10] text-[#D5C9BA]'
                      : 'border-[#1f1f27] bg-[#0c0c0f] text-[#77777D]'
                }`}
              >
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center text-[10px] font-bold ${
                    done
                      ? 'bg-[#D5C9BA] text-[#080808]'
                      : active
                        ? 'bg-[#8D2338] text-[#F2F0ED]'
                        : 'bg-[#1c1c22] text-[#77777D]'
                  }`}
                >
                  {done ? <Check className="h-3 w-3" /> : s.id}
                </span>
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Form Panel */}
          <div className="lg:col-span-8 border border-[#1f1f27] bg-[#0c0c10] p-6 sm:p-8 space-y-6">
            {error && (
              <div className="border border-[#8D2338] bg-[#8D2338]/10 p-3 font-mono text-xs text-[#8D2338]">
                {error}
              </div>
            )}

            {/* Step 1: Customer Information */}
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl uppercase">STEP 01 // CUSTOMER INFORMATION</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      FULL NAME *
                    </label>
                    <input
                      type="text"
                      value={customer.fullName}
                      onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      EMAIL ADDRESS *
                    </label>
                    <input
                      type="email"
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      PHONE NUMBER *
                    </label>
                    <input
                      type="tel"
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Shipping Address */}
            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl uppercase">STEP 02 // SHIPPING ADDRESS</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      ADDRESS LINE 1 *
                    </label>
                    <input
                      type="text"
                      value={customer.addressLine1}
                      onChange={(e) => setCustomer({ ...customer, addressLine1: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      APARTMENT / LANDMARK (OPTIONAL)
                    </label>
                    <input
                      type="text"
                      value={customer.addressLine2 ?? ''}
                      onChange={(e) => setCustomer({ ...customer, addressLine2: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      CITY *
                    </label>
                    <input
                      type="text"
                      value={customer.city}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      STATE *
                    </label>
                    <input
                      type="text"
                      value={customer.state}
                      onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      PIN CODE *
                    </label>
                    <input
                      type="text"
                      value={customer.postalCode}
                      onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
                      COUNTRY
                    </label>
                    <input
                      type="text"
                      value={customer.country}
                      onChange={(e) => setCustomer({ ...customer, country: e.target.value })}
                      className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Delivery Method */}
            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl uppercase">STEP 03 // DELIVERY METHOD</h2>
                <div className="space-y-3">
                  {(
                    [
                      {
                        method: 'Standard Dispatch (4-6 Days)',
                        price: cartSubtotal >= 5000 ? 'FREE' : formatINR(199),
                        desc: 'Tracked pan-India studio packaging dispatch.',
                      },
                      {
                        method: 'Express Air (1-2 Days)',
                        price: formatINR(349),
                        desc: 'Priority air courier from Mumbai warehouse.',
                      },
                      {
                        method: 'Studio Pickup (Mumbai)',
                        price: 'FREE',
                        desc: 'Collect in person at Lower Parel Industrial Estate.',
                      },
                    ] as const
                  ).map((opt) => {
                    const selected = deliveryMethod === opt.method;
                    return (
                      <button
                        key={opt.method}
                        type="button"
                        onClick={() => setDeliveryMethod(opt.method)}
                        className={`flex w-full items-center justify-between border p-4 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#8D2338] bg-[#18181f]'
                            : 'border-[#25252e] bg-[#080808] hover:border-[#B8B8B8]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Truck className="mt-0.5 h-4 w-4 text-[#8D2338]" />
                          <div>
                            <div className="font-heading text-sm font-bold">{opt.method}</div>
                            <div className="text-xs text-[#77777D]">{opt.desc}</div>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#D5C9BA]">
                          {opt.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Payment Method (MOCK) */}
            {step === 4 && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl uppercase">STEP 04 // MOCK PAYMENT</h2>
                  <span className="border border-[#8D2338] px-2 py-0.5 font-mono text-[10px] text-[#8D2338]">
                    NO REAL CHARGE
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'UPI' as PaymentMethod, label: 'UPI (MOCK)', icon: Smartphone },
                    { id: 'Card' as PaymentMethod, label: 'DEBIT / CREDIT (MOCK)', icon: CreditCard },
                    { id: 'COD' as PaymentMethod, label: 'CASH ON DELIVERY', icon: Wallet },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`flex flex-col items-start gap-2 border p-4 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#8D2338] bg-[#18181f]'
                            : 'border-[#25252e] bg-[#080808] hover:border-[#B8B8B8]'
                        }`}
                      >
                        <Icon className={`h-5 w-5 ${active ? 'text-[#8D2338]' : 'text-[#B8B8B8]'}`} />
                        <span className="font-mono text-xs font-bold tracking-[0.14em]">
                          {pm.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'UPI' && (
                  <div className="border border-[#24242d] bg-[#080808] p-4 space-y-2">
                    <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D]">
                      SIMULATED UPI VPA
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full border border-[#2a2a33] bg-[#0c0c10] px-3 py-2 font-mono text-xs text-[#F2F0ED]"
                    />
                  </div>
                )}

                {paymentMethod === 'Card' && (
                  <div className="border border-[#24242d] bg-[#080808] p-4 space-y-3">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[#D5C9BA]">
                      TEST CARD SIMULATION (NO REAL PAN STORED)
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        readOnly
                        value={`•••• •••• •••• ${cardLast4}`}
                        onChange={(e) => setCardLast4(e.target.value.slice(-4))}
                        className="border border-[#2a2a33] bg-[#0c0c10] px-3 py-2 font-mono text-xs text-[#F2F0ED]"
                      />
                      <input
                        type="text"
                        readOnly
                        value="12 / 29  ·  CVC ***"
                        className="border border-[#2a2a33] bg-[#0c0c10] px-3 py-2 font-mono text-xs text-[#77777D]"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'COD' && (
                  <div className="border border-[#24242d] bg-[#080808] p-4 font-mono text-xs text-[#B8B8B8]">
                    Simulated Cash on Delivery selected. Invoice will be marked PENDING until
                    updated in Admin Demo Dashboard.
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Order Review */}
            {step === 5 && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl uppercase">STEP 05 // FINAL ORDER REVIEW</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="border border-[#24242d] bg-[#080808] p-4 space-y-1">
                    <p className="font-mono text-[10px] text-[#8D2338]">SHIPPING TO</p>
                    <p className="font-bold text-[#F2F0ED]">{customer.fullName}</p>
                    <p className="text-[#B8B8B8]">{customer.addressLine1}</p>
                    {customer.addressLine2 && <p className="text-[#B8B8B8]">{customer.addressLine2}</p>}
                    <p className="text-[#B8B8B8]">
                      {customer.city}, {customer.state} {customer.postalCode}
                    </p>
                    <p className="font-mono text-[11px] text-[#77777D]">{customer.phone}</p>
                  </div>

                  <div className="border border-[#24242d] bg-[#080808] p-4 space-y-1">
                    <p className="font-mono text-[10px] text-[#D5C9BA]">DISPATCH & MOCK PAYMENT</p>
                    <p className="font-bold text-[#F2F0ED]">{deliveryMethod}</p>
                    <p className="text-[#B8B8B8]">Payment: {paymentMethod} (DEMO MODE)</p>
                    <p className="text-[#77777D]">Simulated GST Rate: {gstRatePercent}%</p>
                  </div>
                </div>

                {/* Configurable GST selector */}
                <div className="flex flex-wrap items-center justify-between gap-3 border border-[#24242d] bg-[#080808] p-4">
                  <span className="font-mono text-[11px] text-[#B8B8B8]">
                    CONFIGURABLE MOCK GST SLAB:
                  </span>
                  <div className="flex gap-2">
                    {[5, 12, 18].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setGstRatePercent(rate)}
                        className={`border px-3 py-1 font-mono text-xs cursor-pointer ${
                          gstRatePercent === rate
                            ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED]'
                            : 'border-[#2c2c35] bg-[#0c0c10] text-[#B8B8B8]'
                        }`}
                      >
                        {rate}% GST
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between border-t border-white/[0.08] pt-6">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="inline-flex items-center gap-2 border border-[#2c2c36] px-5 py-3 font-mono text-xs tracking-[0.18em] text-[#B8B8B8] hover:border-[#F2F0ED] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  BACK
                </button>
              ) : (
                <Link
                  to="/cart"
                  className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#77777D] hover:text-[#F2F0ED]"
                >
                  ← EDIT BAG
                </Link>
              )}

              {step < 5 ? (
                <button
                  type="button"
                  onClick={validateAndNext}
                  className="inline-flex items-center gap-2 bg-[#8D2338] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] cursor-pointer"
                >
                  CONTINUE
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmMockOrder}
                  className="inline-flex items-center gap-2 bg-[#8D2338] px-7 py-4 font-mono text-xs font-bold tracking-[0.22em] text-[#F2F0ED] hover:bg-[#390D19] cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  CONFIRM MOCK ORDER
                </button>
              )}
            </div>
          </div>

          {/* Right Summary Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="border border-[#1f1f27] bg-[#0c0c10] p-6 space-y-4">
              <h3 className="font-mono text-xs tracking-[0.24em] text-[#B8B8B8] uppercase">
                BAG BREAKDOWN ({cart.length} ITEMS)
              </h3>
              <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 text-xs">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-11 object-cover bg-[#18181d]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-semibold text-[#F2F0ED]">{item.name}</p>
                      <p className="font-mono text-[10px] text-[#77777D]">
                        {item.size} · {item.color.name} · ×{item.quantity}
                      </p>
                    </div>
                    <span className="font-mono text-xs">
                      {formatINR(item.priceInr * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-white/[0.08] pt-4 font-mono text-xs">
                <div className="flex justify-between text-[#B8B8B8]">
                  <span>SUBTOTAL</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#8D2338]">
                    <span>DISCOUNT ({discountCode})</span>
                    <span>- {formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#B8B8B8]">
                  <span>SHIPPING</span>
                  <span>{shippingInr === 0 ? 'FREE' : formatINR(shippingInr)}</span>
                </div>
                <div className="flex justify-between text-[#B8B8B8]">
                  <span>MOCK GST ({gstRatePercent}%)</span>
                  <span>{formatINR(gstInr)}</span>
                </div>
                <div className="flex justify-between border-t border-white/[0.1] pt-3 text-base font-bold text-[#F2F0ED]">
                  <span>GRAND TOTAL</span>
                  <span>{formatINR(totalInr)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
