import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useVelocity } from 'framer-motion';
import { ArrowRight, Calendar, CheckCircle2, ZoomIn } from 'lucide-react';
import { HeroUnmaskSection } from '../components/HeroUnmaskSection';
import { HeroRingSection } from '../components/HeroRingSection';
import { DiagonalRailSection } from '../components/DiagonalRailSection';
import { VideoSection } from '../components/VideoSection';
import { ProductCard } from '../components/ProductCard';
import { GlitchDisplayText } from '../components/GlitchDisplayText';
import { useStore } from '../context/StoreContext';
import { STUDIO_TIME_SLOTS } from '../data/mockBookings';
import type { CatalogueFilterGroup, SessionType, StudioBooking } from '../types';

const FILTER_GROUPS: CatalogueFilterGroup[] = ['ALL', 'OUTERWEAR', 'TOPS', 'BOTTOMS', 'HARDWARE'];

const LOOKBOOK_TILES = [
  {
    src: '/assets/campaign/corridor-trio.jpg',
    title: 'SECTOR CORRIDOR // 01',
    subtitle: 'Three-male concrete tunnel editorial — boro hoodies & chain denim',
    span: 'lg:col-span-8 aspect-[16/10]',
  },
  {
    src: '/assets/campaign/lookbook-crouched-1.jpg',
    title: 'CHROME_99 // WET CONCRETE',
    subtitle: 'Crouched technical shell & harness cargo rig',
    span: 'lg:col-span-4 aspect-[4/3] lg:aspect-auto',
  },
  {
    src: '/assets/campaign/lookbook-duo-front.jpg',
    title: 'ABYSSAL DUO // X-SUTURE',
    subtitle: 'Co-ed crimson boro-stitch hoodies & safety-pin hoods',
    span: 'lg:col-span-6 aspect-[16/10]',
  },
  {
    src: '/assets/textures/boro-embroidery.jpg',
    title: 'CRIMSON X-SUTURE MACRO',
    subtitle: 'Raised 3D threadwork pierced with surgical red sutures',
    span: 'lg:col-span-3 aspect-square',
  },
  {
    src: '/assets/textures/ykk-zipper-macro.jpg',
    title: 'YKK INDUSTRIAL HARDWARE',
    subtitle: 'Heavyweight gunmetal teeth & custom N alloy puller',
    span: 'lg:col-span-3 aspect-square',
  },
];

export const Home: React.FC = () => {
  const { products, isSlotBooked, createBooking } = useStore();
  const [filterGroup, setFilterGroup] = useState<CatalogueFilterGroup>('ALL');
  const { scrollY } = useScroll();
  const scrollVel = useVelocity(scrollY);
  const motionBlur = useTransform(
    scrollVel,
    [-1600, -350, 0, 350, 1600],
    ['blur(3px)', 'blur(0px)', 'blur(0px)', 'blur(0px)', 'blur(3px)']
  );
  const motionSkew = useTransform(scrollVel, [-1600, 0, 1600], [-2.5, 0, 2.5]);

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
    <div className="bg-[#080808] text-[#F3F1EC]">
      {/* SECTION 01: LANDING HERO (MONS ARCHITECTURE + MALE UNMASK) */}
      <HeroUnmaskSection onScrollToRing={scrollToRing} />

      {/* SECTION 02: VOLUMETRIC 3D GARMENT RING & BÉZIER BAG FLIGHT */}
      <HeroRingSection />

      {/* SECTION 03: INTERACTIVE DIAGONAL GARMENT-RAIL ARCHIVE (HINA ARCHITECTURE) */}
      <DiagonalRailSection />

      {/* SECTION 04: 16-SECOND DUAL-CLIP CAMPAIGN FILM THEATRE */}
      <VideoSection />

      {/* SECTION 06: ASYMMETRIC EDITORIAL LOOKBOOK & 12-PIECE DROP_001 CATALOGUE */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <motion.div
          style={{ filter: motionBlur, skewY: motionSkew }}
          className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 will-change-transform"
        >
          <div>
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#D6C9A7]">
              05 // JINKI LOOKBOOK &amp; MACRO
            </span>
            <GlitchDisplayText
              text="EDITORIAL ARCHIVE"
              as="h2"
              delayIndex={0}
              className="mt-2 font-syne text-3xl sm:text-4xl uppercase tracking-tight"
            />
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#C0C0C5] hover:text-[#E63242]"
          >
            EXPLORE DROP_001 CAPSULES <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {LOOKBOOK_TILES.map((tile, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className={`group relative overflow-hidden border border-[#212129] bg-[#111114] ${tile.span}`}
            >
              <img
                src={tile.src}
                alt={tile.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute top-3 right-3 border border-white/15 bg-black/70 p-2 text-[#C0C0C5] opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="h-3.5 w-3.5 text-[#E63242]" />
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#E63242]">
                  {tile.title}
                </p>
                <p className="mt-1 font-serif-editorial text-base sm:text-lg text-[#F3F1EC]">
                  {tile.subtitle}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Complete 12-Piece DROP_001 Catalog Grid */}
        <motion.div
          style={{ filter: motionBlur, skewY: motionSkew }}
          className="mt-20 mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1d1d24] pb-6 will-change-transform"
        >
          <div>
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#E63242]">
              DROP_001 // COMPLETE 12-PIECE CATALOGUE
            </span>
            <GlitchDisplayText
              text="DROP_001 ARCHIVE"
              as="h2"
              delayIndex={1}
              className="mt-2 font-syne text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER_GROUPS.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setFilterGroup(grp)}
                className={`border px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] transition-colors cursor-pointer ${
                  filterGroup === grp
                    ? 'border-[#E63242] bg-[#E63242] text-[#F3F1EC] font-bold'
                    : 'border-[#25252e] bg-[#111114] text-[#C0C0C5] hover:border-[#C0C0C5]'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredCatalogue.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* SECTION 07: PRIVATE STYLING & DROP PREVIEW BOOKING TERMINAL */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border border-[#212129] bg-[#111114] p-6 sm:p-10">
          <div className="lg:col-span-5 space-y-4">
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#E63242]">
              07 // MUMBAI ATELIER &amp; VIRTUAL
            </span>
            <GlitchDisplayText
              text="PRIVATE SESSIONS"
              as="h2"
              delayIndex={2}
              className="mt-2 font-syne text-3xl sm:text-4xl uppercase tracking-tight block"
            />
            <p className="font-serif-editorial text-lg text-[#D6C9A7]">
              Personal Styling · Private Archive Preview · DROP_002 Early Access
            </p>
            <p className="font-sans-body text-sm leading-relaxed text-[#C0C0C5]">
              Book a private fitting, collection preview, or virtual consultation. Mock bookings
              sync live to the Admin Dashboard and prevent double-booked slots.
            </p>
            <div className="pt-2">
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#D6C9A7] hover:text-[#E63242]"
              >
                <Calendar className="h-4 w-4 text-[#E63242]" />
                OPEN FULL 14-DAY CALENDAR →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            {bookingDone ? (
              <div className="border border-[#D6C9A7]/50 bg-[#080808] p-6 space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs text-[#D6C9A7]">
                  <CheckCircle2 className="h-4 w-4 text-[#E63242]" />
                  SESSION RESERVED — REF {bookingDone.reference}
                </div>
                <p className="text-sm text-[#C0C0C5]">
                  {bookingDone.sessionType} locked for {bookingDone.date} at {bookingDone.timeSlot} IST.
                </p>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingDone(null)}
                    className="bg-[#E63242] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.18em] cursor-pointer"
                  >
                    NEW BOOKING
                  </button>
                  <Link
                    to="/admin"
                    className="border border-[#2b2b34] px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-[#D6C9A7]"
                  >
                    VIEW IN ADMIN →
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuickBooking} className="space-y-3">
                {bookingErr && (
                  <p className="font-mono text-xs text-[#E63242]">{bookingErr}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value as SessionType)}
                    aria-label="Studio session type"
                    className="border border-[#2a2a33] bg-[#080808] px-3 py-2.5 font-mono text-xs text-[#F3F1EC]"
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
                    className="border border-[#2a2a33] bg-[#080808] px-3 py-2.5 font-mono text-xs text-[#F3F1EC]"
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
                    className="border border-[#2a2a33] bg-[#080808] px-3 py-2.5 text-xs text-[#F3F1EC]"
                  />
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="Email Address *"
                    className="border border-[#2a2a33] bg-[#080808] px-3 py-2.5 text-xs text-[#F3F1EC]"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Phone (+91 ...)"
                    className="flex-1 border border-[#2a2a33] bg-[#080808] px-3 py-2.5 text-xs text-[#F3F1EC]"
                  />
                  <button
                    type="submit"
                    className="bg-[#E63242] px-6 py-3 font-mono text-xs font-bold tracking-[0.2em] text-[#F3F1EC] hover:bg-[#c82332] cursor-pointer"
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
