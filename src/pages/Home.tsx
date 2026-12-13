import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, CheckCircle2, ZoomIn } from 'lucide-react';
import { HeroUnmaskSection } from '../components/HeroUnmaskSection';
import { HeroRingSection } from '../components/HeroRingSection';
import { DiagonalRailSection } from '../components/DiagonalRailSection';
import { CreatorScrollSection } from '../components/CreatorScrollSection';
import { VideoSection } from '../components/VideoSection';
import { ProductCard } from '../components/ProductCard';
import { GlitchDisplayText } from '../components/GlitchDisplayText';
import { useStore } from '../context/StoreContext';
import { STUDIO_TIME_SLOTS } from '../data/mockBookings';
import type { CatalogueFilterGroup, SessionType, StudioBooking } from '../types';

const FILTER_GROUPS: CatalogueFilterGroup[] = ['ALL', 'OUTERWEAR', 'TOPS', 'BOTTOMS', 'HARDWARE'];

export const Home: React.FC = () => {
  const { products, isSlotBooked, createBooking } = useStore();
  const [filterGroup, setFilterGroup] = useState<CatalogueFilterGroup>('ALL');

  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [sessionType, setSessionType] = useState<SessionType>('Personal Styling Session');
  const [bookingSlot, setBookingSlot] = useState<string>(
    () => STUDIO_TIME_SLOTS.find((s) => !isSlotBooked(todayIso, s)) ?? STUDIO_TIME_SLOTS[0]
  );
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [bookingDone, setBookingDone] = useState<StudioBooking | null>(null);
  const [bookingErr, setBookingErr] = useState('');

  const filteredCatalogue = useMemo(() => {
    if (filterGroup === 'ALL') return products;
    return products.filter((p) => p.filterGroup === filterGroup);
  }, [products, filterGroup]);

  const scrollToRing = () => {
    document.getElementById('ring')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingErr('');
    if (!clientName.trim() || !clientEmail.trim() || !clientPhone.trim()) {
      setBookingErr('Complete name, email, and phone to reserve.');
      return;
    }
    const res = createBooking({
      sessionType,
      date: todayIso,
      timeSlot: bookingSlot,
      customerName: clientName.trim(),
      customerEmail: clientEmail.trim(),
      customerPhone: clientPhone.trim(),
      notes: 'Reserved from Home Studio Section 07',
    });
    if (!res.ok || !res.booking) {
      setBookingErr(res.error ?? 'Slot unavailable.');
      return;
    }
    setBookingDone(res.booking);
    setClientName('');
    setClientEmail('');
    setClientPhone('');
  };

  return (
    <div className="bg-[#080808] text-[#F2F0ED]">
      {/* SECTION 01: 4-BEAT HERO OPENING & WEBGL UNMASK CANVAS */}
      <HeroUnmaskSection onScrollToRing={scrollToRing} />

      {/* SECTION 02: INTERACTIVE 3D GARMENT RING & BAG FLIGHT */}
      <HeroRingSection />

      {/* SECTION 03: DIAGONAL GARMENT-RAIL ARCHIVE */}
      <DiagonalRailSection />

      {/* SECTION 04: SCROLL-SCRUBBED NOCTURNAL CREATOR CINEMA (400VH STICKY STAGE) */}
      <CreatorScrollSection mode="editorial" />

      {/* SECTION 05: 16-SECOND DUAL-CLIP CAMPAIGN FILM */}
      <VideoSection />

      {/* SECTION 05B: ASYMMETRIC BORDERLESS EDITORIAL LOOKBOOK */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(213,201,186,0.14)] pb-6">
          <div>
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#D5C9BA]">
              05 // LOOKBOOK &amp; MACRO TEXTURES
            </span>
            <GlitchDisplayText
              text="EDITORIAL ARCHIVE"
              as="h2"
              delayIndex={0}
              className="mt-2 font-syne text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight block"
            />
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#B8B8B8] hover:text-[#F2F0ED] border-b border-transparent hover:border-[#8D2338] pb-1 transition-colors"
          >
            EXPLORE DROP_001 CAPSULES <ArrowRight className="h-3.5 w-3.5 text-[#8D2338]" />
          </Link>
        </div>

        {/* Row 1: Raw-edge wide architectural photography paired with negative-space pull-quote */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 group relative overflow-hidden"
          >
            <img
              src="/assets/campaign/corridor-trio.jpg"
              alt="Sector Corridor Concrete Trio Editorial"
              loading="eager"
              className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <span className="font-mono text-[10px] tracking-[0.22em] text-[#8D2338]">
                LOOK_01 // SECTOR CORRIDOR
              </span>
              <span className="font-serif-editorial text-lg text-[#D5C9BA]">
                &ldquo;Heavyweight armor cut for brutalist concrete corridors.&rdquo;
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 space-y-6"
          >
            <div className="border-l-2 border-[#8D2338] pl-5 py-2 space-y-3">
              <p className="font-mono text-[10px] tracking-[0.26em] text-[#B8B8B8]">
                ATELIER NOTE // DROP_001
              </p>
              <p className="font-serif-editorial text-2xl sm:text-3xl leading-snug text-[#D5C9BA]">
                &ldquo;Heavyweight silhouettes finished with exposed oxblood cross-seams and brushed steel hardware.&rdquo;
              </p>
            </div>
            <div className="group relative overflow-hidden">
              <img
                src="/assets/campaign/lookbook-crouched-1.jpg"
                alt="CHROME_99 Wet Concrete Study"
                loading="eager"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <p className="mt-2 font-mono text-[10px] tracking-[0.2em] text-[#B8B8B8]">
                LOOK_02 // CHROME_99 + HARNESS RIG
              </p>
            </div>
          </motion.div>
        </div>

        {/* Row 2: Borderless trio of editorial & macro suture craftsmanship */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 group relative overflow-hidden">
            <img
              src="/assets/campaign/lookbook-duo-front.jpg"
              alt="Editorial Duo Oxblood Cross-Stitch Hoodies"
              loading="eager"
              className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.22em] text-[#8D2338]">
                LOOK_03 // CORRIDOR DUO
              </span>
              <span className="font-sans-body text-xs text-[#D5C9BA]">
                Oxblood cross-stitch hoodies &amp; safety-pin hood closures
              </span>
            </div>
          </div>

          <div className="md:col-span-3 group relative overflow-hidden">
            <div className="relative overflow-hidden">
              <img
                src="/assets/textures/boro-embroidery.jpg"
                alt="Oxblood X-Suture Macro Embroidery"
                loading="eager"
                className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <ZoomIn className="pointer-events-none absolute top-3 right-3 h-4 w-4 text-[#8D2338] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="mt-2.5 font-mono text-[10px] tracking-[0.2em] text-[#D5C9BA]">
              01 // X-SUTURE THREADWORK
            </p>
          </div>

          <div className="md:col-span-3 group relative overflow-hidden">
            <div className="relative overflow-hidden">
              <img
                src="/assets/textures/ykk-zipper-macro.jpg"
                alt="YKK Brushed Silver Hardware Macro"
                loading="eager"
                className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <ZoomIn className="pointer-events-none absolute top-3 right-3 h-4 w-4 text-[#8D2338] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="mt-2.5 font-mono text-[10px] tracking-[0.2em] text-[#D5C9BA]">
              02 // INDUSTRIAL YKK ALLOY
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 06: DROP_001 FEATURED SHOWCASE (1px ARCHITECTURAL HAIRLINE GRID) */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-20 lg:pb-28">
        <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[rgba(213,201,186,0.14)] pb-6">
          <div>
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338]">
              06 // COMPLETE 12-PIECE ARCHIVE
            </span>
            <GlitchDisplayText
              text="DROP_001 SHOWCASE"
              as="h2"
              delayIndex={1}
              className="mt-2 font-syne text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight block"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTER_GROUPS.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setFilterGroup(grp)}
                className={`border px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] transition-colors cursor-pointer ${
                  filterGroup === grp
                    ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED] font-bold'
                    : 'border-[rgba(213,201,186,0.16)] bg-[#080808] text-[#D5C9BA] hover:border-[#F2F0ED]'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>

        {/* Crisp 1px architectural divider grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCatalogue.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* SECTION 07: PRIVATE STYLING & DROP PREVIEW BOOKING TERMINAL */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-20 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border border-[rgba(213,201,186,0.16)] bg-[#390D19]/30 p-6 sm:p-10">
          <div className="lg:col-span-5 space-y-4">
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338]">
              07 // MUMBAI ATELIER &amp; VIRTUAL
            </span>
            <GlitchDisplayText
              text="PRIVATE SESSIONS"
              as="h2"
              delayIndex={2}
              className="mt-2 font-syne text-3xl sm:text-4xl uppercase tracking-tight block"
            />
            <p className="font-serif-editorial text-xl text-[#D5C9BA]">
              Personal Styling · Private Archive Preview · DROP_002 Early Access
            </p>
            <p className="font-sans-body text-sm leading-relaxed text-[#D5C9BA]/90">
              Book a private fitting, collection preview, or virtual consultation. Simulated
              reservations sync live to the Admin Dashboard and prevent double-booked slots.
            </p>
            <div className="pt-2">
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#F2F0ED] hover:text-[#D5C9BA] border-b border-[#8D2338] pb-1"
              >
                <Calendar className="h-4 w-4 text-[#8D2338]" />
                OPEN FULL 14-DAY CALENDAR →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            {bookingDone ? (
              <div className="border border-[rgba(213,201,186,0.28)] bg-[#080808] p-6 space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs text-[#D5C9BA]">
                  <CheckCircle2 className="h-4 w-4 text-[#8D2338]" />
                  SESSION RESERVED — REF {bookingDone.reference}
                </div>
                <p className="text-sm text-[#D5C9BA]">
                  {bookingDone.sessionType} locked for {bookingDone.date} at {bookingDone.timeSlot} IST.
                </p>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingDone(null)}
                    className="bg-[#8D2338] border border-[#8D2338] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F2F0ED] cursor-pointer hover:bg-[#390D19]"
                  >
                    NEW BOOKING
                  </button>
                  <Link
                    to="/admin"
                    className="border border-[rgba(213,201,186,0.22)] px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-[#D5C9BA] hover:border-[#8D2338]"
                  >
                    VIEW IN ADMIN →
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuickBooking} className="space-y-3">
                {bookingErr && (
                  <p className="font-mono text-xs text-[#8D2338] bg-[#080808] px-3 py-1.5 border border-[#8D2338]">{bookingErr}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value as SessionType)}
                    aria-label="Studio session type"
                    className="border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-2.5 font-mono text-xs text-[#F2F0ED]"
                  >
                    <option value="Personal Styling Session">Personal Styling Session</option>
                    <option value="Private Collection Preview">Private Collection Preview</option>
                    <option value="Virtual Styling Consultation">Virtual Styling Consultation</option>
                    <option value="New Drop Preview Appointment">DROP_002 Early Access</option>
                  </select>

                  <select
                    value={bookingSlot}
                    onChange={(e) => setBookingSlot(e.target.value)}
                    aria-label="Available time slot"
                    className="border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-2.5 font-mono text-xs text-[#F2F0ED]"
                  >
                    {STUDIO_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot} disabled={isSlotBooked(todayIso, slot)}>
                        {todayIso} · {slot} {isSlotBooked(todayIso, slot) ? '(BOOKED)' : '(OPEN)'}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Full Name *"
                    className="border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-2.5 text-xs text-[#F2F0ED] placeholder:text-[#B8B8B8]/60"
                  />
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="Email Address *"
                    className="border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-2.5 text-xs text-[#F2F0ED] placeholder:text-[#B8B8B8]/60"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Phone (+91 ...)"
                    className="flex-1 border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-2.5 text-xs text-[#F2F0ED] placeholder:text-[#B8B8B8]/60"
                  />
                  <button
                    type="submit"
                    className="bg-[#8D2338] border border-[#8D2338] px-6 py-3 font-mono text-xs font-bold tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors cursor-pointer"
                  >
                    RESERVE SLOT (DEMO)
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
