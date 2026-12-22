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

// ─── Product page ────────────────────────────────────────────────────────────

export interface Spec {
  label: string;
  value: string;
}

/** products.mapper.ts */
export interface FitmentDto {
  make: { name: string; slug: string };
  /** Null: every model of the make. */
  model: { name: string; slug: string } | null;
  yearFrom: number | null;
  yearTo: number | null;
  notes: string | null;
}

/** products.mapper.ts — GET /products/:slug */
export interface ProductDetailDto extends Omit<ProductCardDto, 'image'> {
  sku: string;
  shortDescription: string | null;
  description: string | null;
  images: ImageDto[];
  /** Root category first. */
  category: CategoryCrumb[];
  /** "Only 3 left": set when stock is low, otherwise null. */
  lowStockQuantity: number | null;
  specs: Spec[];
  fitments: FitmentDto[];
  weightGrams: number | null;
  metaTitle: string | null;
  metaDescription: string | null;
}

/** reviews.mapper.ts */
export interface PublicReviewDto {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  /** First name and initial ("Wanjiru K."). */
  authorName: string;
  isVerifiedPurchase: boolean;
  adminReply: string | null;
  createdAt: string;
}

/** reviews.service.ts */
export interface ReviewSummaryDto {
  average: number;
  count: number;
  /** Approved reviews per star, "5" to "1". */
  distribution: Record<'1' | '2' | '3' | '4' | '5', number>;
}

/** GET /products/:slug/reviews: `data` is this object, `meta` paginates `items`. */
export interface ProductReviewsDto {
  summary: ReviewSummaryDto;
  items: PublicReviewDto[];
}

export type ReviewSort = 'newest' | 'highest' | 'lowest';

/** delivery.zones.ts — GET /delivery/zones */
export interface ZoneDto {
  id: string;
  name: string;
  county: string;
  towns: string[];
  description: string | null;
  fee: number;
  freeDeliveryThreshold: number | null;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
}

// ─── Cart ────────────────────────────────────────────────────────────────────

/** cart.mapper.ts */
export type CartIssue = 'UNAVAILABLE' | 'OUT_OF_STOCK' | 'INSUFFICIENT_STOCK';

export interface CartItemDto {
  productId: string;
  slug: string;
  name: string;
  image: ImageDto | null;
  /** Price per unit now (sale price when on sale). */
  unitPrice: number;
  originalUnitPrice: number | null;
  onSale: boolean;
  quantity: number;
  /** unitPrice × quantity; 0 for lines that cannot be bought. */
  lineTotal: number;
  stockStatus: StockStatus;
  /** Most that can be ordered now (stock, capped at 99). 0 when unavailable. */
  maxQuantity: number;
  issue: CartIssue | null;
}

export interface CartCouponDto {
  code: string;
  description: string | null;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_DELIVERY';
  /** False when the coupon no longer applies (e.g. subtotal below its minimum); see message. */
  valid: boolean;
  message: string | null;
  discount: number;
}

/** GET /cart and every cart change. */
export interface CartDto {
  /** Guests: keep this and send it as `x-cart-token`. Signed-in customers get null. */
  cartToken: string | null;
  items: CartItemDto[];
  /** Units across lines, for the cart badge. */
  itemCount: number;
  subtotal: number;
  coupon: CartCouponDto | null;
  discountTotal: number;
  /** Subtotal minus discount. Delivery is added at checkout. */
  total: number;
  freeDelivery: boolean;
  freeDeliveryThreshold: number | null;
  /** "Spend KSh X more for free delivery"; null when not applicable. */
  amountToFreeDelivery: number | null;
  /** False while the cart is empty or any line has an issue. */
  canCheckout: boolean;
}

// ─── Accounts ────────────────────────────────────────────────────────────────

/** auth.mapper.ts */
export interface AccountDto {
  id: string;
  fullName: string;
  email: string;
  /** 2547XXXXXXXX */
  phone: string | null;
  role: string;
  status: string;
  emailVerified: boolean;
  createdAt: string;
}

/** auth.controller.ts: login, register and refresh. The refresh token is only ever a cookie. */
export interface SessionResponse {
  accessToken: string;
  tokenType: 'Bearer';
  /** Seconds until the access token expires. */
  expiresIn: number;
  user: AccountDto;
}

/** wishlist.service.ts — GET /wishlist */
export interface WishlistItemDto {
  addedAt: string;
  product: ProductCardDto;
}

// ─── Checkout and orders ─────────────────────────────────────────────────────

export type DeliveryMethod = 'DELIVERY' | 'PICKUP';

/** checkout.service.ts: GET /checkout/options */
export interface CheckoutOptionsDto {
  allowGuestCheckout: boolean;
  pickupEnabled: boolean;
  pickupAddress: string | null;
  paymentInstructions: string | null;
  freeDeliveryThreshold: number | null;
  zones: ZoneDto[];
}

/** checkout.service.ts: POST /checkout/quote */
export interface QuoteDto {
  items: CartItemDto[];
  itemCount: number;
  subtotal: number;
  coupon: CartCouponDto | null;
  discountTotal: number;
  deliveryMethod: DeliveryMethod;
  deliveryZone: ZoneDto | null;
  /** Null until a delivery zone is known. */
  deliveryFee: number | null;
  total: number;
  paymentInstructions: string | null;
  /** What blocks the order: path `cart`, `items.<productId>`, `coupon`, `deliveryZoneId` or `account`. */
  problems: ErrorDetail[];
  canPlaceOrder: boolean;
}

/** orders.mapper.ts */
export interface AddressSnapshot {
  recipientName: string;
  phone: string;
  county: string;
  town: string;
  area: string | null;
  street: string | null;
  landmark: string | null;
  notes: string | null;
}

/** addresses.mapper.ts */
export interface AddressDto extends AddressSnapshot {
  id: string;
  label: string | null;
  isDefault: boolean;
  /** Null when no active zone covers the address. */
  deliveryZone: ZoneDto | null;
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'READY_FOR_DISPATCH'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export type DeliveryStatus =
  'PENDING' | 'SCHEDULED' | 'DISPATCHED' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED' | 'RETURNED';

export interface OrderItemDto {
  productId: string | null;
  /** Null when the product is no longer on the shop. */
  slug: string | null;
  name: string;
  sku: string;
  /** 400 px image from the time of the order. */
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface TimelineEntryDto {
  status: OrderStatus;
  note: string | null;
  at: string;
}

export interface OrderDeliveryDto {
  status: DeliveryStatus;
  zoneName: string | null;
  estimatedDaysMin: number | null;
  estimatedDaysMax: number | null;
  courierName: string | null;
  riderName: string | null;
  riderPhone: string | null;
  trackingReference: string | null;
  estimatedDeliveryDate: string | null;
  dispatchedAt: string | null;
  deliveredAt: string | null;
}

/** orders.mapper.ts: what the customer sees (checkout confirmation, account, tracking). */
export interface OrderDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  placedAt: string;
  items: OrderItemDto[];
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  total: number;
  couponCode: string | null;
  deliveryMethod: DeliveryMethod;
  deliveryAddress: AddressSnapshot | null;
  delivery: OrderDeliveryDto | null;
  customer: { name: string; email: string; phone: string };
  customerNotes: string | null;
  timeline: TimelineEntryDto[];
  cancelledAt: string | null;
  deliveredAt: string | null;
  canCancel: boolean;
  /** Display text only: there is no online payment. */
  paymentInstructions: string | null;
}

// ─── Account (Phase 8) ───────────────────────────────────────────────────────

/** orders.mapper.ts: a lean row for "My orders". */
export interface OrderSummaryDto {
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  placedAt: string;
  total: number;
  itemCount: number;
  firstItemName: string | null;
  imageUrl: string | null;
}

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** reviews.mapper.ts */
export interface MyReviewDto {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  isVerifiedPurchase: boolean;
  adminReply: string | null;
  createdAt: string;
  status: ReviewStatus;
  product: { id: string; name: string; slug: string; image: StoredImage | null };
  updatedAt: string;
}

export type NotificationType =
  'NEW_ORDER' | 'ORDER_STATUS' | 'ORDER_CANCELLED' | 'LOW_STOCK' | 'NEW_REVIEW' | 'SYSTEM';

/** notifications.service.ts */
export interface NotificationDto {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  /** Storefront path to open, e.g. /account/orders/CAN-2612-00042. */
  link: string | null;
  data: unknown;
  read: boolean;
  createdAt: string;
}
