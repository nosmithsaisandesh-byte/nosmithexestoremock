import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Mail, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[rgba(213,201,186,0.14)] bg-[#080808] text-[#F2F0ED]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Manifesto column */}
          <div className="lg:col-span-5 space-y-6">
            <BrandLogo variant="horizontal" size="md" showSlogan />
            <blockquote className="max-w-md space-y-3 border-l-2 border-[#8D2338] pl-4 text-sm leading-relaxed text-[#D5C9BA]">
              <p>
                Clothing has always been more than fabric. It&apos;s identity, expression and the
                freedom to exist outside the expected.
              </p>
              <p>
                NOSMITH.EXE is an independent streetwear atelier engineered around exaggerated
                silhouettes, salvaged textures, and architectural tailoring.
              </p>
              <p className="font-serif-editorial text-base text-[#F2F0ED]">
                &ldquo;No uniform. No permission. Not made to fit in.&rdquo;
              </p>
            </blockquote>
            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] tracking-[0.2em] text-[#B8B8B8]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#8D2338]" />
                LOWER PAREL, MUMBAI
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#B8B8B8]" />
                STUDIO@NOSMITH.DEMO
              </span>
            </div>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:col-span-7">
            <div>
              <h3 className="mb-4 font-mono text-[11px] tracking-[0.25em] text-[#B8B8B8] uppercase">
                ARCHIVE // NAV
              </h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Shop', to: '/shop' },
                  { label: 'Collections', to: '/collections' },
                  { label: 'Virtual Try-On', to: '/try-on' },
                  { label: 'Creator & Story', to: '/about' },
                  { label: 'Studio Bookings', to: '/booking' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-[#D5C9BA] hover:text-[#F2F0ED] transition-colors inline-flex items-center gap-1 border-b border-transparent hover:border-[#8D2338]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-mono text-[11px] tracking-[0.25em] text-[#B8B8B8] uppercase">
                SYSTEM // OPS
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/cart" className="text-[#D5C9BA] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338] transition-colors">
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link to="/checkout" className="text-[#D5C9BA] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338] transition-colors">
                    Mock Checkout
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="text-[#D5C9BA] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338] transition-colors">
                    Admin Dashboard (Demo)
                  </Link>
                </li>
                <li>
                  <Link to="/about#contact" className="text-[#D5C9BA] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338] transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-mono text-[11px] tracking-[0.25em] text-[#B8B8B8] uppercase">
                LEGAL // SOCIAL
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/about#privacy" className="text-[#D5C9BA] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338] transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link to="/about#terms" className="text-[#D5C9BA] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338] transition-colors">
                    Terms
                  </Link>
                </li>
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#D5C9BA] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338] transition-colors"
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
        <div className="mt-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[rgba(213,201,186,0.14)] pt-8 font-mono text-[10px] tracking-[0.2em] text-[#B8B8B8]">
          <span>© 2026 NOSMITH.EXE // HYDERABAD · TOKYO</span>
          <span className="text-[#D5C9BA]">
            [DEMO_ENVIRONMENT // SIMULATED ORDER ARCHIVE]
          </span>
        </div>
      </div>
    </footer>
  );
};
