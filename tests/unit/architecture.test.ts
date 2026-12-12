import { strict as assert } from 'node:assert';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BUSINESS_CATEGORIES } from '../../src/types/business.ts';
import { DEMO_STOREFRONTS } from '../../src/fixtures/storefronts/index.ts';
import { demoProfiles } from '../../src/fixtures/storefronts/profiles.ts';

const root = new URL('../../src/', import.meta.url);
const sources = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .map(path => path.replaceAll('\\', '/'))
  .filter(path => /\.tsx?$/.test(path));
const source = (path: string) => readFileSync(new URL(path, root), 'utf8');

test('database queries and edge function calls belong in src/data', () => {
  const directCall = /\.(?:rpc|from)\s*\(\s*['"`]|\.functions\s*\.\s*invoke\b/;
  for (const path of sources.filter(path => !path.startsWith('data/'))) {
    assert.doesNotMatch(source(path), directCall, path);
  }
});

test('data, contracts, config and fixtures do not import screens or feature controllers', () => {
  for (const path of sources.filter(path => /^(data|types|config|fixtures)\//.test(path))) {
    assert.doesNotMatch(source(path), /['"](?:@\/|(?:\.\.\/)+)(?:features|pages|templates)\//, path);
  }
});

test('demo storefronts cover every category and keep every row in its own shop', () => {
  const demos = Object.entries(DEMO_STOREFRONTS);
  assert.deepEqual(demoProfiles, demos.map(([, demo]) => demo.business));
  const ids = new Set<string>();
  const categories = new Set<string>();
  for (const [slug, { business, sections, offers, gallery }] of demos) {
    assert.equal(business.slug, slug);
    assert.ok(existsSync(new URL('fixtures/storefronts/' + slug + '/catalog.ts', root)), slug);
    assert.ok(!ids.has(business.id), slug);
    ids.add(business.id);
    categories.add(business.category);
    for (const row of [...sections, ...offers, ...gallery]) assert.equal(row.business_id, business.id, slug);
    for (const section of sections) {
      for (const item of section.items) {
        assert.equal(item.business_id, business.id, slug);
        assert.equal(item.section_id, section.id, slug);
      }
    }
  }
  assert.deepEqual(categories, new Set(BUSINESS_CATEGORIES));
});

test('category templates get their data through props and feature actions', () => {
  for (const path of sources.filter(path => path.startsWith('templates/'))) {
    assert.doesNotMatch(source(path), /['"](?:@\/|(?:\.\.\/)+)(?:data|fixtures)\//, path);
  }
});
