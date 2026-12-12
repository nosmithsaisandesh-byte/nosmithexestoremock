import type { StudioBooking } from '../types';

function offsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().split('T')[0];
}

export const STUDIO_TIME_SLOTS = [
  '11:00',
  '12:30',
  '14:00',
  '15:30',
  '17:00',
  '18:30',
  '20:00',
];

export const INITIAL_MOCK_BOOKINGS: StudioBooking[] = [
  {
    id: 'bk-001',
    reference: 'NEX-STU-9041',
    sessionType: 'Personal Styling Session',
    date: offsetDate(1),
    timeSlot: '14:00',
    customerName: 'Zoya Merchant',
    customerEmail: 'zoya.m@example.demo',
    customerPhone: '+91 98204 11220',
    notes: 'Interested in DROP_001 oversized denim sizing (L/XL) & archival hoodies.',
    status: 'Confirmed',
    createdAt: '2026-12-10T11:30:00.000Z',
    isDemo: true,
  },
  {
    id: 'bk-002',
    reference: 'NEX-STU-9042',
    sessionType: 'Private Collection Preview',
    date: offsetDate(1),
    timeSlot: '17:00',
    customerName: 'Devansh Verma',
    customerEmail: 'devansh.v@example.demo',
    customerPhone: '+91 98991 65400',
    notes: 'Editorial pull inquiry for independent magazine shoot.',
    status: 'Confirmed',
    createdAt: '2026-12-11T08:15:00.000Z',
    isDemo: true,
  },
  {
    id: 'bk-003',
    reference: 'NEX-STU-9043',
    sessionType: 'Virtual Styling Consultation',
    date: offsetDate(2),
    timeSlot: '15:30',
    customerName: 'Niharika Rao',
    customerEmail: 'niharika@example.demo',
    customerPhone: '+91 97400 22910',
    notes: 'Looking for full layered look under ₹15,000.',
    status: 'Pending',
    createdAt: '2026-12-11T15:00:00.000Z',
    isDemo: true,
  },
];
