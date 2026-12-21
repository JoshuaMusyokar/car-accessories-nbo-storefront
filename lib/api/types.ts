/**
 * DTO types mirroring car-accessories-nbo-backend mappers exactly.
 * Never add a field here that the backend does not send: when they disagree, the backend wins.
 */

// ─── Envelope ────────────────────────────────────────────────────────────────

/** utils/pagination.ts */
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** utils/api-error.ts, plus the two client-side codes this app adds. */
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR'
  | 'BAD_RESPONSE';

export interface ErrorDetail {
  path: string;
  message: string;
}

// ─── Images ──────────────────────────────────────────────────────────────────

/** lib/storage.ts: absolute URLs at three widths. */
export interface StoredImage {
  /** 1600 px wide (or the original width, if smaller). */
  url: string;
  /** 800 px */
  mediumUrl: string;
  /** 400 px */
  thumbUrl: string;
}

/** products.mapper.ts */
export interface ImageDto extends StoredImage {
  alt: string | null;
}

// ─── Settings ────────────────────────────────────────────────────────────────

export type SocialNetwork = 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x';

/** settings.mapper.ts — GET /settings/public */
export interface PublicSettingsDto {
  storeName: string;
  tagline: string | null;
  logo: StoredImage | null;
  phone: string | null;
  altPhone: string | null;
  whatsappNumber: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  mapUrl: string | null;
  openingHours: { days: string; hours: string }[];
  socialLinks: Partial<Record<SocialNetwork, string | null>>;
  currency: string;
  paymentInstructions: string | null;
  allowGuestCheckout: boolean;
  pickupEnabled: boolean;
  pickupAddress: string | null;
  freeDeliveryThreshold: number | null;
  highlights: string[];
  metaTitle: string | null;
  metaDescription: string | null;
}

// ─── Categories ──────────────────────────────────────────────────────────────

/** categories.mapper.ts — GET /categories */
export interface PublicCategoryNode {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: StoredImage | null;
  isFeatured: boolean;
  /** Active products in this category and its subcategories. */
  productCount: number;
  children: PublicCategoryNode[];
}

export interface CategoryCrumb {
  id: string;
  name: string;
  slug: string;
}

/** GET /categories/:slug */
export interface PublicCategoryDetail extends Omit<PublicCategoryNode, 'children'> {
  metaTitle: string | null;
  metaDescription: string | null;
  /** Root first, this category last. */
  breadcrumb: CategoryCrumb[];
  children: Omit<PublicCategoryNode, 'children'>[];
}

// ─── Products ────────────────────────────────────────────────────────────────

/** utils/pricing.ts */
export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

/** utils/pricing.ts: every price shown comes from here; the client never recomputes. */
export interface PricingDto {
  /** What the customer pays now (KES). */
  price: number;
  /** The regular price, shown struck through; null when not on sale. */
  originalPrice: number | null;
  onSale: boolean;
  /** Whole percent off, for the "-29%" badge; null when not on sale. */
  discountPercent: number | null;
  /** When a time-limited sale ends; null when it has no end or is not on sale. */
  saleEndsAt: string | null;
}

/** products.mapper.ts */
export interface ProductCardDto extends PricingDto {
  id: string;
  name: string;
  slug: string;
  brand: { name: string; slug: string } | null;
  image: ImageDto | null;
  stockStatus: StockStatus;
  ratingAverage: number;
  ratingCount: number;
  badge: string | null;
  isUniversal: boolean;
}

// ─── Brands and vehicles ─────────────────────────────────────────────────────

/** brands.mapper.ts — GET /brands */
export interface PublicBrandDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: StoredImage | null;
  isFeatured: boolean;
  /** Active products of this brand. */
  productCount: number;
}

/** vehicles.mapper.ts — GET /vehicles/makes */
export interface PublicMakeDto {
  id: string;
  name: string;
  slug: string;
  logo: StoredImage | null;
  isFeatured: boolean;
  modelCount: number;
}

/** GET /vehicles/makes/:slug/models */
export interface PublicModelDto {
  id: string;
  name: string;
  slug: string;
}

// ─── Home ────────────────────────────────────────────────────────────────────

/** banners.mapper.ts */
export interface PublicBannerDto {
  id: string;
  title: string;
  subtitle: string | null;
  kicker: string | null;
  ctaLabel: string | null;
  ctaLink: string | null;
  /** Wide image at 1600/800/400 px for srcset. */
  image: StoredImage | null;
  /** Portrait image for phones; falls back to `image` when not uploaded. */
  mobileImage: StoredImage | null;
}

/** home.service.ts — GET /home. Rails hold in-stock products only; empty rails are empty lists. */
export interface HomeDto {
  hero: PublicBannerDto[];
  promos: PublicBannerDto[];
  featuredCategories: Omit<PublicCategoryNode, 'children'>[];
  featuredProducts: ProductCardDto[];
  bestSellers: ProductCardDto[];
  newArrivals: ProductCardDto[];
  onSale: ProductCardDto[];
  featuredBrands: PublicBrandDto[];
  /** Trust-bar items from settings. */
  highlights: string[];
}

/** products.service.ts — GET /products/suggest?q= (up to 8 products and 4 categories) */
export interface SuggestDto {
  products: Pick<ProductCardDto, 'id' | 'name' | 'slug' | 'image' | 'price' | 'onSale'>[];
  categories: { name: string; slug: string }[];
}
