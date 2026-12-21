import { BadgeCheck, Headset, RotateCcw, ShieldCheck, Truck, type LucideIcon } from 'lucide-react';

import { Container } from '@/components/ui/container';

const ICONS: [RegExp, LucideIcon][] = [
  [/deliver|ship|dispatch/i, Truck],
  [/return|refund|exchange/i, RotateCcw],
  [/support|help|call|whatsapp/i, Headset],
  [/genuine|original|quality|warrant|authentic/i, ShieldCheck],
];

/** Picks an icon from the wording; the text itself comes from settings. */
function iconFor(text: string): LucideIcon {
  return ICONS.find(([re]) => re.test(text))?.[1] ?? BadgeCheck;
}

/** Trust bar: 2×2 on phones, one row on larger screens. */
export function Highlights({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-label="Why shop with us" className="border-b border-line bg-surface">
      <Container
        as="ul"
        className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 md:flex md:justify-between md:py-5"
      >
        {items.slice(0, 4).map((text) => {
          const Icon = iconFor(text);
          return (
            <li key={text} className="flex items-center gap-2 text-sm font-medium text-ink">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft">
                <Icon aria-hidden className="size-[18px] text-ink" />
              </span>
              {text}
            </li>
          );
        })}
      </Container>
    </section>
  );
}
