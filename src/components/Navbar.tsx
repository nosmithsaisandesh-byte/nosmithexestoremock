import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrandSymbol } from './BrandLogo';
import { useStore } from '../context/StoreContext';

const NAV_LINKS: Array<{ to: string; label: string; hash?: string; pulse?: boolean }> = [
  { to: '/#ring', label: '3D RING', hash: 'ring' },
  { to: '/#rail', label: 'THE RAIL', hash: 'rail' },
  { to: '/try-on', label: 'TRY-ON', pulse: true },
  { to: '/shop', label: 'SHOP' },
  { to: '/about', label: 'CREATOR' },
  { to: '/booking', label: 'BOOKING' },
  { to: '/admin', label: 'ADMIN [DEMO]' },
];

export const Navbar: React.FC = () => {
  const { cartCount, setCartOpen, registerBagButton, bagBounceTick } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHashClick = (e: React.MouseEvent, hash?: string) => {
    if (!hash) return;
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${hash}`);
      return;
    }
    document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[90] h-16 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#080808]/92 backdrop-blur-md'
          : 'bg-gradient-to-b from-[#080808]/90 via-[#080808]/45 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Animated nex-monogram + crisp animated NOSMITH.EXE */}
        <Link
          to="/"
          aria-label="NOSMITH.EXE Home"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <motion.span
            whileHover={{ scale: 1.08, rotate: -3 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            className="inline-flex"
          >
            <BrandSymbol height={28} />
          </motion.span>
          <span className="font-garment text-base sm:text-lg tracking-[0.06em] uppercase">
            <span className="text-chrome">NOSMITH</span>
            <span className="text-[#E63242] animate-exe-loop">.EXE</span>
          </span>
        </Link>

        {/* Center Pill Navigation */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-5 rounded-full border border-[#F3F1EC]/10 bg-[#111114]/75 px-5 py-2 backdrop-blur-md"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={(e) => handleHashClick(e, link.hash)}
              className={({ isActive }) =>
                `relative inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors ${
                  isActive && !link.hash ? 'text-[#F3F1EC]' : 'text-[#9a9aa2] hover:text-[#F3F1EC]'
                }`
              }
            >
              {link.pulse && (
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E63242] opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E63242]" />
                </span>
              )}
              {link.label}
              {link.pulse && (
                <span className="border border-[#E63242]/60 bg-[#E63242]/15 px-1 py-0.2 text-[8px] font-bold tracking-[0.12em] text-[#E63242]">
                  BETA
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: Circular Cart Bag Button + Mobile Menu */}
        <div className="flex items-center gap-3">
          <motion.button
            id="global-bag-target"
            ref={registerBagButton}
            key={bagBounceTick}
            initial={bagBounceTick > 0 ? { scale: 1.28 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 450, damping: 16 }}
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Bag, ${cartCount} items`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#F3F1EC]/16 bg-[#111114]/90 text-[#F3F1EC] hover:border-[#E63242] transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#F3F1EC]" />
            <span
              className={`absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold transition-colors ${
                cartCount > 0 ? 'bg-[#E63242] text-[#F3F1EC]' : 'bg-[#222228] text-[#9a9aa2]'
              }`}
            >
              {cartCount}
            </span>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center border border-[#2c2c35] bg-[#111114] text-[#F3F1EC] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-[#222228] bg-[#080808]/98 backdrop-blur-xl overflow-hidden"
          >
            <div className="flex flex-col px-4 py-5 space-y-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={(e) => {
                    if (link.hash) handleHashClick(e, link.hash);
                    else setMobileOpen(false);
                  }}
                  className="flex items-center justify-between border-b border-white/[0.06] py-3.5 font-mono text-xs tracking-[0.22em] text-[#F3F1EC]"
                >
                  <span className="inline-flex items-center gap-2">
                    {link.pulse && (
                      <span className="h-2 w-2 rounded-full bg-[#E63242]" aria-hidden="true" />
                    )}
                    {link.label}
                    {link.pulse && (
                      <span className="border border-[#E63242]/60 bg-[#E63242]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#E63242]">
                        BETA
                      </span>
                    )}
                  </span>
                  <span className="text-[#77777D]">↗</span>
                </NavLink>
              ))}
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between border-b border-white/[0.06] py-3.5 font-mono text-xs tracking-[0.22em] text-[#D6C9A7]"
              >
                <span>VIEW FULL BAG ({cartCount})</span>
                <span>→</span>
              </Link>
              <div className="pt-3 flex items-center gap-2 font-mono text-[10px] text-[#77777D]">
                <ShieldAlert className="h-3.5 w-3.5 text-[#E63242] shrink-0" />
                <span>DEMO STOREFRONT — ALL DATA SIMULATED</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
