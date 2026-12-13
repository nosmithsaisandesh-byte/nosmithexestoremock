import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { SessionType, StudioBooking } from '../types';
import { useStore } from '../context/StoreContext';

interface BookingFormProps {
  sessionType: SessionType;
  selectedDate: string;
  selectedSlot: string;
  onSuccess: (booking: StudioBooking) => void;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  sessionType,
  selectedDate,
  selectedSlot,
  onSuccess,
}) => {
  const { createBooking, isSlotBooked } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const slotTaken = !selectedSlot || isSlotBooked(selectedDate, selectedSlot);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (slotTaken) {
      setError('Please select an available time slot first.');
      return;
    }
    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setError('Please fill in your name, email, and phone number.');
      return;
    }

    const res = createBooking({
      sessionType,
      date: selectedDate,
      timeSlot: selectedSlot,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      notes: notes.trim() || undefined,
    });

    if (!res.ok || !res.booking) {
      setError(res.error ?? 'Could not complete booking.');
      return;
    }

    onSuccess(res.booking);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-mono text-xs tracking-[0.22em] text-[#B8B8B8] uppercase">
        4. CLIENT DETAILS & STYLING NOTES
      </h3>

      {error && (
        <div className="border border-[#8D2338] bg-[#8D2338]/10 p-3 font-mono text-xs text-[#8D2338]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
            FULL NAME *
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="E.g. Ananya Rao"
            className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
            EMAIL ADDRESS *
          </label>
          <input
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="you@domain.demo"
            className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
            PHONE NUMBER *
          </label>
          <input
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block font-mono text-[10px] tracking-[0.2em] text-[#77777D] mb-1.5">
            STYLING / SIZING NOTES (OPTIONAL)
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred sizes, specific DROP_001 pieces to pull, editorial look references..."
            className="w-full border border-[#2a2a33] bg-[#080808] px-4 py-3 text-sm text-[#F2F0ED] focus:border-[#8D2338] focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={slotTaken}
        className={`flex w-full items-center justify-center gap-2 py-4 font-mono text-xs font-bold tracking-[0.24em] transition-colors ${
          slotTaken
            ? 'bg-[#222229] text-[#77777D] cursor-not-allowed'
            : 'bg-[#8D2338] text-[#F2F0ED] hover:bg-[#390D19] cursor-pointer'
        }`}
      >
        <CheckCircle2 className="h-4 w-4" />
        {slotTaken ? 'SELECT AN OPEN SLOT TO CONFIRM' : 'CONFIRM SIMULATED BOOKING'}
      </button>
    </form>
  );
};
