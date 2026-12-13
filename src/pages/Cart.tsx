import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GlitchDisplayText } from '../components/GlitchDisplayText';
import { formatINR } from '../utils/format';
import type { Size } from '../types';

export const Cart: React.FC = () => {
  const {
    cart,
    products,
    cartSubtotal,
    discountAmount,
    discountCode,
    applyDiscountCode,
    clearDiscountCode,
    gstRatePercent,
    removeFromCart,
    updateCartQuantity,
    updateCartVariant,
  } = useStore();

  const [promoInput, setPromoInput] = useState(discountCode);
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const estimatedShipping = cartSubtotal === 0 || cartSubtotal >= 5000 ? 0 : 199;
  const taxable = Math.max(0, cartSubtotal - discountAmount);
  const estimatedGst = Math.round((taxable * gstRatePercent) / 100);
  const finalTotal = taxable + estimatedShipping + estimatedGst;

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyDiscountCode(promoInput);
    setPromoFeedback({ ok: res.ok, msg: res.message });
  };

  return (
    <div className="min-h-screen bg-[#080808] pt-28 pb-20 text-[#F2F0ED]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#1d1d24] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338]">
              BAG // SIMULATED ORDER
            </p>
            <GlitchDisplayText
              text="SHOPPING BAG"
              as="h1"
              delayIndex={0}
              className="mt-2 font-display text-4xl sm:text-5xl uppercase tracking-tight"
            />
          </div>
          <Link
            to="/shop"
            className="font-mono text-xs tracking-[0.2em] text-[#B8B8B8] hover:text-[#8D2338]"
          >
            CONTINUE SHOPPING →
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="mt-14 border border-[#1f1f26] bg-[#0c0c10] p-14 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-[#33333c]" />
            <h2 className="mt-4 font-heading text-xl uppercase">YOUR BAG IS EMPTY</h2>
            <p className="mt-2 text-sm text-[#77777D]">
              Add hoodies, wide denim, or accessories from DROP_001 to begin mock checkout.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 bg-[#8D2338] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.2em] text-[#F2F0ED]"
            >
              EXPLORE THE DROP <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart items list */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const catalogProduct = products.find((p) => p.id === item.productId);
                const availSizes = catalogProduct?.sizes ?? ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
                const availColors = catalogProduct?.colors ?? [item.color];

                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row gap-5 border border-[#1f1f27] bg-[#0c0c10] p-4 sm:p-5"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      className="h-36 w-28 shrink-0 overflow-hidden bg-[#18181d]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="font-mono text-[10px] text-[#77777D]">{item.sku}</span>
                          <Link
                            to={`/product/${item.slug}`}
                            className="block font-heading text-base font-bold uppercase hover:text-[#8D2338]"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 font-mono text-xs text-[#B8B8B8]">
                            UNIT: {formatINR(item.priceInr)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="border border-[#26262f] p-2 text-[#77777D] hover:border-[#8D2338] hover:text-[#8D2338] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Variant selectors inside cart */}
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 font-mono text-[10px] text-[#77777D]">
                          SIZE:
                          <select
                            value={item.size}
                            onChange={(e) =>
                              updateCartVariant(item.id, item.color, e.target.value as Size)
                            }
                            className="border border-[#2b2b34] bg-[#080808] px-2 py-1 text-xs text-[#F2F0ED] cursor-pointer"
                          >
                            {availSizes.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex items-center gap-2 font-mono text-[10px] text-[#77777D]">
                          COLOUR:
                          <select
                            value={item.color.code}
                            onChange={(e) => {
                              const nextColor =
                                availColors.find((c) => c.code === e.target.value) ?? item.color;
                              updateCartVariant(item.id, nextColor, item.size);
                            }}
                            className="border border-[#2b2b34] bg-[#080808] px-2 py-1 text-xs text-[#F2F0ED] cursor-pointer"
                          >
                            {availColors.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                        <div className="inline-flex items-center border border-[#2b2b34] bg-[#080808]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="px-3 py-1.5 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-3 font-mono text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="px-3 py-1.5 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-mono text-base font-bold text-[#F2F0ED]">
                          {formatINR(item.priceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary Column */}
            <div className="lg:col-span-4 space-y-5">
              <div className="border border-[#1f1f27] bg-[#0c0c10] p-6 space-y-5">
                <h2 className="font-mono text-xs tracking-[0.24em] text-[#8D2338] uppercase">
                  ORDER SUMMARY (DEMO)
                </h2>

                {/* Discount form */}
                <form onSubmit={handlePromo} className="space-y-2">
                  <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D]">
                    PROMO CODE (TRY: DROP001, NOMADE15, NEX20)
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#77777D]" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="DROP001"
                        className="w-full border border-[#2b2b34] bg-[#080808] pl-8 pr-3 py-2 font-mono text-xs uppercase text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="border border-[#2b2b34] bg-[#19191f] px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-[#F2F0ED] hover:border-[#8D2338] cursor-pointer"
                    >
                      APPLY
                    </button>
                  </div>
                  {promoFeedback && (
                    <p
                      className={`font-mono text-[10px] ${
                        promoFeedback.ok ? 'text-[#D5C9BA]' : 'text-[#8D2338]'
                      }`}
                    >
                      {promoFeedback.msg}
                    </p>
                  )}
                  {discountCode && (
                    <button
                      type="button"
                      onClick={() => {
                        clearDiscountCode();
                        setPromoInput('');
                        setPromoFeedback(null);
                      }}
                      className="font-mono text-[10px] text-[#77777D] underline hover:text-[#8D2338] cursor-pointer"
                    >
                      Remove code {discountCode}
                    </button>
                  )}
                </form>

                {/* Totals */}
                <div className="space-y-2.5 border-t border-white/[0.08] pt-4 font-mono text-xs">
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
                    <span>EST. SHIPPING</span>
                    <span>{estimatedShipping === 0 ? 'FREE' : formatINR(estimatedShipping)}</span>
                  </div>
                  <div className="flex justify-between text-[#B8B8B8]">
                    <span>MOCK GST ({gstRatePercent}%)</span>
                    <span>{formatINR(estimatedGst)}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/[0.1] pt-3 text-base font-bold text-[#F2F0ED]">
                    <span>TOTAL</span>
                    <span>{formatINR(finalTotal)}</span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="flex w-full items-center justify-center gap-2 bg-[#8D2338] py-4 font-mono text-xs font-bold tracking-[0.22em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors"
                >
                  PROCEED TO CHECKOUT
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
