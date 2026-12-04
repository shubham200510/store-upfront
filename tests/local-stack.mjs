import { execFileSync, spawn } from 'node:child_process';
import { randomBytes, randomUUID, createHmac } from 'node:crypto';
import { mkdtemp, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
import pg from 'pg';

export async function unusedPort() {
  const server = createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  await new Promise(resolve => server.close(resolve));
  return port;
}

export async function startStack(t) {
  const port = await unusedPort();
  const directory = await mkdtemp(join(tmpdir(), 'storefront-test-'));
  const data = join(directory, 'db');
  const password = randomBytes(24).toString('hex');
  const secret = randomBytes(32).toString('hex');
  const connectionString = `postgres://postgres:${password}@127.0.0.1:${port}/postgres`;
  const tool = name => join(process.env.PG_BIN ?? '', name + (process.platform === 'win32' ? '.exe' : ''));
  const control = (...args) => execFileSync(tool('pg_ctl'), ['-D', data, '-w', ...args], { windowsHide: true, stdio: 'ignore' });
  let started = false, rest;
  t.after(async () => {
    if (rest && rest.exitCode === null && !rest.killed) rest.kill();
    if (started) control('stop', '-m', 'fast');
    await rm(directory, { recursive: true, force: true, maxRetries: 4 });
  });
  const pwfile = join(directory, 'pw');
  await writeFile(pwfile, password, { mode: 0o600 });
  execFileSync(tool('initdb'), ['-D', data, '-U', 'postgres', '--pwfile', pwfile, '-A', 'scram-sha-256', '--locale=C', '-E', 'UTF8'], { windowsHide: true, stdio: 'pipe' });
  const start = () => control('start', '-l', join(directory, 'postgres.log'), '-o', `-p ${port} -h 127.0.0.1`);
  start();
  started = true;
  async function query(sql, params) {
    const client = new pg.Client({ connectionString });
    await client.connect();
    try { return await client.query(sql, params); } finally { await client.end(); }
  }
  await query(await readFile(new URL('./fixture.sql', import.meta.url), 'utf8'));
  const migrations = new URL('../supabase/migrations/', import.meta.url);
  for (const file of (await readdir(migrations)).filter(f => f.endsWith('.sql')).sort()) {
    await query(await readFile(new URL(file, migrations), 'utf8'));
  }
  const owner = randomUUID(), business = randomUUID(), section = randomUUID(), item = randomUUID();
  await query("insert into auth.users(id,email) values ($1,'owner@example.invalid')", [owner]);
  await query("insert into businesses(id,slug,name,category,whatsapp_number,owner_user_id) values ($1,'test-cafe','Test Café','cafe','910000000000',$2)", [business, owner]);
  await query("insert into sections(id,business_id,title) values ($1,$2,'Menu')", [section, business]);
  await query("insert into items(id,business_id,section_id,name,price,stock_quantity) values ($1,$2,$3,'Tea',10,1)", [item,business,section]);
  const apiPassword = randomBytes(24).toString('hex');
  await query(`create role fixture_gateway login noinherit password '${apiPassword}'; grant authenticated, anon to fixture_gateway`);
  const restPort = await unusedPort();
  const api = 'http://127.0.0.1:' + restPort;
  rest = spawn(process.env.POSTGREST_BIN || 'postgrest', [], { windowsHide: true, stdio: 'ignore', env: {
    ...process.env, PGRST_DB_URI: `postgres://fixture_gateway:${apiPassword}@127.0.0.1:${port}/postgres`,
    PGRST_DB_SCHEMAS: 'public', PGRST_DB_ANON_ROLE: 'anon', PGRST_JWT_SECRET: secret,
    PGRST_SERVER_HOST: '127.0.0.1', PGRST_SERVER_PORT: String(restPort),
  } });
  let launchError;
  rest.on('error', err => { launchError = err; });
  for (let i = 0; i < 120; i++) {
    if (launchError) throw launchError;
    if (rest.exitCode !== null) throw Error('PostgREST exited before serving requests');
    if (await fetch(api + '/businesses?select=id').then(r => r.ok, () => false)) break;
    await sleep(250);
  }
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  function token(claims, key = secret) {
    const payload = encode({ alg: 'HS256', typ: 'JWT' }) + '.' + encode({ exp: Math.floor(Date.now()/1000)+3600, ...claims });
    return payload + '.' + createHmac('sha256', key).update(payload).digest('base64url');
  }
  async function session(userId = owner) {
    const id = randomUUID();
    await query('insert into auth.sessions(id,user_id) values ($1,$2)', [id,userId]);
    return { id, access: token({ role:'authenticated', sub:userId, session_id:id, app_metadata:{} }) };
  }
  function restart() { control('stop','-m','fast'); start(); }
  return { directory, api, query, restart, token, session, owner, business, item };
}
