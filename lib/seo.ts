/**
 * Structured data (schema.org JSON-LD) built only from API values. Rendered with <JsonLd>, which
 * escapes "<" so stored text can never close the script tag.
 */
import type { PublicSettingsDto } from './api/types';

const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

/** "Mon", "monday", "Tue", "Tues", "Thur." → index 0–6; -1 when not a day ("Weekdays" is not). */
function dayIndex(word: string): number {
  const w = word.trim().toLowerCase().replace(/\.$/, '');
  if (w.length < 2) return -1;
  return DAY_NAMES.findIndex((d) => d.toLowerCase().startsWith(w));
}

/** "Mon–Sat", "Mon - Fri", "Sat, Sun", "Sunday", "Mon–Fri & Sun" → day names; null when unclear. */
export function parseDays(text: string): string[] | null {
  const out = new Set<string>();
  for (const part of text.split(/,|&|\band\b/i)) {
    const p = part.trim();
    if (!p) continue;
    const range = p.split(/\s*(?:–|—|-|to)\s*/i);
    if (range.length === 1) {
      const i = dayIndex(range[0]!);
      if (i < 0) return null;
      out.add(DAY_NAMES[i]!);
    } else if (range.length === 2) {
      const a = dayIndex(range[0]!);
      const b = dayIndex(range[1]!);
      if (a < 0 || b < 0) return null;
      for (let i = a; ; i = (i + 1) % 7) {
        out.add(DAY_NAMES[i]!);
        if (i === b) break;
      }
    } else return null;
  }
  return out.size ? DAY_NAMES.filter((d) => out.has(d)) : null;
}

/** "8:30 am", "6pm", "18:30", "noon" → "HH:MM"; null when unclear. */
export function parseTime(text: string): string | null {
  const t = text.trim().toLowerCase().replace(/\./g, '');
  if (t === 'noon') return '12:00';
  if (t === 'midnight') return '00:00';
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/.exec(t);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? '0');
  if (min > 59) return null;
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    if (m[3] === 'pm' && h !== 12) h += 12;
    if (m[3] === 'am' && h === 12) h = 0;
  } else if (h > 23 || !m[2]) return null;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

/**
 * The shop's free-text hours ({ days: "Mon–Sat", hours: "8:30 am – 6:30 pm" }) as
 * OpeningHoursSpecification. Rows that cannot be read for certain, or say "Closed", are left out:
 * no data is better than wrong data.
 */
export function openingHoursSpec(rows: PublicSettingsDto['openingHours']) {
  const specs: {
    '@type': 'OpeningHoursSpecification';
    dayOfWeek: string[];
    opens: string;
    closes: string;
  }[] = [];
  for (const row of rows) {
    const days = parseDays(row.days);
    const times = row.hours.split(/\s*(?:–|—|-|to)\s*/i);
    if (!days || times.length !== 2) continue;
    const opens = parseTime(times[0]!);
    const closes = parseTime(times[1]!);
    if (!opens || !closes) continue;
    specs.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes });
  }
  return specs;
}

const sameAs = (s: PublicSettingsDto) =>
  Object.values(s.socialLinks).filter(
    (u): u is string => typeof u === 'string' && /^https:\/\//.test(u),
  );

/** The shop as an AutoPartsStore (a LocalBusiness): name, contacts, address and hours. */
export function storeJsonLd(s: PublicSettingsDto, siteUrl: string) {
  const hours = openingHoursSpec(s.openingHours);
  const links = sameAs(s);
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoPartsStore',
    '@id': `${siteUrl}/#store`,
    name: s.storeName,
    url: siteUrl,
    ...(s.tagline ? { slogan: s.tagline } : {}),
    // The uploaded logo, else the built-in one (public/brand/logo.png: black on white, as search results show it).
    ...(s.logo
      ? { logo: s.logo.url, image: s.logo.url }
      : { logo: `${siteUrl}/brand/logo.png`, image: `${siteUrl}/brand/logo.png` }),
    ...(s.phone ? { telephone: `+${s.phone.replace(/\D/g, '')}` } : {}),
    ...(s.email ? { email: s.email } : {}),
    ...(s.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: s.address,
            ...(s.city ? { addressLocality: s.city } : {}),
            addressCountry: 'KE',
          },
        }
      : {}),
    ...(s.mapUrl ? { hasMap: s.mapUrl } : {}),
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
    ...(links.length ? { sameAs: links } : {}),
    currenciesAccepted: s.currency,
    priceRange: s.currency,
  };
}

/** BreadcrumbList; the current page (no href) is listed without a link, as schema.org allows. */
export function breadcrumbJsonLd(items: { name: string; href?: string }[], siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      ...(item.href ? { item: `${siteUrl}${item.href}` } : {}),
    })),
  };
}

/** JSON for a <script> tag: "<" is escaped so content can never close the tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
