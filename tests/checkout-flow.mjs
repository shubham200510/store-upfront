import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

// Isolate the storefront from any developer or hosted service credentials.
const origin = 'http://127.0.0.1:4177';
process.env.VITE_SUPABASE_URL = 'https://checkout-test.supabase.co';
process.env.VITE_SUPABASE_ANON_KEY = 'sb_publishable_local_testing';
process.env.VITE_TURNSTILE_SITE_KEY = 'local-test';
const server = await createServer({ server: { host: '127.0.0.1', port: 4177, strictPort: true } });
let browser;
const businessId = '39d1aa08-6947-4d7b-b116-2f23ef78fbf0';
const sectionId = 'f55cd56c-7a38-4e0e-8471-648c55868ac3';
const itemId = '791ed408-5bc5-450d-ab28-429a4235ba16';
const sampleOrder = {
  order_id: '6ca8e2b8-8e9b-46c6-9cdf-e03c2c940ce1',
  order_number: 'SU-TEST',
  subtotal: 100,
  addon_total: 0,
  grand_total: 100,
  expires_at: '2026-12-11T12:15:00Z',
};

try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.CHECKOUT_TEST_BROWSER });
  for (const [category, cartButton, submitButton] of [
    ['cafe', /View Order/, 'Send Order on WhatsApp'],
    ['chemist', /View Order/, 'Continue on WhatsApp'],
    ['cosmetics', /View Bag/, 'Send Order on WhatsApp'],
    ['grocery', /View Basket/, 'Send Grocery Order on WhatsApp'],
    ['sweet_shop', /View Box/, 'Send Mithai Order on WhatsApp'],
  ]) {
    const page = await browser.newPage({ viewport: { width: category === 'cafe' ? 320 : 390, height: 750 }, reducedMotion: 'reduce' });
    const submissions = [];
    let opened = false;
    let legacyWrites = 0;
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin === origin) return route.continue();
      if (url.href === 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit') {
        return route.fulfill({
          contentType: 'text/javascript',
          body: `
            let challenge = 0;
            window.turnstile = {
              render(node, options) {
                const token = 'proof-' + (++challenge);
                window.checkoutWidgetSize = options.size;
                window.finishCheckoutChallenge = () => options.callback(token);
                return token;
              },
              remove() { delete window.finishCheckoutChallenge; }
            };
          `,
        });
      }
      if (url.hostname === 'wa.me') {
        if (!opened) return route.abort();
        assert.match(url.searchParams.get('text') ?? '', /SU-TEST/);
        return route.fulfill({ contentType: 'text/plain', body: 'WhatsApp draft intercepted' });
      }
      if (url.hostname !== 'checkout-test.supabase.co') return route.abort();
      const headers = {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': '*',
      };
      const reply = (json, status = 200) => route.fulfill({ json, status, headers });
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });

      switch (url.pathname) {
        case '/rest/v1/businesses':
          return reply({
            id: businessId, slug: 'fixture-store', name: 'Test Store', category, whatsapp_number: '+919999900000',
            is_active: true, city: 'Test City', timings: {}, theme_config: {},
          });
        case '/rest/v1/sections':
          return reply([{ id: sectionId, business_id: businessId, title: 'Menu', is_active: true, sort_order: 0 }]);
        case '/rest/v1/items':
          return reply([{
            id: itemId, business_id: businessId, section_id: sectionId, name: 'Test Product', price: 100,
            in_stock: true, metadata: {}, sort_order: 0,
          }]);
        case '/rest/v1/gallery_offers':
        case '/rest/v1/item_addons':
          return reply([]);
        case '/functions/v1/create-whatsapp-order':
          submissions.push(route.request().postDataJSON());
          if (category === 'cafe' && submissions.length === 1) return reply({ code: 'order_failed' }, 502);
          return reply(sampleOrder);
        case '/rest/v1/rpc/mark_order_whatsapp_opened':
          opened = true;
          return reply(null);
        case '/rest/v1/rpc/record_analytics_event':
          return reply(null);
        case '/rest/v1/rpc/create_whatsapp_order':
          legacyWrites++;
          return reply(null, 403);
        default:
          return route.abort();
      }
    });

    await page.goto(origin + '/fixture-store');
    await page.getByRole('button', { name: /Add Test Product/ }).click({ timeout: 10000 });
    await page.getByRole('button', { name: cartButton }).first().click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('textbox', { name: /Customer name/i }).fill('Test Customer');
    await dialog.getByRole('textbox', { name: /WhatsApp number/i }).fill('9999910000');
    const submit = dialog.getByRole('button', { name: submitButton, exact: true });
    assert.equal(await submit.isDisabled(), true);
    assert.equal(submissions.length, 0);

    async function finishVerification() {
      await page.waitForFunction(() => Boolean(window.finishCheckoutChallenge));
      assert.equal(await page.evaluate(() => window.checkoutWidgetSize), category === 'cafe' ? 'compact' : 'flexible');
      await page.evaluate(() => window.finishCheckoutChallenge());
    }
    await finishVerification();
    if (category === 'cafe') {
      await submit.click();
      await dialog.getByText('Could not place the order. Please try again.', { exact: true }).waitFor();
      assert.equal(await submit.isDisabled(), true);
      await finishVerification();
    }

    await Promise.all([page.waitForURL((url) => url.hostname === 'wa.me'), submit.click()]);
    assert.equal(legacyWrites, 0);
    assert.equal(opened, true);
    assert.equal(submissions[0].turnstileToken, 'proof-1');
    assert.equal(submissions[0].payload.items[0].item_id, itemId);
    if (category === 'cafe') {
      assert.equal(submissions.length, 2);
      assert.equal(submissions[1].turnstileToken, 'proof-2');
      assert.equal(submissions[0].payload.request_id, submissions[1].payload.request_id);
    } else {
      assert.equal(submissions.length, 1);
    }
    await page.close();
    console.log(`${category} checkout passed`);
  }
} finally {
  await browser?.close();
  await server.close();
}
