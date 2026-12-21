import { ProductCard } from '@/components/product/product-card';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import type { ProductCardDto } from '@/lib/api/types';

import { RailScroller } from './rail-scroller';

/**
 * A horizontal row of product cards: about 2.2 cards on a phone (the peek says "swipe"),
 * 3 on a tablet, 4 on a desktop. Renders nothing when the list is empty.
 */
export function ProductRail({
  id,
  title,
  kicker,
  href,
  products,
}: {
  id: string;
  title: string;
  kicker?: string;
  href: string;
  products: ProductCardDto[];
}) {
  if (products.length === 0) return null;
  return (
    <Container as="section" aria-labelledby={id} className="py-8 md:py-12">
      <SectionHeading id={id} title={title} kicker={kicker} href={href} />
      <RailScroller label={title}>
        {products.map((p) => (
          <li
            key={p.id}
            className="w-[44%] shrink-0 snap-start sm:w-[31%] lg:w-[calc((100%-3rem)/4)]"
          >
            <ProductCard product={p} />
          </li>
        ))}
      </RailScroller>
    </Container>
  );
}
