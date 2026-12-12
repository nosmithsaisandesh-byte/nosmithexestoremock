import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Mail, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#1e1e24] bg-[#080808] text-[#F3F1EC]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Manifesto column */}
          <div className="lg:col-span-5 space-y-6">
            <BrandLogo variant="horizontal" size="md" showSlogan />
            <blockquote className="max-w-md space-y-3 border-l-2 border-[#E63242] pl-4 text-sm leading-relaxed text-[#C0C0C5]">
              <p>
                Clothing has always been more than fabric. It&apos;s identity, expression and the
                freedom to exist outside the expected.
              </p>
              <p>
                NOSMITH.EXE is an independent streetwear experiment built around oversized
                silhouettes, digital-age nostalgia and individual expression.
              </p>
              <p className="font-mono text-xs tracking-[0.2em] text-[#F3F1EC] uppercase">
                No uniform. No permission. Not made to fit in.
              </p>
            </blockquote>
            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] tracking-[0.2em] text-[#77777D]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E63242]" />
                LOWER PAREL, MUMBAI
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#C0C0C5]" />
                STUDIO@NOSMITH.DEMO
              </span>
            </div>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:col-span-7">
            <div>
              <h3 className="mb-4 font-mono text-[11px] tracking-[0.25em] text-[#77777D] uppercase">
                ARCHIVE // NAV
              </h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Shop', to: '/shop' },
                  { label: 'Collections', to: '/collections' },
                  { label: 'About', to: '/about' },
                  { label: 'Bookings', to: '/booking' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-[#C0C0C5] hover:text-[#E63242] transition-colors inline-flex items-center gap-1"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-mono text-[11px] tracking-[0.25em] text-[#77777D] uppercase">
                SYSTEM // OPS
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/cart" className="text-[#C0C0C5] hover:text-[#E63242] transition-colors">
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link to="/checkout" className="text-[#C0C0C5] hover:text-[#E63242] transition-colors">
                    Mock Checkout
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="text-[#C0C0C5] hover:text-[#E63242] transition-colors">
                    Admin Dashboard (Demo)
                  </Link>
                </li>
                <li>
                  <Link to="/about#contact" className="text-[#C0C0C5] hover:text-[#E63242] transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-mono text-[11px] tracking-[0.25em] text-[#77777D] uppercase">
                LEGAL // SOCIAL
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/about#privacy" className="text-[#C0C0C5] hover:text-[#E63242] transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link to="/about#terms" className="text-[#C0C0C5] hover:text-[#E63242] transition-colors">
                    Terms
                  </Link>
                </li>
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#C0C0C5] hover:text-[#E63242] transition-colors"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Instagram
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/[0.08] pt-8 font-mono text-[10px] tracking-[0.2em] text-[#77777D]">
          <span>© 2026 NOSMITH.EXE // SECTOR: ABYSS_01</span>
          <span className="text-[#D6C9A7]">
            DEMO_STORE // FICTIONAL ARCHIVE — NO REAL PAYMENTS OR ORDERS
          </span>
        </div>
      </div>
    </footer>
  );
};
