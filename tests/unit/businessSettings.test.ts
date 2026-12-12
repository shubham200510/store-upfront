import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readOwnerSettings } from '../../src/features/shops/businessSettings.ts';
import { slugProblem } from '../../src/features/storefront/reservedSlugs.ts';
import type { Business } from '../../src/types/business.ts';

const business = {
  id: 'x', slug: 'alpha', name: 'Alpha', category: 'cafe',
  timings: { timezone: 'Asia/Kolkata', hours: {} },
  theme_config: { template_key: 'cafe', heading_font: 'Lora', accent: '#000000' },
} as unknown as Business;

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

const hours = Object.fromEntries(weekdays.flatMap((day) => day === 'sunday'
  ? [[`hours_${day}_closed`, 'on']]
  : [[`hours_${day}_open`, '09:00'], [`hours_${day}_close`, '22:30']]));
const base = { name: 'Alpha Cafe', whatsapp_number: '98765 43210', tagline: ' Fresh ', hours_enabled: 'on', theme_default: 'on', ...hours };

describe('readOwnerSettings', () => {
  it('normalises and trims owner input', () => {
    const result = readOwnerSettings(form(base), business);
    assert.equal(result.whatsapp_number, '919876543210');
    assert.equal(result.tagline, 'Fresh');
  });

  it('reads weekly hours and keeps the timezone', () => {
    const { timings } = readOwnerSettings(form(base), business);
    assert.equal(timings.hours?.sunday, null);
    assert.deepEqual(timings.hours?.monday, { open: '09:00', close: '22:30' });
    assert.equal(timings.timezone, 'Asia/Kolkata');
  });

  it('drops hours when the switch is off', () => {
    const { timings } = readOwnerSettings(form({ name: 'A', whatsapp_number: '9876543210', theme_default: 'on' }), business);
    assert.deepEqual(timings.hours, {});
  });

  it('resets colours to the category default but keeps template and fonts', () => {
    const { theme_config } = readOwnerSettings(form(base), business);
    assert.equal(theme_config.accent, undefined);
    assert.equal(theme_config.template_key, 'cafe');
    assert.equal(theme_config.heading_font, 'Lora');
  });

  it('saves custom colours', () => {
    const { theme_config } = readOwnerSettings(form({ ...base, theme_default: '', theme_background: '#ffffff', theme_text: '#111111', theme_accent: '#ff0066' }), business);
    assert.equal(theme_config.accent, '#ff0066');
  });

  const rejected: [string, Record<string, string>, RegExp][] = [
    ['an empty name', { name: ' ' }, /business name/i],
    ['a short WhatsApp number', { whatsapp_number: '123' }, /WhatsApp/],
    ['an http image link', { logo_url: 'http://example.com/a.png' }, /HTTPS/],
    ['a javascript: link', { instagram_url: 'javascript:alert(1)' }, /HTTPS/],
    ['a non-Google review link', { google_review_url: 'https://evil.example/review' }, /Google/],
    ['identical open and close times', { hours_monday_close: '09:00' }, /same time/],
    ['a missing time', { hours_tuesday_open: '' }, /Tuesday/],
    ['a named colour', { theme_default: '', theme_background: 'red', theme_text: '#111111', theme_accent: '#ff0066' }, /colour/],
    ['an over-long bio', { bio: 'x'.repeat(801) }, /800/],
  ];
  for (const [label, changes, message] of rejected) {
    it(`rejects ${label}`, () => assert.throws(() => readOwnerSettings(form({ ...base, ...changes }), business), message));
  }
});

describe('slugProblem', () => {
  for (const slug of ['login', 'signup', 'reset-password', 'manage', 'super-admin', 'r', 'api', 'Bad_Slug', 'a--b', '-x-']) {
    it(`blocks "${slug}"`, () => assert.notEqual(slugProblem(slug), null));
  }
  it('allows a normal storefront slug', () => assert.equal(slugProblem('roast-house-cafe'), null));
});
