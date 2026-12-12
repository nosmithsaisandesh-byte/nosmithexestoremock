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
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            aria-label="Shopping Bag Drawer"
            className="fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#24242b] bg-[#0b0b0e] text-[#F3F1EC]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1f1f25] px-5 py-4">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-4 w-4 text-[#E63242]" />
                <span className="font-mono text-xs tracking-[0.22em] uppercase">
                  YOUR BAG ({cartCount})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="border border-[#27272e] p-1.5 text-[#C0C0C5] hover:border-[#E63242] hover:text-[#F3F1EC] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free shipping bar */}
            <div className="border-b border-[#1a1a20] bg-[#111114] px-5 py-2.5 font-mono text-[10px] tracking-[0.18em] text-[#C0C0C5]">
              {cartSubtotal >= 5000 ? (
                <span className="text-[#D6C9A7]">✓ COMPLIMENTARY STUDIO EXPRESS UNLOCKED</span>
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
                  <ShoppingBag className="h-10 w-10 text-[#33333b] mb-4" />
                  <p className="font-heading text-base uppercase tracking-wider text-[#F3F1EC]">
                    YOUR BAG IS EMPTY
                  </p>
                  <p className="mt-2 max-w-xs text-xs text-[#77777D]">
                    Explore DROP_001 oversized hoodies, washed wide denim, and studio objects.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 bg-[#E63242] px-5 py-2.5 font-mono text-[11px] tracking-[0.2em] text-[#F3F1EC] hover:bg-[#c82332] transition-colors"
                  >
                    EXPLORE SHOP
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 border border-[#1d1d24] bg-[#111114] p-3"
                  >
                    <Link
                      to={`/product/${item.productId}`}
                      onClick={() => setCartOpen(false)}
                      className="h-24 w-20 shrink-0 overflow-hidden bg-[#18181d]"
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
                            className="block truncate font-heading text-xs font-semibold uppercase tracking-wider text-[#F3F1EC] hover:text-[#E63242]"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 font-mono text-[10px] text-[#77777D]">
                            {item.size} / {item.color.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#77777D] hover:text-[#E63242] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#2a2a32] bg-[#080808]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-[#C0C0C5] hover:text-[#F3F1EC] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 font-mono text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-[#C0C0C5] hover:text-[#F3F1EC] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#F3F1EC]">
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
              <div className="border-t border-[#1f1f25] bg-[#111114] p-5 space-y-3">
                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between text-[#C0C0C5]">
                    <span>SUBTOTAL</span>
                    <span>{formatINR(cartSubtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#E63242]">
                      <span>PROMO ({discountCode})</span>
                      <span>- {formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#77777D]">
                    <span>EST. SHIPPING</span>
                    <span>{estimatedShipping === 0 ? 'FREE' : formatINR(estimatedShipping)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    to="/cart"
                    onClick={() => setCartOpen(false)}
                    className="border border-[#2f2f38] bg-[#080808] py-3 text-center font-mono text-[11px] tracking-[0.2em] text-[#F3F1EC] hover:border-[#C0C0C5] transition-colors"
                  >
                    EDIT BAG
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="bg-[#E63242] py-3 text-center font-mono text-[11px] font-bold tracking-[0.2em] text-[#F3F1EC] hover:bg-[#c82332] transition-colors"
                  >
                    CHECKOUT →
                  </Link>
                </div>
                <p className="text-center font-mono text-[9px] tracking-[0.2em] text-[#77777D]">
                  DEMO MODE // MOCK CHECKOUT & GST INVOICE
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
