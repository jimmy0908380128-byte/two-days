// 豬狗不如的通知服務（Cloudflare Worker）。
// 這裡沒有任何金鑰或配對代碼：金鑰由它自己在第一次排程時產生，和要提醒的配對一起存在 KV（綁定名稱 KV）。
const PROJECT = 'eat-what-4ef03';                    // Firebase 專案
const SUBJECT = 'https://jimmy0908380128-byte.github.io/';

const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));

// 網頁推播的加密（RFC 8291、8188）
async function seal(sub, text) {
  const ua = un64(sub.keys.p256dh), auth = un64(sub.keys.auth), salt = crypto.getRandomValues(new Uint8Array(16));
  const me = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey));
  const their = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: their }, me.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(enc.encode('WebPush: info\0'), ua, pub), 32);
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, body);
}
// 推播用的金鑰：只在排程裡產生，避免兩個請求同時各做一把
const keys = env => env.KV.get('vapid', 'json');
async function setup(env) {
  if (await keys(env)) return;
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const { kty, crv, x, y, d } = await crypto.subtle.exportKey('jwk', k.privateKey);
  await env.KV.put('vapid', JSON.stringify({ pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: { kty, crv, x, y, d } }));
}
// 真的送成功過的配對才記下來，早上和開始前的提醒用
const rooms = async env => (await env.KV.get('rooms', 'json')) || [];
async function remember(env, room) {
  const l = await rooms(env);
  if (!l.includes(room) && l.length < 5) await env.KV.put('rooms', JSON.stringify([...l, room]));
}

async function vapid(k, endpoint) {
  const key = await crypto.subtle.importKey('jwk', k.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const h = b64(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), c = b64(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: SUBJECT })));
  return `vapid t=${h}.${c}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(h + '.' + c)))}, k=${k.pub}`;
}

// 讀 Firestore
const ROOT = r => `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/rooms/${encodeURIComponent(r)}`;
const plain = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : v.mapValue ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, plain(x)])) : v.arrayValue ? (v.arrayValue.values || []).map(plain) : null;
const row = d => ({ id: d.name.split('/').pop(), ...plain({ mapValue: { fields: d.fields } }) });
async function list(room, col) {
  const out = []; let t = '';
  do {
    const r = await fetch(`${ROOT(room)}/${col}?pageSize=300${t ? '&pageToken=' + encodeURIComponent(t) : ''}`);
    if (!r.ok) throw new Error('讀不到資料 ' + r.status);
    const j = await r.json(); out.push(...(j.documents || []).map(row)); t = j.nextPageToken;
  } while (t);
  return out;
}
async function query(room, col, field, value, op = 'EQUAL') {
  const r = await fetch(ROOT(room) + ':runQuery', { method: 'POST', body: JSON.stringify({ structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: field }, op, value: { stringValue: value } } } } }) });
  return r.ok ? (await r.json()).filter(x => x.document).map(x => row(x.document)) : [];
}

const OKHOST = /(^|\.)(googleapis\.com|push\.apple\.com|mozilla\.com|windows\.com)$/;
async function send(env, room, to, msg) {
  let sent = 0, error = '';
  const k = await keys(env); if (!k) return { sent, error: '通知服務還在準備，15 分鐘後再試' };
  for (const s of (await list(room, 'd_push')).filter(s => s.w == to && s.sub?.endpoint)) {
    try {
      const u = new URL(s.sub.endpoint); if (u.protocol != 'https:' || !OKHOST.test(u.hostname)) continue;
      const r = await fetch(u, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: await vapid(k, u.href) }, body: await seal(s.sub, JSON.stringify(msg)) });
      if (r.ok) sent++; else { error = '推播服務回覆 ' + r.status; if (r.status == 404 || r.status == 410) await fetch(`${ROOT(room)}/d_push/${s.id}`, { method: 'DELETE' }); }
    } catch (e) { error = String(e.message || e); }
  }
  return { sent, error };
}

// ---- 重複行程，和 App 的 repeat.js 一樣 ----
const D = s => { const [a, b, c] = s.split('-'); return Date.UTC(+a, b - 1, +c); }, DAY = 864e5;
const iso = t => new Date(t).toISOString().slice(0, 10);
const addDays = (s, n) => iso(D(s) + n * DAY);
const span = (a, b) => Math.round((D(b) - D(a)) / DAY);
const wday = s => new Date(D(s)).getUTCDay();
function hits(e, s) { // s 這天是不是這個行程的開始日
  if (!e.rp) return s == e.d;
  if (s < e.d || (e.ru && s > e.ru) || (e.x || []).includes(s)) return false;
  const [y, m, d] = s.split('-').map(Number), [, m0, d0] = e.d.split('-').map(Number), last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const week = () => String(e.wd || wday(e.d)).includes(wday(s));
  if (e.rp == 'day') return true;
  if (e.rp == 'week') return week();
  if (e.rp == 'week2') return week() && Math.round((D(s) - wday(s) * DAY - D(e.d) + wday(e.d) * DAY) / DAY / 7) % 2 == 0;
  if (e.rp == 'month') return d == Math.min(d0, last); // 沒有 31 號的月份算最後一天
  if (e.rp == 'year') return m == m0 && d == Math.min(d0, last);
  return false;
}
function expand(list, from, to) {
  const out = [];
  for (const e of list) {
    const n = Math.max(0, span(e.d, e.e || e.d));
    if (!e.rp) { if (e.d <= to && addDays(e.d, n) >= from) out.push({ ...e, o: e.d }); continue; }
    let s = addDays(from, -n); if (s < e.d) s = e.d;
    for (; s <= to; s = addDays(s, 1)) if (hits(e, s)) out.push({ ...e, d: s, e: addDays(s, n), o: s });
  }
  return out.sort((a, b) => (a.d + (a.h || '')) < (b.d + (b.h || '')) ? -1 : 1);
}

// 台灣時間
const tw = (add = 0) => new Date(Date.now() + 8 * 36e5 + add * 864e5).toISOString().slice(0, 10), clock = m => { const d = new Date(Date.now() + 8 * 36e5 + m * 6e4); return [d.toISOString().slice(0, 10), d.toISOString().slice(11, 16)]; };
const wants = async (room, w) => { const r = await fetch(`${ROOT(room)}/d_me/${w}`); return !(r.ok && row(await r.json()).ns?.due === 0); };
const mine = (x, w) => x.w == w || x.w == 'b';

async function morning(env, room) {
  const t = tw(), t1 = tw(1), t3 = tw(3), [ev, to, xm] = await Promise.all(['d_ev', 'd_to', 'd_xm'].map(c => list(room, c)));
  for (const w of ['j', 'n']) {
    const a = [
      ...expand(ev, t, t).filter(x => mine(x, w)).map(x => '今天 ' + (x.h ? x.h + ' ' : '') + x.t),
      ...expand(ev, t1, t1).filter(x => mine(x, w) && x.d == t1).map(x => '明天 ' + x.t),
      ...to.filter(x => mine(x, w) && !x.k && x.d && x.d <= t1).map(x => (x.d < t ? '過期待辦 ' : x.d == t ? '今天要做 ' : '明天到期 ') + x.t),
      ...xm.filter(x => mine(x, w) && x.d >= t && x.d <= t3).map(x => x.t + (x.d == t ? ' 今天考' : ' ' + Math.round((Date.parse(x.d) - Date.parse(t)) / 864e5) + ' 天後'))];
    if (a.length && await wants(room, w)) await send(env, room, w, { title: '今天的提醒', body: a.slice(0, 5).join('\n') + (a.length > 5 ? `\n還有 ${a.length - 5} 件` : ''), tag: 'morning' });
  }
}
// 有寫時間的行程，開始前 46 到 60 分鐘提醒一次（每 15 分鐘檢查）
async function soon(env, room) {
  const [d, hi] = clock(60), [d0, lo] = clock(45);
  const list = [...(await query(room, 'd_ev', 'd', d)).filter(x => !x.rp), ...await query(room, 'd_ev', 'rp', '', 'GREATER_THAN')];
  for (const x of expand(list, d, d)) if (x.d == d && x.h && x.h <= hi && (d0 != d || x.h > lo)) for (const w of ['j', 'n']) if (mine(x, w) && await wants(room, w)) await send(env, room, w, { title: '一小時內', body: x.h + ' ' + x.t, tag: 'ev' + x.id + d });
}

const CORS = { 'Access-Control-Allow-Origin': 'https://jimmy0908380128-byte.github.io', 'Access-Control-Allow-Headers': 'content-type' };
const each = async (env, f) => { for (const r of await rooms(env)) try { await f(env, r); } catch (e) { console.error(String(e.message || e)); } };
export default {
  async fetch(req, env) {
    if (req.method == 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method == 'GET') { const k = await keys(env); return k ? new Response(k.pub, { headers: CORS }) : new Response('還在準備', { status: 503, headers: CORS }); }
    try {
      const b = JSON.parse((await req.text()).slice(0, 4000));
      if (typeof b.room != 'string' || b.room.length < 8 || b.room.length > 200 || /[\/.]/.test(b.room) || !['j', 'n'].includes(b.to)) throw new Error('格式不對');
      const r = await send(env, b.room, b.to, { title: String(b.title || '').slice(0, 40), body: String(b.body || '').slice(0, 300) });
      if (r.sent) await remember(env, b.room);
      return Response.json(r, { headers: CORS });
    } catch (e) { return Response.json({ sent: 0, error: String(e.message || e) }, { status: 400, headers: CORS }); }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(ev.cron == '0 0 * * *' ? each(env, morning) : setup(env).then(() => each(env, soon))); }
};
