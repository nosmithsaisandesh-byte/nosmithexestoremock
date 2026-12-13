import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrandSymbol } from './BrandLogo';
import { useStore } from '../context/StoreContext';

const NAV_LINKS: Array<{ to: string; label: string; hash?: string; studioTag?: boolean }> = [
  { to: '/shop', label: 'SHOP' },
  { to: '/#ring', label: '3D RING', hash: 'ring' },
  { to: '/#rail', label: 'THE RAIL', hash: 'rail' },
  { to: '/try-on', label: 'TRY-ON', studioTag: true },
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      className={`fixed top-0 left-0 right-0 z-[90] h-16 border-b transition-colors duration-300 ${
        scrolled
          ? 'border-[rgba(213,201,186,0.18)] bg-[#080808]'
          : 'border-[rgba(213,201,186,0.14)] bg-[#080808]/95'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Sharp Brand Symbol & Wordmark */}
        <Link
          to="/"
          aria-label="NOSMITH.EXE Home"
          className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8D2338]"
        >
          <BrandSymbol height={26} />
          <span className="font-garment text-base sm:text-lg tracking-[0.06em] uppercase">
            <span className="text-chrome">NOSMITH</span>
            <span className="text-[#8D2338]">.EXE</span>
          </span>
        </Link>

        {/* Center Architectural Navigation Links */}
        <nav aria-label="Main Navigation" className="hidden lg:flex h-full items-center gap-1">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={(e) => handleHashClick(e, link.hash)}
              className={({ isActive }) => {
                const active = isActive && !link.hash;
                return `relative flex h-full items-center gap-1.5 px-3.5 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors focus:outline-none focus-visible:text-[#F2F0ED] ${
                  active
                    ? 'bg-[#390D19]/65 text-[#F2F0ED] border-b-2 border-[#8D2338]'
                    : 'text-[#B8B8B8] hover:text-[#F2F0ED] hover:bg-[#390D19]/30'
                }`;
              }}
            >
              {link.studioTag && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#8D2338]" aria-hidden="true" />
              )}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right: Persistent Cart Bag Button + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2.5">
          <motion.button
            id="global-bag-target"
            ref={registerBagButton}
            key={bagBounceTick}
            initial={bagBounceTick > 0 ? { scale: 1.2 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Shopping bag, ${cartCount} items`}
            className="relative flex h-10 w-10 items-center justify-center border border-[rgba(213,201,186,0.22)] bg-[#080808] text-[#F2F0ED] hover:border-[#8D2338] hover:bg-[#390D19]/40 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#F2F0ED]" />
            <span
              className={`absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center px-1 font-mono text-[10px] font-bold transition-colors ${
                cartCount > 0 ? 'bg-[#8D2338] text-[#F2F0ED]' : 'bg-[#390D19] text-[#D5C9BA]'
              }`}
            >
              {cartCount}
            </span>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center border border-[rgba(213,201,186,0.22)] bg-[#080808] text-[#F2F0ED] hover:border-[#8D2338] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 bottom-0 z-[89] lg:hidden border-t border-[rgba(213,201,186,0.14)] bg-[#080808] overflow-y-auto"
          >
            <div className="flex flex-col px-5 py-6 divide-y divide-[rgba(213,201,186,0.12)]">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={(e) => {
                    if (link.hash) handleHashClick(e, link.hash);
                    else setMobileOpen(false);
                  }}
                  className={({ isActive }) =>
                    `flex items-center justify-between py-4 font-mono text-xs tracking-[0.22em] transition-colors ${
                      isActive && !link.hash ? 'text-[#F2F0ED] border-l-2 border-[#8D2338] pl-3' : 'text-[#D5C9BA]'
                    }`
                  }
                >
                  <span className="inline-flex items-center gap-2.5">
                    {link.studioTag && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#8D2338]" aria-hidden="true" />
                    )}
                    {link.label}
                  </span>
                  <span className="text-[#B8B8B8]">↗</span>
                </NavLink>
              ))}
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-4 font-mono text-xs tracking-[0.22em] text-[#D5C9BA]"
              >
                <span>VIEW FULL BAG ({cartCount})</span>
                <span>→</span>
              </Link>
              <div className="pt-5 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#B8B8B8]">
                <ShieldAlert className="h-3.5 w-3.5 text-[#8D2338] shrink-0" />
                <span>DEMO_ENVIRONMENT // ALL DATA SIMULATED</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
