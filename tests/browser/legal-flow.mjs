import assert from 'node:assert/strict';
import {policies} from '../../src/config/legal.ts';

export async function legalFlow(page,origin,capture) {
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+'/contact-us');
  const consent=page.getByRole('complementary',{name:'Cookie consent'});
  await consent.waitFor();
  await page.getByRole('heading',{name:'Contact Us & Grievance Redressal'}).waitFor();
  await capture('legal-mobile');
  await consent.getByRole('button',{name:'Manage Preferences'}).click();
  const dialog=page.getByRole('dialog',{name:'Cookie preferences'});
  const essential=dialog.getByRole('switch',{name:'Essential Cookies'});
  assert.ok(await essential.isChecked() && await essential.isDisabled());
  assert.equal(await dialog.getByRole('switch',{name:'Analytics Cookies'}).isChecked(),false);
  assert.equal(await dialog.getByRole('switch',{name:'Marketing Cookies'}).isChecked(),false);
  await capture('legal-preferences');
  await dialog.getByRole('button',{name:'Reject Non-Essential'}).click();
  await page.reload();
  await page.locator('article h1').waitFor();
  assert.equal(await consent.count(),0);
  for(const policy of policies){
    const path='/'+policy.path;
    assert.equal((await page.goto(origin+path)).status(),200);
    await page.getByRole('heading',{name:policy.title,exact:true,level:1}).waitFor();
    await page.waitForFunction(title=>document.title===title,policy.title+' | storeupfront.com');
    assert.equal(await page.locator('meta[name="description"]').getAttribute('content'),policy.description);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://storeupfront.com'+path);
    assert.equal(await page.getByRole('navigation',{name:'Legal & Policies'}).getByRole('link').count(),7);
    await page.getByText('Last Updated: 12 December 2026').waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path);
    if(policy.path==='contact-us'){
      await page.getByRole('link',{name:'Prepare complaint email'}).waitFor();
      await page.setViewportSize({width:1440,height:960});
      await capture('legal-contact');
    }
  }
  await page.goto(origin+'/');
  const links=page.getByRole('navigation',{name:'Legal & Policies'});
  await links.waitFor();
  assert.deepEqual(await links.locator('a').evaluateAll(as=>as.map(a=>a.pathname)),policies.map(p=>'/'+p.path));
  await links.getByRole('link',{name:'Cookie Policy'}).click();
  await page.getByRole('heading',{name:'Cookie Policy',exact:true,level:1}).waitFor();
  console.log('Checked all seven clean policy routes, homepage links, mobile layout, metadata and persisted rejection.');
}

export async function analyticsFlow(browser,origin,slug) {
  const guest=await browser.newPage({viewport:{width:390,height:844}});
  let events=0;
  await guest.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(!['127.0.0.1','localhost'].includes(url.hostname))return route.abort();
    if(url.pathname.endsWith('/rpc/record_analytics_event')&&route.request().method()==='POST') events++;
    return route.continue();
  });
  async function scan(){
    await guest.goto(origin+'/r/'+slug+'/menu');
    await guest.waitForURL(origin+'/'+slug);
    await guest.getByRole('navigation',{name:'Legal & Policies'}).waitFor();
  }
  await scan();
  assert.equal(events,0);
  await guest.getByRole('button',{name:'Reject Non-Essential'}).click();
  await scan();
  assert.equal(events,0);
  const settings=guest.getByRole('button',{name:'Cookie Settings'});
  await settings.click();
  await guest.getByRole('switch',{name:'Analytics Cookies'}).check();
  await guest.getByRole('button',{name:'Save Preferences'}).click();
  await scan();
  assert.ok(events>=1);
  const previous=events;
  await settings.click();
  await guest.getByRole('button',{name:'Reject Non-Essential'}).click();
  await scan();
  assert.equal(events,previous);
  await guest.evaluate(()=>localStorage.clear());
  await guest.reload();
  await guest.getByRole('button',{name:'Accept All'}).click();
  await settings.click();
  assert.ok(await guest.getByRole('switch',{name:'Analytics Cookies'}).isChecked());
  assert.ok(await guest.getByRole('switch',{name:'Marketing Cookies'}).isChecked());
  await guest.close();
  console.log('Observed QR analytics blocked before consent, allowed after opt-in and stopped after withdrawal.');
}
