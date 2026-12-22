import { jsonLdString } from '@/lib/seo';

/** A schema.org block. jsonLdString escapes "<", so API text cannot close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />
  );
}
