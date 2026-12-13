import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    discountAmount,
    discountCode,
    removeFromCart,
    updateCartQuantity,
    cartCount,
  } = useStore();

  const estimatedShipping = cartSubtotal === 0 || cartSubtotal >= 5000 ? 0 : 199;

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[110] bg-black/80"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            aria-label="Shopping Bag Drawer"
            className="fixed top-0 right-0 z-[110] flex h-full w-full max-w-md flex-col border-l border-[rgba(213,201,186,0.18)] bg-[#080808] text-[#F2F0ED]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[rgba(213,201,186,0.14)] px-5 py-4">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-4 w-4 text-[#8D2338]" />
                <span className="font-mono text-xs tracking-[0.22em] uppercase">
                  YOUR BAG ({cartCount})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="border border-[rgba(213,201,186,0.2)] p-1.5 text-[#B8B8B8] hover:border-[#8D2338] hover:text-[#F2F0ED] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free shipping bar */}
            <div className="border-b border-[rgba(213,201,186,0.14)] bg-[#390D19]/45 px-5 py-2.5 font-mono text-[10px] tracking-[0.18em] text-[#D5C9BA]">
              {cartSubtotal >= 5000 ? (
                <span className="text-[#F2F0ED]">✓ COMPLIMENTARY STUDIO EXPRESS UNLOCKED</span>
              ) : (
                <span>
                  ADD {formatINR(5000 - cartSubtotal)} MORE FOR FREE STANDARD DISPATCH
                </span>
              )}
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="h-10 w-10 text-[#390D19] mb-4" />
                  <p className="font-heading text-base uppercase tracking-wider text-[#F2F0ED]">
                    YOUR BAG IS EMPTY
                  </p>
                  <p className="mt-2 max-w-xs text-xs text-[#B8B8B8]">
                    Explore DROP_001 oversized hoodies, washed wide denim, and studio objects.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 bg-[#8D2338] border border-[#8D2338] px-5 py-2.5 font-mono text-[11px] tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors"
                  >
                    EXPLORE SHOP
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 border border-[rgba(213,201,186,0.14)] bg-[#0c0c10] p-3"
                  >
                    <Link
                      to={`/product/${item.productId}`}
                      onClick={() => setCartOpen(false)}
                      className="h-24 w-20 shrink-0 overflow-hidden bg-[#080808] border border-[rgba(213,201,186,0.12)]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.productId}`}
                            onClick={() => setCartOpen(false)}
                            className="block truncate font-garment text-xs font-bold uppercase tracking-wider text-[#F2F0ED] hover:text-[#D5C9BA]"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                            {item.size} / {item.color.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#B8B8B8] hover:text-[#8D2338] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[rgba(213,201,186,0.18)] bg-[#080808]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 font-mono text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#F2F0ED]">
                          {formatINR(item.priceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer totals */}
            {cart.length > 0 && (
              <div className="border-t border-[rgba(213,201,186,0.14)] bg-[#390D19]/30 p-5 space-y-3">
                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between text-[#D5C9BA]">
                    <span>SUBTOTAL</span>
                    <span>{formatINR(cartSubtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#8D2338]">
                      <span>PROMO ({discountCode})</span>
                      <span>- {formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#B8B8B8]">
                    <span>EST. SHIPPING</span>
                    <span>{estimatedShipping === 0 ? 'FREE' : formatINR(estimatedShipping)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    to="/cart"
                    onClick={() => setCartOpen(false)}
                    className="border border-[rgba(213,201,186,0.22)] bg-[#080808] py-3 text-center font-mono text-[11px] tracking-[0.2em] text-[#F2F0ED] hover:border-[#D5C9BA] transition-colors"
                  >
                    EDIT BAG
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="bg-[#8D2338] border border-[#8D2338] py-3 text-center font-mono text-[11px] font-bold tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors"
                  >
                    CHECKOUT →
                  </Link>
                </div>
                <p className="text-center font-mono text-[9px] tracking-[0.2em] text-[#B8B8B8]">
                  [DEMO_ENVIRONMENT // SIMULATED ORDER & GST INVOICE]
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
