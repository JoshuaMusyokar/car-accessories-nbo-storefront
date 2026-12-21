// The make page lives in a route group so its loading.tsx wraps only this page, not
// /cars/[make]/[model] (whose layout must 404 before anything streams).
import { CatalogueSkeleton } from '@/components/catalogue/catalogue-skeleton';

export default CatalogueSkeleton;
