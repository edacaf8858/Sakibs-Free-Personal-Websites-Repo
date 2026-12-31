/* A whole website in one link. The words sit after the #, a part that browsers never send to a server.
   Two kinds:  #lens?name=Your+Name&stop=2015~City~School~What+I+did...      easy for an AI to write by hand
               w/#lens~d3Zy...                                             the same words packed small, for sharing */
window.Words = (() => {
  const HOME = 'https://edacaf8858.github.io/Sakibs-Free-Personal-Websites-Repo/';
  const IDS = 'engraved both-sides still meridian dial lens inscription weight relief depth deep-dive midnight issue-one in-bloom pixel-quest side-a rare-pulls open-road small-museum pop-up say-more one-line shadow-play up-late slow-train koi-pond ask vista rooms current'.split(' ');
  const design = d => { const k = s => String(s || '').toLowerCase().replace(/[^a-z]/g, ''); return IDS.find(i => k(i) === k(d)) || 'relief'; };
  const LISTS = { stops: ['when', 'where', 'title', 'say', 'url'], made: ['name', 'say', 'url'], links: ['label', 'url'] };
  const str = v => (v == null || typeof v === 'object' ? '' : String(v).trim().slice(0, 1200));
  const arr = v => (Array.isArray(v) ? v : v ? [v] : []);
  const clean = x => { // keep only the fields the sites know, and only plain text
    const o = {}; x = x && typeof x === 'object' ? x : {};
    for (const k of ['name', 'role', 'place', 'hello', 'now', 'accent']) o[k] = str(x[k]); if (!/^#[0-9a-f]{6}$/i.test(o.accent)) o.accent = '';
    for (const [k, f] of Object.entries(LISTS)) o[k] = arr(x[k]).filter(i => i && typeof i === 'object').slice(0, 24).map(i => { const q = {}; for (const n of f) q[n] = str(i[n]); if (k === 'stops' && Array.isArray(i.at) && i.at.length === 2 && i.at.every(n => Number.isFinite(n)) && i.at.some(n => n)) q.at = i.at; if (k === 'stops') q.wins = arr(i.wins).map(str).filter(Boolean).slice(0, 8); return q; });
    for (const k of ['love', 'secrets']) o[k] = arr(x[k]).map(str).filter(Boolean).slice(0, 12);
    const a = x.ask || {}; o.ask = { line: str(a.line), label: str(a.label), url: str(a.url) }; o.note = str(x.note);
    return o;
  };
  const tidy = o => { // leave out what is empty, so the file stays small
    const q = {}; for (const [k, v] of Object.entries(o)) { if (k === 'at') q[k] = v; else if (Array.isArray(v)) { const l = v.map(i => (typeof i === 'string' ? i : tidy(i))).filter(i => (typeof i === 'string' ? i : Object.keys(i).length)); if (l.length) q[k] = l; } else if (v && typeof v === 'object') { const t = tidy(v); if (Object.keys(t).length) q[k] = t; } else if (v) q[k] = v; } return q;
  };

  /* ---------- the kind an AI writes: forgiving, because nobody checks it ---------- */
  const KEYS = 'name|role|place|hello|now|accent|stops?|made|love|secrets?|links?|ask';
  const once = s => s.replace(/(%[0-9a-f]{2})+/gi, m => { try { return decodeURIComponent(m); } catch { return m; } });
  const text = s => { s = once(s.replace(/\+/g, ' ')); if (/%(20|2[0-9a-f]|C[23]|E2)/i.test(s)) s = once(s).replace(/\+/g, ' '); return s.replace(/\s+/g, ' ').trim(); };
  const parts = s => (s.includes('~') || !/\||%7C/i.test(s) ? s.split(/~|%7E/i) : s.split(/\||%7C/i)).map(text).map(t => (/^[-\u2013\u2014]$/.test(t) ? '' : t)); // a lone dash means: not known
  const isUrl = s => /^(https?:\/\/|mailto:)\S+$/i.test(s) || /^[^\s@/]+@[^\s@]+\.[a-z]{2,}$/i.test(s) || /^[\w-]+(\.[\w-]+)*\.[a-z]{2,}(\/\S*)?$/i.test(s);
  const sure = s => /^(https?:\/\/|mailto:|www\.)\S+$/i.test(s) || (isUrl(s) && s.includes('/'));
  const take = (l, from) => { l.forEach((s, n) => { const u = s.replace(/[.,;]+$/, ''); if (u !== s && isUrl(u) && (sure(u) || n === l.length - 1)) l[n] = u; }); let i = l.map(sure).lastIndexOf(true); if (i < 0 && from != null && l.length > from && isUrl(l[l.length - 1])) i = l.length - 1; return i < 0 ? '' : l.splice(i, 1)[0]; }; // the web address, wherever it was put. A bare Booking.com counts only where an address belongs, it may be an employer
  const loose = q => {
    const o = { stops: [], made: [], links: [], love: [], secrets: [] };
    for (const bit of q.replace(/&amp;/gi, '&').split(new RegExp(`&(?=(?:${KEYS})=)`, 'i'))) {
      const at = bit.indexOf('='); if (at < 0) continue; const k = bit.slice(0, at).toLowerCase().replace(/^(stop|secret|link)$/, '$1s'), v = bit.slice(at + 1); if (!v.trim()) continue;
      if (k === 'stops') { const l = parts(v), url = take(l), [when = '', where = '', title = '', say = '', ...wins] = l; o.stops.push({ when, where, title, say, wins, url }); }
      else if (k === 'made') { const l = parts(v), url = take(l, 1); o.made.push({ name: l[0] || url, say: l.slice(1).filter(Boolean).join(' '), url }); }
      else if (k === 'links') { const l = parts(v), url = take(l, 0); if (url) o.links.push({ label: l.find(Boolean) || url.replace(/^(https?:\/\/)?(www\.)?|\/$/g, ''), url }); }
      else if (k === 'love' || k === 'secrets') o[k].push(...parts(v).filter(Boolean));
      else if (k === 'ask') { const l = parts(v), url = take(l, 1); o.ask = { line: l[0] || '', label: l[1] || '', url }; }
      else o[k] = parts(v).filter(Boolean).join(', ');
    }
    return o;
  };
  const mend = t => { // some apps escape signs, or break one long line into many
    const l = t.replace(/\\([~_&*+#=|().!-])/g, '$1').split(/\r?\n/); for (let i = 0; i < l.length - 1; i++) {
      if (!/\/w\/|Websites-Repo|#[a-z-]+\?/i.test(l[i]) || !/(https?:|#[a-z-]+\?)\S+$/i.test(l[i])) continue; let last = l[i].length, some = false;
      while (i + 1 < l.length) { const n = l[i + 1].trim(); if (!n || /[\s`]/.test(n) || /^(https?:|#)/i.test(n) || !(/[+~&=]/.test(n) || (some && n.length < last))) break; l[i] += n; last = n.length; some = true; l.splice(i + 1, 1); }
    }
    return l.join('\n');
  };
  const read = t => { // finds a link in an address, an AI answer, or a link that a chat app has wrapped in its own
    t = mend(String(t || '')); for (let i = 0; i < 3; i++) {
      const wrap = t.match(/https?:\/\/(?:www\.)?google\.[a-z.]+\/(?:search|url)\?\S+/i); if (wrap) { try { const u = new URL(wrap[0].replace(/[)\]>]+$/, '')), q = u.searchParams.get('q') || u.searchParams.get('url'); if (q && q.includes('#')) t = q; } catch {} }
      for (const m of [...t.matchAll(new RegExp(`#/?([a-z][a-z_-]*)?/?\\?((?:${KEYS})=[^\\n\\r]*(?:[\\n\\r]+&[^\\n\\r]*)*)`, 'gi'))].reverse()) { // the last one is the newest
        let q = m[2].replace(/[\n\r]+/g, ''); if (/\+|%20/.test(q)) q = q.split(/\s/)[0]; q = q.replace(/[)\]>`*"\u201d]+$/, ''); const me = clean(loose(q)); if (me.name) return { door: design(m[1]), me }; }
      const next = once(t); if (next === t) break; t = next;
    }
    return null;
  };

  /* ---------- the packed kind ---------- */
  const through = async (bytes, kind) => { // stops early if a link unfolds into far more than a person could write
    const r = new Blob([bytes]).stream().pipeThrough(kind).getReader(), all = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > 2e5) { r.cancel().catch(() => {}); throw Error('big'); } all.push(value); }
    const out = new Uint8Array(n); let i = 0; for (const a of all) { out.set(a, i); i += a.length; } return out;
  };
  const pack = async (door, me) => {
    let b = new TextEncoder().encode(JSON.stringify(tidy(clean(me)))), k = 'j'; if (window.CompressionStream) { try { b = await through(b, new CompressionStream('deflate-raw')); k = 'd'; } catch {} }
    let s = ''; for (const c of b) s += String.fromCharCode(c); return `#${door}~${k}${btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  };
  const unpack = async hash => {
    const m = String(hash || '').match(/#([a-z][a-z-]*)(?:~|%7E)([dj])([\w-]+)/i); if (!m) return null;
    const s = atob(m[3].replace(/-/g, '+').replace(/_/g, '/')); let b = Uint8Array.from(s, c => c.charCodeAt(0)); if (m[2] === 'd') b = await through(b, new DecompressionStream('deflate-raw'));
    if (b.length > 2e5) throw Error('big'); const me = clean(JSON.parse(new TextDecoder().decode(b))); if (!me.name) throw Error('noname'); return { door: design(m[1]), me };
  };
  return { HOME, IDS, design, LISTS, str, arr, clean, tidy, read, pack, unpack };
})();
