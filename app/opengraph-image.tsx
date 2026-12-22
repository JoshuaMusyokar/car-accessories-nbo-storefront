import { ImageResponse } from 'next/og';

import { getSettings } from '@/lib/api/settings';

// The default share image (WhatsApp, Facebook, X) for pages without their own picture.
// Products use their main photo instead. Rebuilt when settings change (10 min cache).
export const alt = 'Car accessories in Nairobi';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 600;

export default async function OpengraphImage() {
  const s = await getSettings();
  const words = s.storeName.split(' ');
  const last = words.length > 1 ? words.pop() : '';
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: '#0e0f11',
        color: '#ffffff',
      }}
    >
      <svg width="120" height="120" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="14" fill="#1a1c20" />
        <path
          d="M14 40h36l-4-12a4 4 0 0 0-3.8-2.8H21.8A4 4 0 0 0 18 28z"
          fill="none"
          stroke="#f26b1d"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="42" r="4" fill="#f26b1d" />
        <circle cx="42" cy="42" r="4" fill="#f26b1d" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>
          {words.join(' ').toUpperCase()}
          {last && <span style={{ color: '#f26b1d', marginLeft: 24 }}>{last.toUpperCase()}</span>}
        </div>
        {s.tagline && (
          <div style={{ fontSize: 40, color: '#c9ccd1', marginTop: 16 }}>{s.tagline}</div>
        )}
        <div style={{ width: 160, height: 8, background: '#f26b1d', marginTop: 40 }} />
      </div>
    </div>,
    size,
  );
}
