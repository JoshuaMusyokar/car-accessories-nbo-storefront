import { cn } from '@/lib/cn';
import type { StoredImage } from '@/lib/api/types';

export const PLACEHOLDER_IMAGE = '/brand/product-placeholder.svg';

/** srcset from the three widths the API already produces. */
export function srcSetOf(image: StoredImage): string {
  return `${image.thumbUrl} 400w, ${image.mediumUrl} 800w, ${image.url} 1600w`;
}

/**
 * An API image with a native srcset. The backend already resizes every upload to 400/800/1600 px WebP,
 * so these skip the Next.js optimizer (no second resize, no extra server CPU, cacheable by the CDN).
 * Missing images show the branded placeholder.
 */
export function ApiImage({
  image,
  alt,
  sizes,
  priority = false,
  className,
}: {
  image: StoredImage | null;
  alt: string;
  /** Rendered width hint, e.g. "(min-width: 1024px) 300px, 50vw". */
  sizes: string;
  /** Above-the-fold (LCP) images load eagerly with high priority. */
  priority?: boolean;
  className?: string;
}) {
  const src = image ? image.mediumUrl : PLACEHOLDER_IMAGE;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized by the API (see above); the placeholder is a static SVG
    <img
      src={src}
      srcSet={image ? srcSetOf(image) : undefined}
      sizes={image ? sizes : undefined}
      alt={alt}
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      className={cn('size-full', !image && 'object-contain', className)}
    />
  );
}
