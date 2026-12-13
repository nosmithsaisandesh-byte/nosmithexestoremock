import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, MapPin, Sparkles, Video } from 'lucide-react';
import { BookingCalendar } from '../components/BookingCalendar';
import { BookingForm } from '../components/BookingForm';
import { GlitchDisplayText } from '../components/GlitchDisplayText';
import { STUDIO_TIME_SLOTS } from '../data/mockBookings';
import { useStore } from '../context/StoreContext';
import type { SessionType, StudioBooking } from '../types';

const SESSIONS: Array<{
  type: SessionType;
  duration: string;
  mode: string;
  desc: string;
}> = [
  {
    type: 'Personal Styling Session',
    duration: '60 MIN',
    mode: 'MUMBAI STUDIO',
    desc: 'One-on-one fitting with a NOSMITH.EXE stylist across oversized fleece, wide denim, and layering hardware.',
  },
  {
    type: 'Private Collection Preview',
    duration: '45 MIN',
    mode: 'MUMBAI STUDIO',
    desc: 'Closed-door studio walkthrough of DROP_001 garments and unreleased archival prototypes.',
  },
  {
    type: 'Virtual Styling Consultation',
    duration: '30 MIN',
    mode: 'VIDEO CALL',
    desc: 'Remote measurement guidance, fit breakdown, and curated look building over encrypted video.',
  },
  {
    type: 'New Drop Preview Appointment',
    duration: '45 MIN',
    mode: 'EARLY ACCESS',
    desc: 'Priority reservation to inspect upcoming capsule fabrics, custom zippers, and limited color runs.',
  },
];

export const Booking: React.FC = () => {
  const { isSlotBooked } = useStore();
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);

  const [sessionType, setSessionType] = useState<SessionType>('Personal Styling Session');
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [selectedSlot, setSelectedSlot] = useState<string>(() => {
    return STUDIO_TIME_SLOTS.find((s) => !isSlotBooked(todayIso, s)) ?? '';
  });
  const [confirmed, setConfirmed] = useState<StudioBooking | null>(null);

  const handleDateChange = (iso: string) => {
    setSelectedDate(iso);
    const firstOpen = STUDIO_TIME_SLOTS.find((s) => !isSlotBooked(iso, s)) ?? '';
    setSelectedSlot(firstOpen);
  };

  return (
    <div className="min-h-screen bg-[#080808] pt-28 pb-20 text-[#F2F0ED]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#1d1d24] pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.28em] text-[#8D2338]">
                PRIVATE APPOINTMENTS // LOWER PAREL & VIRTUAL
              </p>
              <GlitchDisplayText
                text="NOSMITH.EXE STUDIO SESSIONS"
                as="h1"
                delayIndex={0}
                className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight"
              />
            </div>
            <div className="flex items-center gap-2 border border-[#D5C9BA]/40 bg-[#0c0c10] px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-[#D5C9BA]">
              <AlertCircle className="h-3.5 w-3.5 text-[#8D2338]" />
              SIMULATED BOOKING SYSTEM (DEMO)
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-sm text-[#B8B8B8]">
            Reserve a studio fitting or virtual consultation. Double-booking prevention is active
            in the local mock database, and all reservations appear immediately in the Admin
            Dashboard.
          </p>
        </div>

        {confirmed ? (
          <div className="mt-10 mx-auto max-w-2xl border border-[#D5C9BA]/50 bg-[#0c0c10] p-8 space-y-6">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="h-9 w-9 text-[#8D2338] shrink-0" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.26em] text-[#D5C9BA]">
                  APPOINTMENT LOCKED (SIMULATION)
                </p>
                <h2 className="mt-1 font-display text-3xl uppercase">SESSION CONFIRMED</h2>
                <p className="mt-1 font-mono text-xs text-[#B8B8B8]">
                  BOOKING REF: <span className="text-[#F2F0ED] font-bold">{confirmed.reference}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-white/[0.08] py-5 font-mono text-xs">
              <div>
                <span className="text-[#77777D]">SESSION:</span>
                <p className="mt-1 text-[#F2F0ED] font-bold">{confirmed.sessionType}</p>
              </div>
              <div>
                <span className="text-[#77777D]">DATE & TIME:</span>
                <p className="mt-1 text-[#8D2338] font-bold">
                  {confirmed.date} @ {confirmed.timeSlot} IST
                </p>
              </div>
              <div>
                <span className="text-[#77777D]">CLIENT:</span>
                <p className="mt-1 text-[#F2F0ED]">{confirmed.customerName}</p>
              </div>
              <div>
                <span className="text-[#77777D]">CONTACT:</span>
                <p className="mt-1 text-[#B8B8B8]">{confirmed.customerEmail}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  const nextOpen = STUDIO_TIME_SLOTS.find((s) => !isSlotBooked(selectedDate, s)) ?? '';
                  setSelectedSlot(nextOpen);
                }}
                className="bg-[#8D2338] px-6 py-3 font-mono text-xs font-bold tracking-[0.2em] text-[#F2F0ED] cursor-pointer"
              >
                BOOK ANOTHER SESSION
              </button>
              <Link
                to="/admin"
                className="border border-[#2e2e38] bg-[#080808] px-6 py-3 font-mono text-xs tracking-[0.2em] text-[#D5C9BA] hover:border-[#8D2338]"
              >
                VIEW IN ADMIN [DEMO] →
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Session Picker + Calendar + Form */}
            <div className="lg:col-span-8 space-y-8 border border-[#1f1f27] bg-[#0c0c10] p-6 sm:p-8">
              {/* Step 1: Choose Session */}
              <div>
                <div className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#B8B8B8]">
                  <Sparkles className="h-4 w-4 text-[#8D2338]" />
                  <span>1. CHOOSE STUDIO EXPERIENCE</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SESSIONS.map((s) => {
                    const active = sessionType === s.type;
                    return (
                      <button
                        key={s.type}
                        type="button"
                        onClick={() => setSessionType(s.type)}
                        className={`border p-4 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#8D2338] bg-[#1a1a21]'
                            : 'border-[#25252e] bg-[#080808] hover:border-[#B8B8B8]'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em]">
                          <span className={active ? 'text-[#8D2338]' : 'text-[#D5C9BA]'}>
                            {s.mode}
                          </span>
                          <span className="text-[#77777D]">{s.duration}</span>
                        </div>
                        <h3 className="mt-1.5 font-heading text-sm font-bold uppercase">
                          {s.type}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#77777D]">{s.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2 & 3: Calendar + Time Slots */}
              <BookingCalendar
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
                onSelectDate={handleDateChange}
                onSelectSlot={setSelectedSlot}
              />

              {/* Step 4 & 5: Customer Info & Submit */}
              <BookingForm
                sessionType={sessionType}
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
                onSuccess={(bk) => setConfirmed(bk)}
              />
            </div>

            {/* Right: Studio Telemetry Sidebar */}
            <div className="lg:col-span-4 space-y-5">
              <div className="border border-[#1f1f27] bg-[#0c0c10] p-6 space-y-4">
                <p className="font-mono text-[10px] tracking-[0.24em] text-[#8D2338]">
                  SESSION SUMMARY
                </p>
                <div className="space-y-3 border-t border-white/[0.08] pt-4 font-mono text-xs">
                  <div>
                    <span className="text-[#77777D]">TYPE</span>
                    <p className="mt-0.5 text-[#F2F0ED] font-bold">{sessionType}</p>
                  </div>
                  <div>
                    <span className="text-[#77777D]">DATE</span>
                    <p className="mt-0.5 text-[#F2F0ED]">{selectedDate}</p>
                  </div>
                  <div>
                    <span className="text-[#77777D]">TIME</span>
                    <p className="mt-0.5 text-[#D5C9BA]">
                      {selectedSlot ? `${selectedSlot} IST` : 'NO OPEN SLOTS ON DATE'}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#77777D]">FEE</span>
                    <p className="mt-0.5 text-[#F2F0ED]">COMPLIMENTARY (DEMO)</p>
                  </div>
                </div>
              </div>

              <div className="border border-[#1f1f27] bg-[#0c0c10] p-6 space-y-3 text-xs text-[#B8B8B8]">
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D5C9BA]">
                  <MapPin className="h-4 w-4 text-[#8D2338]" />
                  <span>MUMBAI ATELIER</span>
                </div>
                <p>Unit 14B, Mathuradas Mill Compound, Lower Parel, Mumbai 400013.</p>
                <div className="flex items-center gap-2 pt-2 font-mono text-[10px] tracking-[0.2em] text-[#B8B8B8]">
                  <Video className="h-4 w-4 text-[#8D2338]" />
                  <span>ENCRYPTED VIRTUAL FITTINGS AVAILABLE</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
