import { chromium } from 'playwright-core';
import { build, preview } from 'vite';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { unusedPort } from './local-stack.mjs';

export async function openBrowsers(t, db) {
  const port = await unusedPort(), origin = 'http://127.0.0.1:' + port;
  const output = join(db.directory, 'site');
  const anon = db.token({role:'anon'});
  await build({ logLevel:'error', define:{
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(origin),
    'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(anon),
  }, build:{ outDir:output, emptyOutDir:false } });
  const config = JSON.parse(await readFile('vercel.json','utf8'));
  const headers = Object.fromEntries(config.headers[0].headers.map(({key,value}) => [key,value]));
  const server = await preview({ logLevel:'error', build:{outDir:output}, preview:{
    host:'127.0.0.1', port, strictPort:true, headers,
    proxy:{ '/rest/v1':{target:db.api, rewrite:path => path.slice('/rest/v1'.length)} },
  } });
  t.after(() => server.close());
  const browser = await chromium.launch({channel:process.env.TEST_BROWSER_CHANNEL || undefined});
  t.after(() => browser.close());
  const violations = [];
  async function newPage() {
    const ctx = await browser.newContext({reducedMotion:'reduce'});
    await ctx.route('https://**/*', route => route.abort());
    await ctx.exposeFunction('noteViolation', directive => violations.push(directive));
    await ctx.addInitScript(() => document.addEventListener('securitypolicyviolation', e => window.noteViolation(e.effectiveDirective)));
    const page = await ctx.newPage();
    page.setDefaultTimeout(12000);
    return page;
  }
  return {origin, anon, newPage, violations};
}

// The fixture replaces only the external identity service. PostgREST verifies
// the token on every Data API request and PostgreSQL enforces the real policies.
export async function authFixture(page, db) {
  const user = { id:db.owner, email:'owner@example.invalid', aud:'authenticated', role:'authenticated',
    app_metadata:{}, user_metadata:{}, created_at:new Date().toISOString() };
  const state = {};
  await page.context().route('**/auth/v1/**', async route => {
    const req = route.request(), url = new URL(req.url()), body = req.postDataJSON() ?? {};
    if (url.pathname.endsWith('/recover')) {
      state.challenge = body.code_challenge;
      return route.fulfill({json:{}});
    }
    if (url.pathname.endsWith('/token')) {
      if (url.searchParams.get('grant_type') === 'refresh_token' && state.rejectRefresh) {
        return route.fulfill({status:400,json:{error_code:'refresh_token_not_found',message:'Fixture session expired'}});
      }
      if (url.searchParams.get('grant_type') === 'password' &&
        (body.email !== user.email || body.password !== 'fixture-password')) {
        return route.fulfill({status:400,json:{error_code:'invalid_credentials'}});
      }
      if (url.searchParams.get('grant_type') === 'pkce') {
        const challenge = createHash('sha256').update(body.code_verifier).digest('base64url');
        if (body.auth_code !== 'fixture-code' || challenge !== state.challenge) return route.fulfill({status:400,json:{}});
        state.challenge = null;
      }
      state.session = await db.session();
      return route.fulfill({json:{user, access_token:state.session.access, refresh_token:'test-refresh',
        expires_in:3600, token_type:'bearer'}});
    }
    if (url.pathname.endsWith('/user')) return route.fulfill({json:user});
    if (url.pathname.endsWith('/logout')) {
      if (req.headers().authorization !== 'Bearer '+state.session.access) return route.fulfill({status:401,json:{}});
      await db.query('delete from auth.sessions where id=$1', [state.session.id]);
      return route.fulfill({status:204});
    }
    return route.fulfill({status:404,json:{}});
  });
  return state;
}
