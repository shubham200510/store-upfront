import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { policies, policyUrl, platform, supportEmail, supportPhone } from '../../src/config/legal.ts';
import { policyText } from '../../src/config/policyText.ts';
import { isReservedSlug } from '../../src/features/storefront/reservedSlugs.ts';
import { allowed, parseConsent, saveConsent, whenAllowed, consentKey, essentialOnly } from '../../src/shared/lib/consent.ts';

test('policy registry matches reserved routes, SQL, sitemap and shop links',()=>{
  const sitemap=readFileSync('public/sitemap.xml','utf8');
  const migration=readFileSync('supabase/migrations/20261212182000_legal_routes.sql','utf8');
  assert.equal(new Set(policies.map(p=>p.path)).size,7);
  assert.equal(new Set(policies.map(p=>p.description)).size,7);
  for(const page of policies){
    assert.ok(isReservedSlug(page.path));
    assert.ok(migration.includes("'"+page.path+"'"));
    assert.ok(sitemap.includes('https://storeupfront.com/'+page.path+'</loc>'));
    assert.equal(policyUrl(page.path,'shop-1'),'/'+page.path+'?shop=shop-1');
    assert.ok(policyText[page.path].length>=3);
    assert.doesNotMatch(JSON.stringify(policyText[page.path]),/yourdomain|pending seller confirmation|\[X\]|XXXXXXXX/i);
  }
  assert.equal(platform.officerEmail,supportEmail);
  assert.ok(platform.officerPhone.endsWith(supportPhone));
});

test('corrupt, missing and partial consent never enables optional cookies',()=>{
  for(const raw of [null,'','{}','false','[true]','{"analytics":"true","marketing":false}','{"analytics":true}'])
    assert.equal(parseConsent(raw),null);
  assert.deepEqual(parseConsent('{"analytics":true,"marketing":false}'),{analytics:true,marketing:false});
});

test('optional integrations only load after consent and stop on withdrawal, clearing storage or disposal',()=>{
  const data=new Map<string,string>();
  const fake=Object.assign(new EventTarget(),{localStorage:{
    getItem:(k:string)=>data.get(k)??null, setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k),
  }});
  Object.defineProperty(globalThis,'window',{value:fake,configurable:true});
  try {
    let starts=0,stops=0;
    const cancel=whenAllowed('marketing',signal=>{
      starts++;
      return ()=>{assert.ok(signal.aborted);stops++};
    });
    saveConsent({analytics:true,marketing:false});
    assert.equal(starts,0);
    assert.ok(allowed('analytics'));
    saveConsent({analytics:false,marketing:true});
    saveConsent({analytics:false,marketing:true});
    assert.equal(starts,1);
    saveConsent(essentialOnly);
    assert.equal(stops,1);
    saveConsent({analytics:true,marketing:true});
    data.delete(consentKey);
    fake.dispatchEvent(new Event('storage'));
    assert.equal(stops,2);
    saveConsent({analytics:true,marketing:true});
    cancel();
    assert.equal(stops,3);
  } finally {Reflect.deleteProperty(globalThis,'window')}
});
