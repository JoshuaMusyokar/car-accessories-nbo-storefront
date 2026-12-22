import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

/**
 * Customer flows against a running API with demo data. Every run uses fresh contact details, so
 * runs do not collide; clean the test orders and accounts out of the database afterwards.
 */
const API = (process.env.E2E_API_URL ?? 'http://localhost:4000/api/v1').replace(/\/+$/, '');
const run = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
/** A Kenyan mobile number unique to this run: 07 + 8 digits. */
const phone = (n: number) => `07${String((Date.now() + n) % 1e8).padStart(8, '0')}`;

interface Card {
  name: string;
  slug: string;
  stockStatus: string;
}

/** An in-stock product to buy (from the API, not a hard-coded demo name). */
async function inStockProduct(request: APIRequestContext): Promise<Card> {
  const res = await request.get(`${API}/products?limit=48&sort=newest`);
  expect(res.ok()).toBeTruthy();
  const { data } = (await res.json()) as { data: Card[] };
  const found = data.find((p) => p.stockStatus === 'IN_STOCK');
  if (!found) throw new Error('No in-stock product in the demo data');
  return found;
}

/** Contact step (guests), then pickup or the first delivery area, then review. */
async function checkout(
  page: Page,
  contact: { name: string; phone: string; email: string } | null,
  method: 'pickup' | 'delivery',
) {
  await expect(page.getByRole('heading', { level: 1, name: 'Checkout' })).toBeVisible();
  if (contact) {
    await page.getByRole('button', { name: 'Continue to delivery' }).click();
    await expect(page.locator('[name="contact.fullName"]')).toBeFocused();
    await page.fill('[name="contact.fullName"]', contact.name);
    await page.fill('[name="contact.phone"]', contact.phone);
    await page.fill('[name="contact.email"]', contact.email);
    await page.getByRole('button', { name: 'Continue to delivery' }).click();
  }
  if (method === 'pickup') {
    await page.getByText('Pick up at the shop').click();
  } else {
    const zone = page.locator('[name=deliveryZoneId]');
    const first = await zone.locator('option:not([value=""])').first().getAttribute('value');
    await zone.selectOption(first!);
    await page.fill('[name="address.town"]', 'Nairobi');
    await page.fill('[name="address.area"]', 'Test area');
    await page.fill('[name="address.street"]', `E2E ${run}`);
  }
  await page.getByRole('button', { name: 'Continue to review' }).click();
  await expect(page.getByText('How to pay')).toBeVisible();
  await page.getByRole('button', { name: /Place order/ }).click();
  await page.waitForURL(/\/order-received\//);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  return decodeURIComponent(page.url().split('/').pop()!);
}

test('browse, add to cart, guest checkout with delivery, then track the order', async ({
  page,
  request,
}) => {
  const product = await inStockProduct(request);
  const guest = { name: 'E2E Guest', phone: phone(1), email: `e2e.guest.${run}@example.com` };

  // Browse: home → catalogue → product
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('/shop');
  await expect(page.getByRole('heading', { level: 1, name: 'All products' })).toBeVisible();
  await page.goto(`/p/${product.slug}`);
  await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible();

  // Cart
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  // The product page confirms inline; wider screens also open the cart drawer (modal), whose own
  // "View cart" link is then the one to use.
  await expect(page.locator('main').getByText(/Added to your cart/)).toBeVisible();
  const drawer = page.locator('dialog[open]');
  const scope = (await drawer.count()) > 0 ? drawer : page.locator('main');
  await scope.getByRole('link', { name: 'View cart' }).click();
  await page.waitForURL(/\/cart$/);
  await expect(page.locator('main').getByText(product.name).first()).toBeVisible();
  await page.locator('main').getByRole('link', { name: 'Checkout' }).click();
  await page.waitForURL(/\/checkout$/);

  // Checkout as a guest; the review and totals come from the API.
  const number = await checkout(page, guest, 'delivery');
  expect(number).toMatch(/^[A-Z0-9-]{4,40}$/);
  await expect(page.getByText(number).first()).toBeVisible();
  await expect(page.locator('header a[href="/cart"]')).not.toContainText(/\d/);

  // Track it later with the order number and phone.
  // The API allows 20 lookups per 15 minutes per IP, so this flow makes only two.
  await page.getByRole('link', { name: 'Track this order later' }).click();
  await expect(page.locator('[name=number]')).toHaveValue(number);
  await page.getByRole('button', { name: 'Track order' }).click();
  await expect(page.locator('[name=phone]')).toBeFocused(); // checked here, no request
  await page.fill('[name=phone]', '0700000001');
  await page.getByRole('button', { name: 'Track order' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('could not find');
  await page.fill('[name=phone]', guest.phone);
  await page.getByRole('button', { name: 'Track order' }).click();
  await expect(page.locator('#order-timeline')).toBeVisible();
  await expect(page.getByText('Received').first()).toBeVisible();
});

test('register, order, see it in order history after signing in again', async ({
  page,
  request,
}) => {
  const product = await inStockProduct(request);
  const me = {
    name: 'E2E Customer',
    phone: phone(2),
    email: `e2e.customer.${run}@example.com`,
    password: `E2e-${run}-pass1`,
  };

  await page.goto('/register?next=%2Faccount');
  await page.fill('[name=fullName]', me.name);
  await page.fill('[name=email]', me.email);
  await page.fill('[name=phone]', me.phone);
  await page.fill('[name=password]', me.password);
  await page.getByRole('button', { name: /Create account/ }).click();
  await page.waitForURL(/\/account/);

  await page.goto(`/p/${product.slug}`);
  await page.getByRole('button', { name: 'Buy now' }).click();
  await page.waitForURL(/\/checkout$/);
  const number = await checkout(page, null, 'pickup');
  await expect(page.getByRole('link', { name: 'See it in My orders' })).toBeVisible();

  // Sign out, then sign in with the phone number.
  await page.goto('/account');
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/account'));
  await page.goto('/login?next=%2Faccount%2Forders');
  await page.fill('[name=identifier]', me.phone);
  await page.fill('[name=password]', me.password);
  await page.getByRole('button', { name: /Sign in/ }).click();
  await page.waitForURL(/\/account\/orders$/);

  await page.getByRole('link', { name: new RegExp(number) }).click();
  await expect(page.getByRole('heading', { level: 1, name: `Order ${number}` })).toBeVisible();
  // Unpaid and new: the customer may cancel it (which also returns the stock).
  await page.getByRole('button', { name: 'Cancel order' }).click();
  await page.locator('dialog[open]').getByRole('button', { name: 'Cancel order' }).click();
  await expect(page.getByText('Your order is cancelled.')).toBeVisible();
});
