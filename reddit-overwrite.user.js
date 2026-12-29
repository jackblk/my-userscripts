// ==UserScript==
// @name         Reddit History Overwrite
// @author       https://github.com/jackblk/
// @namespace    http://tampermonkey.net/
// @version      1.2
// @updateURL    https://github.com/jackblk/my-userscripts/raw/main/reddit-overwrite.user.js
// @downloadURL  https://github.com/jackblk/my-userscripts/raw/main/reddit-overwrite.user.js
// @description  Overwrite your own Reddit comments and text posts (optionally delete them after). Crawls once, resumes any time, follows Reddit's rate limits. Old Reddit only.
// @match        https://old.reddit.com/user/*
// @match        https://www.reddit.com/user/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

/* Talks only to Reddit. Edits by default; deletes ONLY if "Also delete" is ticked.
   Progress and original text are stored in this browser; "Clear saved data" removes them. */
(() => {
  'use strict';
  // Show the button only on old Reddit, on your own profile
  const user = window.r?.config?.logged, page = location.pathname.split('/')[2] || '';
  if (!user || ![String(user).toLowerCase(), 'me'].includes(page.toLowerCase())) return;
  const open = document.createElement('a');
  open.href = '#'; open.id = 'row-open'; open.textContent = 'overwrite history';
  open.onclick = e => {
    e.preventDefault();
    const p = document.getElementById('row-panel');
    if (p) p.style.display = p.style.display === 'none' ? '' : 'none'; else main();
  };
  // Header, left of the username; floating in the corner if that spot isn't there
  const name = document.querySelector('#header-bottom-right .user');
  if (name) {
    const sep = document.createElement('span');
    sep.className = 'separator'; sep.textContent = '|';
    name.before(open, sep);
  } else {
    Object.assign(open.style, { position: 'fixed', bottom: '20px', right: '20px', zIndex: 2147483646,
      padding: '8px 12px', background: '#fff', border: '1px solid #444' });
    document.body.append(open);
  }

async function main() {
  let gap = 0;                    // no fixed delay: Reddit's rate-limit headers set the pace
  const TIMEOUT_MS = 30000, RATE_WAIT_S = 60, CHECK_EVERY = 50;
  const WORDS = ('apple river stone window garden paper yellow quiet travel button silver morning ' +
    'market pencil forest simple basket cloud orange bridge winter candle little planet music ' +
    'bottle summer kitchen rabbit gentle corner blanket ocean ticket purple ladder coffee meadow ' +
    'mirror island pocket farmer velvet lantern copper shadow engine butter valley signal').split(' ');
  // Power Delete Suite's stock lines, so items it already edited are skipped
  const PDS = [ "I love ice cream.", "I hate beer.", "My favorite color is blue.", "I enjoy reading books.", "I like to go hiking.", "My favorite movie is Inception.", "I enjoy playing video games.", "I like to travel.", "I'm learning to play the guitar.", "I enjoy cooking.", "I love listening to music.", "I enjoy watching the sunset.", "I like to explore new places.", "I find joy in reading a good book.", "I appreciate a good cup of coffee.", "I enjoy spending time with my friends.", "I like learning new things.", "I find peace in long walks.", "I enjoy the sound of rain.", "I love the smell of fresh bread.", "random string 1", "random string 2", "I like watching movies.", "I enjoy learning new languages.", "I love painting.", "I find joy in gardening.", "I like baking cookies.", "I enjoy swimming in the ocean.", "My favorite hobby is photography.", "I like playing chess.", "I enjoy going to the gym.", "I love spending time with family.", "I like riding my bike.", "I enjoy writing stories.", "My favorite sport is basketball.", "I like solving puzzles.", "I enjoy camping in the mountains.", "I love taking nature walks.", "I like listening to podcasts.", "I enjoy doing yoga.", "My favorite season is autumn.", "I like playing board games.", "I enjoy star gazing.", "I love watching documentaries.", "I like making crafts.", "I enjoy attending concerts.", "My favorite food is sushi.", "I like trying new restaurants.", "I enjoy going to the beach.", "I love practicing mindfulness.", "I like learning about history.", "I enjoy playing the piano.", "My favorite drink is tea.", "I like volunteering in my community.", "I enjoy visiting museums.", "I love taking road trips.", "I like working on DIY projects.", "I enjoy playing with my pets.", "My favorite dessert is cheesecake.", "I like listening to audiobooks.", "I enjoy doing crossword puzzles.", "I love spending time in nature.", "I like visiting art galleries.", "I enjoy attending theater plays.", "My favorite flower is the sunflower.", "I like practicing meditation.", "I enjoy cooking new recipes.", "I love exploring national parks.", "I like collecting stamps.", "I enjoy attending festivals.", "My favorite tree is the oak.", "I like gardening in my backyard.", "I enjoy learning new skills.", "I love making pottery.", "I like watching wildlife.", "I enjoy going to farmers markets.", "My favorite animal is the dolphin.", "I like playing tennis.", "I enjoy going on picnics.", "I love watching the stars.", "I like bird watching.", "I enjoy making jewelry.", "My favorite place is the mountains.", "I like trying new hobbies.", "I enjoy going on adventures.", "I love sailing on the lake.", "I like attending sports events.", "I enjoy taking dance classes.", "My favorite book is Pride and Prejudice.", "I like doing photography walks.", "I enjoy visiting historical sites.", "I love learning about astronomy.", "I like playing with children.", "I enjoy taking bubble baths.", "My favorite band is The Beatles.", "I like creating digital art.", "I enjoy practicing archery.", "I love watching animated movies.", "I like doing science experiments.", "I enjoy learning about marine life.", "My favorite snack is popcorn.", "I like building model airplanes.", "I enjoy doing tai chi.", "I love attending wine tastings.", "I like knitting scarves.", "I enjoy going to amusement parks.", "My favorite TV show is Friends.", "I like making homemade gifts.", "I enjoy exploring caves.", "I love listening to classical music.", "I like making soap.", "I enjoy trying new cuisines.", "My favorite superhero is Spider-Man.", "I like going to book clubs.", "I enjoy doing escape rooms.", "I love learning about different cultures.", "I like practicing calligraphy.", "I enjoy attending art workshops.", "My favorite fruit is mango.", "I like making candles.", "I enjoy playing frisbee.", "I love visiting botanical gardens.", "I like going to the zoo.", "I enjoy watching ballet.", "My favorite author is J.K. Rowling.", "I like practicing magic tricks.", "I enjoy rock climbing.", "I love learning about physics.", "I like doing community service.", "I enjoy making flower arrangements.", "My favorite comedian is Robin Williams.", "I like doing woodwork.", "I enjoy going on nature hikes.", "I love listening to jazz.", "I like playing with Legos.", "I enjoy attending live shows.", "My favorite instrument is the violin.", "I like learning new software.", "I enjoy doing pottery classes.", "I love participating in trivia nights.", "I like going to the planetarium.", "I enjoy learning about geology.", "My favorite holiday is Christmas.", "I like watching foreign films.", "I enjoy writing poetry.", "I love exploring abandoned places.", "I like practicing martial arts.", "I enjoy doing mindfulness exercises.", "I love learning about space exploration.", "I like going to flea markets.", "I enjoy collecting vintage items.", "My favorite painter is Van Gogh.", "I like making origami.", "I enjoy going to car shows.", "I love learning about ancient civilizations.", "I like watching magic shows.", "I enjoy doing jigsaw puzzles.", "My favorite vegetable is broccoli.", "I like attending science fairs.", "I enjoy playing card games.", "I love visiting aquariums.", "I like practicing playing drums.", "I enjoy making scrapbooks.", "My favorite poet is Robert Frost.", "I like visiting bookstores.", "I enjoy doing improv comedy.", "I love learning about psychology.", "I like attending lectures.", "I enjoy going on scenic drives.", "My favorite cuisine is Italian.", "I like creating comic strips.", "I enjoy going to the opera.", "I love watching musicals.", "I like practicing parkour.", "I enjoy learning about architecture.", "My favorite drink is hot chocolate.", "I like attending workshops.", "I enjoy playing darts.", "I love exploring forests.", "I like learning about meteorology.", "I enjoy going to the circus.", "My favorite gemstone is sapphire.", "I like practicing public speaking.", "I enjoy doing charity work.", "I love watching wildlife documentaries.", "I like learning about mythology.", "I enjoy doing metalworking.", "My favorite planet is Saturn.", "I like creating graphic designs.", "I enjoy going to comedy clubs.", "I love learning about economics.", "I like making quilts.", "I enjoy going to music festivals.", "My favorite sculpture is The Thinker.", "I like practicing yoga.", "I enjoy attending cultural festivals.", "I love learning about world history.", "I like visiting libraries.", "I enjoy doing voice acting.", "My favorite dance is the tango.", "I like making paper crafts.", "I enjoy going to food tastings.", "I love learning about anthropology.", "I like attending art exhibitions.", "I enjoy going to street fairs.", "My favorite insect is the butterfly.", "I like creating video content.", "I enjoy participating in hackathons." ];


  // ---------- timer that keeps going in background tabs (falls back to setTimeout) ----------
  let worker = null, wid = 0; const waits = new Map();
  try {
    const w = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])'])));
    w.onmessage = e => { worker = w; const f = waits.get(e.data); waits.delete(e.data); f && f(); };
    w.onerror = () => { worker = null; };
    w.postMessage([0, 0]);
  } catch {}
  const sleep = ms => new Promise(r => {
    const t = setTimeout(r, ms);
    if (worker) { const n = ++wid; waits.set(n, () => { clearTimeout(t); r(); }); worker.postMessage([n, ms]); }
  });
  const pause = async s => { for (let t = 0; t < s && !stop; t++) await sleep(1000); };

  // ---------- panel ----------
  let stop = false, busy = false, me, modhash, st = null, rate = 0;
  const el = (tag, props = {}, ...kids) => {
    const { style, ...rest } = props, n = Object.assign(document.createElement(tag), rest);
    if (style) Object.assign(n.style, style);
    n.append(...kids); return n;
  };
  const row = (...k) => el('div', { style: { margin: '8px 0' } }, ...k);
  const box = on => el('input', { type: 'checkbox', checked: on });
  const cbC = box(true), cbP = box(true), cbD = box(false);
  const file = el('input', { type: 'file', multiple: true, accept: '.csv' });
  const text = el('input', { type: 'text', placeholder: 'blank = random words', style: { width: '95%' } });
  const status = el('div', { style: { fontWeight: 'bold' } });
  const out = el('div', { style: { whiteSpace: 'pre-wrap', maxHeight: '200px', overflow: 'auto',
    background: '#f3f3f3', color: '#111', padding: '6px', marginTop: '8px' } });
  const btn = (label, fn) => el('button', { type: 'button', textContent: label, onclick: fn,
    style: { marginRight: '6px', padding: '4px 8px', cursor: 'pointer' } });
  const log = m => { out.append(`${new Date().toTimeString().slice(0, 5)} ${m}\n`); out.scrollTop = out.scrollHeight; };
  document.body.append(el('div', { id: 'row-panel', style: { position: 'fixed', top: '60px', right: '20px',
    width: '370px', zIndex: 2147483647, background: '#fff', color: '#111', border: '2px solid #444',
    borderRadius: '6px', padding: '12px', font: '13px/1.4 sans-serif' } },
    el('b', { textContent: 'Reddit History Overwrite' }),
    el('a', { textContent: 'hide', href: '#', onclick: e => { e.preventDefault(); open.click(); }, style: { float: 'right' } }),
    row(el('label', {}, cbC, ' Comments '), el('label', {}, cbP, ' Posts '),
      el('label', { style: { color: '#b00' } }, cbD, ' Also delete')),
    row('Replacement text:', text),
    row('Optional: comments.csv / posts.csv from data export', file),
    row(btn('1. Crawl', () => guard(crawl)), btn('2. Test on 3', () => guard(() => run(3))),
      btn('3. Start / Resume', () => guard(() => run(Infinity))),
      btn('Stop', () => { stop = true; log('Stopping...'); })),
    row(btn('Download backup', () => download().catch(e => log('ERROR: ' + e.message))),
      btn('Clear saved data', () => guard(clearData))),
    status, out));
  for (const c of [cbC, cbP, cbD]) c.onchange = () => show();

  async function guard(fn) {
    if (busy) return log('Already running.');
    busy = true; stop = false;
    try {
      if (navigator.locks) await navigator.locks.request('row-lock', { ifAvailable: true }, async l => {
        if (!l) return log('Another tab is already running this. Close it first.');
        await fn();
      }); else await fn();
    } catch (e) { log(stop ? 'Stopped. Progress is saved.' : 'ERROR: ' + e.message); }
    finally { busy = false; show(); }
  }

  // ---------- saved state ----------
  // list: id -> [words, needsEdit]; E = edited ids, D = deleted ids, F = failed ids, T = texts used
  const key = p => `row2-${p}-${me.toLowerCase()}`;
  const get = (p, d) => { try { return JSON.parse(localStorage.getItem(key(p))) ?? d; } catch { return d; } };
  const put = (p, v) => { try { localStorage.setItem(key(p), JSON.stringify(v)); }
    catch { throw new Error('Your browser refused to save progress (storage full or blocked).'); } };
  const load = () => { st = { list: new Map(get('list', [])), E: new Set(get('E', [])), D: new Set(get('D', [])),
    F: new Set(get('F', [])), T: get('T', []) }; };
  const save = p => put(p, [...st[p]]);
  const wanted = id => id.startsWith('t1_') ? cbC.checked : cbP.checked;
  const needsEdit = id => st.list.get(id)[1] && !st.E.has(id);
  const pending = () => [...st.list.keys()].filter(id => wanted(id) && !st.D.has(id) && (cbD.checked || needsEdit(id)))
    .sort((a, b) => st.F.has(a) - st.F.has(b));              // earlier failures go last
  function show() {
    if (!st) return;
    if (!st.list.size) { status.textContent = 'No saved list yet. Press Crawl.'; return; }
    const p = pending(), mins = rate && Math.ceil(p.length / rate);
    status.textContent = `Saved list: ${st.list.size}. Left to ${cbD.checked ? 'edit + DELETE' : 'edit'}: ${p.length}` +
      (p.length && mins ? ` (about ${mins} min)` : '');
  }

  // ---------- reddit ----------
  const slower = () => { gap = Math.min(gap * 1.5 || 500, 6000); };   // only when Reddit gives no wait time
  async function req(url, opts = {}) {
    for (let i = 0; i < 6; i++) {
      if (stop) throw new Error('stopped');
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), TIMEOUT_MS);
      try {
        const r = await fetch(url, { credentials: 'same-origin', cache: 'no-store', signal: ac.signal, ...opts });
        const h = k => parseFloat(r.headers.get(k));
        if (r.status === 429 || r.status >= 500) {
          const s = Math.min(h('retry-after') || (r.status === 429 && h('x-ratelimit-reset')) || RATE_WAIT_S, 620);
          if (r.status === 429 && !h('retry-after') && !h('x-ratelimit-reset')) slower();
          log(`Reddit said wait (${r.status}). Continuing by itself in ${Math.ceil(s)}s`);
          await pause(s); continue;
        }
        if (!r.ok) throw Object.assign(new Error(`Reddit returned ${r.status}`), { final: true });
        const j = await r.json();
        if (h('x-ratelimit-remaining') < 3 && h('x-ratelimit-reset') > 0) {
          log(`Request allowance used up. Continuing by itself in ${Math.ceil(h('x-ratelimit-reset'))}s`);
          await pause(Math.min(h('x-ratelimit-reset') + 1, 620));
        }
        return j;
      } catch (e) {
        if (e.final) throw e;
        log('No answer from Reddit, retrying in 10s'); await pause(10);
      } finally { clearTimeout(t); }
    }
    throw new Error('no usable answer after 6 tries');
  }
  async function login() {
    const d = (await req('/api/me.json')).data || {};
    if (me && d.name && d.name !== me) throw new Error('You switched accounts. Reload the page.');
    if (!d.name || !(d.modhash || window.r?.config?.modhash)) throw new Error('No login found. Open old.reddit.com, log in, and try again.');
    me = d.name; modhash = d.modhash || window.r.config.modhash;
    if (!st) load();
  }
  const post = (url, o) => req(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ ...o, uh: modhash }) });
  // Bulk lookup. Reddit refuses this for some people (e.g. 403), so nothing may depend on it.
  let infoOff = false;
  async function info(ids, each) {
    if (infoOff) return false;
    try { await lookup(ids, each); return true; }
    catch (e) {
      if (!e.final) throw e;
      infoOff = true; log(`${e.message} for bulk lookups. Carrying on without them.`);
      return false;
    }
  }
  async function lookup(ids, each) {
    for (let i = 0; i < ids.length; i += 100) {
      (await req('/api/info.json?raw_json=1&id=' + ids.slice(i, i + 100).join(','))).data.children.forEach(each);
    }
  }

  // ---------- backup (originals live in this browser's IndexedDB until you download them) ----------
  let mem = null;
  const idb = (mode, fn) => new Promise((ok, no) => {
    const q = indexedDB.open('row-backup', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('b');
    q.onerror = () => no(q.error);
    q.onsuccess = () => {
      const t = q.result.transaction('b', mode), x = fn(t.objectStore('b'));
      t.oncomplete = () => { q.result.close(); ok(x.result); };
      t.onerror = t.onabort = () => { q.result.close(); no(t.error); };
    };
  });
  const originals = async () => { if (!mem) try { mem = await idb('readonly', o => o.get(me.toLowerCase())); } catch {} return mem || []; };
  async function download() {                                  // works during a run too
    if (!me) return log('Not logged in yet.');
    const o = await originals();
    if (!o.length) return log('No backup yet. Press Crawl first.');
    const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' })),
      download: `reddit-backup-${me}.json` });
    document.body.append(a); a.click(); a.remove(); put('saved', true);
    log(`Backup file with ${o.length} originals sent to your downloads.`);
  }

  async function clearData() {
    await login();
    if (!confirm(`Remove the saved list, progress and stored originals for u/${me} from this browser? Reddit itself is not changed.`)) return;
    ['list', 'E', 'D', 'F', 'T', 'saved'].forEach(p => localStorage.removeItem(key(p)));
    await idb('readwrite', o => o.delete(me.toLowerCase()));
    mem = null; load(); log('Saved data removed.');
  }

  // ---------- crawl ----------
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const wordSet = new Set(WORDS);
  function overwritten(b) {
    b = norm(b); const w = b.split(' ');
    return PDS.includes(b) || st.T.includes(b) || b === norm(text.value) || (w.length >= 3 && w.every(x => wordSet.has(x)));
  }
  function parseCSV(s) {
    const rows = []; let r = [], f = '', q = false;
    s = s.replace(/^\uFEFF/, '');
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { r.push(f); f = ''; }
      else if (c === '\n') { r.push(f.replace(/\r$/, '')); rows.push(r); r = []; f = ''; }
      else f += c;
    }
    if (f || r.length) { r.push(f); rows.push(r); }
    return rows;
  }
  async function readFiles() {
    const ids = new Map();
    for (const f of file.files) {
      const rows = parseCSV(await f.text()), h = (rows.shift() || []).map(x => x.trim().toLowerCase()), i = h.indexOf('id');
      const kind = h.includes('title') ? 't3_' : h.includes('parent') ? 't1_' : null;
      if (i < 0 || !kind) { log(`Skipped ${f.name}: not a Reddit comments/posts export`); continue; }
      const b = h.indexOf('body'), l = h.indexOf('permalink'), ti = h.indexOf('title');
      for (const x of rows) if (/^(t[13]_)?[a-z0-9]+$/i.test(x[i] || '')) {
        const id = kind + x[i].replace(/^t[13]_/, '');
        ids.set(id, { id, title: x[ti] || '', body: x[b] || '', link: (x[l] || '').replace(/^https?:\/\/[^/]+/, '') });
      }
    }
    return [...ids.values()].filter(x => wanted(x.id));
  }
  async function crawl() {
    await login();
    log(`Crawling u/${me}. Nothing is changed in this step.`);
    const found = new Map();
    const add = t => {
      const d = t.data;
      if ((d.author || '').toLowerCase() !== me.toLowerCase()) return;
      const body = t.kind === 't1' ? d.body : d.is_self ? d.selftext : '';
      found.set(d.name, { id: d.name, title: d.title || '', body: body || '', link: d.permalink, created: d.created_utc });
    };
    for (const l of [cbC.checked && 'comments', cbP.checked && 'submitted'].filter(Boolean))
      for (const sort of ['new', 'top', 'controversial', 'hot']) {
        let after = '', n = 0;
        do {
          const d = await req(`/user/${me}/${l}.json?limit=100&raw_json=1&t=all&sort=${sort}&after=${after}`);
          d.data.children.forEach(add); n += d.data.children.length; after = d.data.after || '';
          status.textContent = `Crawling ${l} (${sort})... ${found.size} found`;
        } while (after);
        if (n < 900) break;                                    // whole history already seen
      }
    const extra = (await readFiles()).filter(x => !found.has(x.id));
    if (extra.length) {
      log(`Checking ${extra.length} more from your export...`);
      if (!await info(extra.map(x => x.id), add)) {
        // Can't see their current state: use the export's text, but never requeue something already on the list
        const fresh = extra.filter(x => !found.has(x.id) && !st.list.has(x.id));
        fresh.forEach(x => found.set(x.id, x));
        log(`Added ${fresh.length} straight from the export.`);
      }
    }
    let already = 0; const orig = [];
    for (const x of found.values()) {
      const ow = !!x.body && overwritten(x.body), need = !!x.body && x.body !== '[deleted]' && !ow;
      if (ow) already++;
      if (need) { st.E.delete(x.id); orig.push(x); }           // really still original: queue it again
      st.D.delete(x.id);                                       // still visible, so not deleted
      st.list.set(x.id, [Math.min(norm(x.body).split(' ').length, 200), need ? 1 : 0]);
    }
    ['list', 'E', 'D'].forEach(save);
    if (orig.length) {
      const all = new Map((await originals()).map(x => [x.id, x]));
      orig.forEach(x => all.set(x.id, x));
      mem = [...all.values()];
      try { await idb('readwrite', o => o.put(mem, me.toLowerCase())); log(`${mem.length} originals kept in this browser. Use Download backup to save a file.`); }
      catch { log('Could not keep the originals in this browser. Press Download backup before closing this tab.'); }
      put('saved', false);
    }
    log(`Found ${found.size}. ${already} already overwritten, skipped. List saved.`);
  }

  // ---------- edit / delete ----------
  const scramble = n => Array.from({ length: Math.max(n, 3) }, () => WORDS[Math.floor(Math.random() * WORDS.length)]).join(' ');
  async function edit(id, body) {
    for (let i = 0; i < 6; i++) {
      const j = await post('/api/editusertext', { api_type: 'json', thing_id: id, text: body });
      if (!j.json) throw new Error('unexpected reply');
      const err = j.json.errors?.[0];
      if (!err) return j.json.data?.things?.[0]?.data;
      if (err[0] !== 'RATELIMIT') throw new Error(err.slice(0, 2).join(': '));
      const m = /(\d+)\s*(minute|second|millisecond)/.exec(err[1] || '');
      const s = m ? (m[2] === 'minute' ? (+m[1] + 1) * 60 : m[2] === 'second' ? +m[1] + 2 : 2) : RATE_WAIT_S;
      if (!m) slower();
      log(`Rate limit. Continuing by itself in ${s}s`); await pause(s);
      if (stop) throw new Error('stopped');
    }
    throw new Error('still rate limited');
  }
  async function run(limit) {
    await login();
    const all = pending(), batch = all.slice(0, limit), del = cbD.checked, custom = text.value.trim();
    if (!st.list.size) return log('No saved list yet. Press Crawl first.');
    if (!batch.length) return log('Nothing left to do.');
    if (!confirm(`${del ? 'Overwrite and permanently DELETE' : 'Overwrite'} ${batch.length} item(s) on u/${me}? This can't be undone.${get('saved', true) ? '' : '\n\nYou have not downloaded the backup yet.'}`)) return;
    if (custom && !st.T.includes(norm(custom))) { st.T.push(norm(custom)); save('T'); }
    let sent = new Map(), n = 0, ok = 0, fails = 0, streak = 0, strikes = 0, next = 0, delQ = []; const t0 = Date.now();
    const pace = async () => { const w = next - Date.now(); if (w > 0) await sleep(w); next = Date.now() + gap; };
    const shown = d => {                                       // the text Reddit says it stored, if it says
      const v = d && (d.body ?? d.selftext ?? d.contentText);
      if (typeof v !== 'string') return null;
      const t = document.createElement('textarea'); t.innerHTML = v; return norm(t.value);
    };
    const good = id => { ok++; if (del) delQ.push(id); };
    // sent holds only edits whose reply didn't already prove they saved: id -> [text, reply showed other text]
    const verify = async () => {
      if (!sent.size) return;
      const chk = sent, bad = new Set(chk.keys()); sent = new Map();
      const could = await info([...chk.keys()], t => { if (norm(t.data.body ?? t.data.selftext) === norm(chk.get(t.data.name)[0])) bad.delete(t.data.name); });
      if (!could) for (const [id, v] of chk) if (!v[1]) bad.delete(id);   // no way to look: Reddit accepted it without an error
      for (const id of chk.keys()) if (!bad.has(id)) good(id);
      if (bad.size) { bad.forEach(id => { st.E.delete(id); st.F.add(id); }); save('E'); save('F'); log(`${bad.size} edits didn't save, kept on the list.`); }
    };
    const failed = (id, e) => { fails++; st.F.add(id); save('F'); log(`Skipped ${id}: ${e.message}`); };
    const flush = async () => {                                // delete only what is confirmed overwritten
      await verify();
      const q = delQ; delQ = [];
      for (const id of q) {
        if (stop) return;
        try { await pace(); await post('/api/del', { id }); st.D.add(id); save('D'); }
        catch (e) { if (stop) return; failed(id, e); }
      }
    };
    for (const id of batch) {
      if (stop) break;
      try {
        if (needsEdit(id)) {
          const body = custom || scramble(st.list.get(id)[0]);
          await pace(); const now = shown(await edit(id, body));
          st.E.add(id); save('E');
          if (now === norm(body)) good(id); else sent.set(id, [body, now !== null]);
        } else if (del) delQ.push(id);
        if (st.F.delete(id)) save('F');
        n++; streak = 0; strikes = 0;
      } catch (e) {
        if (stop) break;
        if (/refused to save/.test(e.message)) throw e;
        failed(id, e);
        if (++streak >= 5) {
          if (++strikes >= 3) { log('Reddit keeps refusing. Stopping; press Resume later.'); break; }
          streak = 0; log('5 failures in a row. Waiting 2 min, then continuing.'); await pause(120);
          if (!stop) await login();
        }
      }
      if (sent.size + delQ.length >= CHECK_EVERY) await flush();
      if (n && n % CHECK_EVERY === 0) log(`${n} / ${batch.length}`);
      if (n >= 20) rate = n / ((Date.now() - t0) / 60000);
      show();
    }
    const stopped = stop; stop = false;
    if (stopped) await verify(); else await flush();
    log(`${stopped ? 'Stopped' : 'Finished'}. ${n} processed, ${ok} edits ${infoOff ? "accepted by Reddit" : "confirmed"}, ${fails} skipped, ${pending().length} left.`);
    if (limit === 3 && !del) for (const x of await originals()) if (batch.includes(x.id)) log(location.origin + x.link);
  }

  await guard(async () => { await login();
    log(st.list.size ? `Found your saved list for u/${me}. Press Start / Resume.` : `Logged in as ${me}. Press Crawl.`); });
}
})();
