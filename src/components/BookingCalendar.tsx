import React from 'react';
import { CalendarDays, Clock, Lock } from 'lucide-react';
import { STUDIO_TIME_SLOTS } from '../data/mockBookings';
import { useStore } from '../context/StoreContext';

interface BookingCalendarProps {
  selectedDate: string;
  selectedSlot: string;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: string) => void;
}

function getNext14Days(): Array<{ iso: string; dayName: string; dayNum: string; month: string }> {
  const days: Array<{ iso: string; dayName: string; dayNum: string; month: string }> = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({
      iso: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase(),
      dayNum: String(d.getDate()).padStart(2, '0'),
      month: d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
    });
  }
  return days;
}

export const BookingCalendar: React.FC<BookingCalendarProps> = ({
  selectedDate,
  selectedSlot,
  onSelectDate,
  onSelectSlot,
}) => {
  const { isSlotBooked } = useStore();
  const days = getNext14Days();

  return (
    <div className="space-y-6">
      {/* Date Strip */}
      <div>
        <div className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#B8B8B8]">
          <CalendarDays className="h-4 w-4 text-[#8D2338]" />
          <span>2. SELECT AVAILABLE DATE</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {days.map((d) => {
            const active = selectedDate === d.iso;
            const availableSlotsCount = STUDIO_TIME_SLOTS.filter(
              (slot) => !isSlotBooked(d.iso, slot)
            ).length;

            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => onSelectDate(d.iso)}
                className={`flex flex-col items-center border p-2.5 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED]'
                    : 'border-[#25252d] bg-[#080808] text-[#B8B8B8] hover:border-[#B8B8B8]'
                }`}
              >
                <span className="font-mono text-[9px] tracking-[0.18em] opacity-80">
                  {d.dayName}
                </span>
                <span className="my-0.5 font-display text-lg leading-none">{d.dayNum}</span>
                <span className="font-mono text-[9px] opacity-80">{d.month}</span>
                <span
                  className={`mt-1 font-mono text-[8px] ${
                    active ? 'text-white' : availableSlotsCount > 0 ? 'text-[#D5C9BA]' : 'text-[#77777D]'
                  }`}
                >
                  {availableSlotsCount} OPEN
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Slots */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#B8B8B8]">
            <Clock className="h-4 w-4 text-[#8D2338]" />
            <span>3. SELECT TIME SLOT ({selectedDate})</span>
          </div>
          <span className="font-mono text-[10px] text-[#77777D]">IST (MUMBAI STUDIO)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {STUDIO_TIME_SLOTS.map((slot) => {
            const booked = isSlotBooked(selectedDate, slot);
            const active = selectedSlot === slot && !booked;
            return (
              <button
                key={slot}
                type="button"
                disabled={booked}
                onClick={() => onSelectSlot(slot)}
                className={`flex items-center justify-between border px-3.5 py-3 font-mono text-xs transition-colors ${
                  booked
                    ? 'border-[#1d1d24] bg-[#0a0a0d] text-[#4c4c54] line-through cursor-not-allowed'
                    : active
                      ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED] font-bold cursor-pointer'
                      : 'border-[#282831] bg-[#080808] text-[#F2F0ED] hover:border-[#B8B8B8] cursor-pointer'
                }`}
              >
                <span>{slot}</span>
                {booked ? (
                  <Lock className="h-3.5 w-3.5 text-[#55555e]" />
                ) : (
                  <span className="text-[9px] tracking-[0.15em] opacity-80">
                    {active ? 'SELECTED' : 'OPEN'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
