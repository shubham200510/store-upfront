import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MAX_SOURCE_BYTES, checkImageFile, fitWithin, mediaObjectPath } from '../../src/features/catalog/mediaRules.ts';

describe('checkImageFile', () => {
  it('accepts JPEG, PNG and WebP', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) assert.equal(checkImageFile({ type, size: 1000 }), null);
  });

  it('rejects other formats', () => {
    for (const type of ['image/gif', 'image/svg+xml', 'application/pdf', 'image/heic', '']) {
      assert.match(checkImageFile({ type, size: 1000 }) ?? '', /JPEG, PNG or WebP/);
    }
  });

  it('rejects empty and oversized files', () => {
    assert.match(checkImageFile({ type: 'image/png', size: 0 }) ?? '', /empty/);
    assert.match(checkImageFile({ type: 'image/png', size: MAX_SOURCE_BYTES + 1 }) ?? '', /too large/);
    assert.equal(checkImageFile({ type: 'image/png', size: MAX_SOURCE_BYTES }), null);
  });
});

describe('fitWithin', () => {
  it('shrinks landscape and portrait photos to the longest edge', () => {
    assert.deepEqual(fitWithin(4000, 3000, 1600), { width: 1600, height: 1200 });
    assert.deepEqual(fitWithin(3000, 4000, 1600), { width: 1200, height: 1600 });
  });

  it('never enlarges a small image', () => {
    assert.deepEqual(fitWithin(300, 200, 1600), { width: 300, height: 200 });
    assert.deepEqual(fitWithin(1600, 900, 1600), { width: 1600, height: 900 });
  });

  it('keeps extreme panoramas at least one pixel tall', () => {
    assert.deepEqual(fitWithin(20000, 10, 1000), { width: 1000, height: 1 });
  });

  it('rejects an image with no size', () => {
    assert.throws(() => fitWithin(0, 0, 1000), /no size/);
  });
});

describe('mediaObjectPath', () => {
  const business = '10000000-0000-4000-8000-0000000000a1';

  it('puts every file in a single folder named after the business', () => {
    assert.equal(mediaObjectPath(business, 'abc', 'image/webp'), `${business}/abc.webp`);
    assert.equal(mediaObjectPath(business, 'abc', 'image/jpeg'), `${business}/abc.jpg`);
    assert.equal(mediaObjectPath(business, 'abc', 'image/png'), `${business}/abc.png`);
  });

  it('refuses unsupported types', () => {
    assert.throws(() => mediaObjectPath(business, 'abc', 'image/gif'), /Unsupported/);
  });
});
