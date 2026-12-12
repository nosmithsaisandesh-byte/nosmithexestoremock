export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${stamp}${rand}`;
}

export const PROMO_CODES: Record<string, { label: string; percent: number }> = {
  DROP001: { label: 'DROP_001 LAUNCH (10% OFF)', percent: 10 },
  NOMADE15: { label: 'STUDIO INSIDER (15% OFF)', percent: 15 },
  NEX20: { label: 'ARCHIVE ACCESS (20% OFF)', percent: 20 },
};
