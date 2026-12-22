/**
 * Display formatting only. Amounts arrive from the API already computed; nothing here does pricing.
 */

const TIME_ZONE = 'Africa/Nairobi';

const wholeKsh = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 });
const centsKsh = new Intl.NumberFormat('en-KE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** `KSh 4,999`, or `KSh 4,999.50` when there are cents. */
export function formatKsh(amount: number): string {
  const hasCents = Math.round(amount * 100) % 100 !== 0;
  const n = (hasCents ? centsKsh : wholeKsh).format(Math.abs(amount));
  return `${amount < 0 ? '-' : ''}KSh ${n}`;
}

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const dateTimeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** `16 Oct 2026` in Nairobi time. */
export function formatDate(iso: string | Date): string {
  return dateFmt.format(typeof iso === 'string' ? new Date(iso) : iso);
}

/** `16 Oct 2026, 14:30` in Nairobi time. */
export function formatDateTime(iso: string | Date): string {
  return dateTimeFmt.format(typeof iso === 'string' ? new Date(iso) : iso);
}

/** `254712345678` → `+254 712 345 678`; anything else is returned unchanged. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const m = /^254(\d{3})(\d{3})(\d{3})$/.exec(digits);
  return m ? `+254 ${m[1]} ${m[2]} ${m[3]}` : phone;
}

/** `tel:` link target for a stored phone number. */
export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${/^254\d{9}$/.test(digits) ? `+${digits}` : digits}`;
}

/** wa.me link; the number must be in international digits (the API stores it that way). */
export function whatsappHref(number: string, message?: string): string {
  const digits = number.replace(/\D/g, '');
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

/** "1 item" / "3 items". */
export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** "Lois Plaza, Nairobi"; the stored address often ends with the city already, so no "Nairobi, Nairobi". */
export function storeAddress(s: { address: string | null; city: string | null }): string {
  if (s.address && s.city && s.address.toLowerCase().includes(s.city.toLowerCase()))
    return s.address;
  return [s.address, s.city].filter(Boolean).join(', ');
}
