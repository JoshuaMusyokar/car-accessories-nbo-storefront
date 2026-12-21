import { MessageCircle, SearchX } from 'lucide-react';

import { buttonClasses } from '@/components/ui/button';
import { whatsappHref } from '@/lib/format';

import type { Chip } from './active-chips';
import { NavLink } from './catalogue-nav';

/** No results: say what to loosen, offer everything, and the shop's WhatsApp to find it. */
export function EmptyState({
  chips,
  allHref,
  whatsappNumber,
  lookingFor,
}: {
  chips: Chip[];
  allHref: string;
  whatsappNumber: string | null;
  /** "floor mats for Toyota Axio 2016": used in the WhatsApp message. */
  lookingFor: string;
}) {
  return (
    <div className="rounded-card border border-line bg-surface px-5 py-10 text-center md:py-14">
      <SearchX aria-hidden className="mx-auto size-10 text-ink-3" />
      <h2 className="mt-3 text-xl">No products match</h2>
      {chips.length > 0 ? (
        <>
          <p className="mt-1 text-ink-2">Try removing a filter:</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {chips.map((c) => (
              <li key={c.href}>
                <NavLink
                  href={c.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm hover:border-ink-3"
                >
                  Remove “{c.label}”
                </NavLink>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-1 text-ink-2">Check the spelling or try a shorter search.</p>
      )}
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <NavLink
          href={allHref}
          scroll
          className={buttonClasses({ variant: 'secondary', size: 'lg' })}
        >
          Show all products
        </NavLink>
        {whatsappNumber && (
          <a
            href={whatsappHref(
              whatsappNumber,
              `Hi, I’m looking for ${lookingFor}. Can you help me find it?`,
            )}
            rel="noopener noreferrer"
            target="_blank"
            className={buttonClasses({ variant: 'whatsapp', size: 'lg' })}
          >
            <MessageCircle aria-hidden className="size-5" />
            Ask us to find it
          </a>
        )}
      </div>
    </div>
  );
}
