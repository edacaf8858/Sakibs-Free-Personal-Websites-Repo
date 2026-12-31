/* What the quieter sites share: your words, one smooth scroll, one pointer. Global: Page. */
(() => {
  const root = document.documentElement, P = (window.Page = {});
  P.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  P.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  P.lerp = (a, b, t) => a + (b - a) * t;
  P.ease = t => ((t = P.clamp(t)), t * t * (3 - 2 * t));
  P.$ = (q, e = document) => e.querySelector(q);
  P.all = (q, e = document) => [...e.querySelectorAll(q)];
  P.h = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k === 'style') for (const [n, x] of Object.entries(v)) e.style.setProperty(n, x); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    e.append(...kids.flat(9).filter(k => k != null && k !== false && k !== '')); return e;
  };

  /* ---------- your words, made safe to use ---------- */
  const str = v => (v == null || typeof v === 'object' ? '' : String(v).trim()), list = v => (Array.isArray(v) ? v : v ? [v] : []);
  const url = v => { v = str(v); return /^(https?:\/\/|mailto:|tel:)/i.test(v) ? v : /^[^\s@/]+@[^\s@]+\.[a-z]{2,}$/i.test(v) ? 'mailto:' + v : /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v) ? 'https://' + v : ''; };
  const NOW = new Date().getFullYear() + new Date().getMonth() / 12;
  const PART = [[/\b(early|jan|winter)/, 0.04], [/\bfeb/, 0.1], [/\bmar/, 0.18], [/\b(spring|apr)/, 0.27], [/\bmay/, 0.36], [/\bjun/, 0.43], [/\b(summer|mid|jul)/, 0.5], [/\baug/, 0.6], [/\b(autumn|fall|sep)/, 0.7], [/\boct/, 0.77], [/\bnov/, 0.85], [/\b(late|dec)/, 0.92]];
  P.span = when => { // "Summer 2023" and "2022 to now" become numbers a drawing can use
    const t = str(when).toLowerCase(), y = (t.match(/\b(19|20)\d\d\b/g) || []).map(Number); if (!y.length) return null;
    const open = /now|present|today|current/.test(t), bits = t.split(/\bto\b|[-\u2013\u2014]/), part = s => { for (const [r, v] of PART) if (r.test(s || '')) return v; return null; };
    const a = y[0] + (part(bits[0]) ?? 0), last = y[y.length - 1], b = open ? Math.max(NOW, a) : y.length > 1 ? last + (part(bits[bits.length - 1]) ?? 0.5) : part(t) != null ? a + 0.3 : y[0] + 0.98;
    return { from: a, to: Math.max(b, a + 0.2), year: y[0], end: open ? 'now' : last, open };
  };
  const tidy = m => {
    m = m && typeof m === 'object' ? m : {}; const name = str(m.name) || 'Your Name', links = list(m.links).map(l => ({ label: str(l.label) || str(l.url), url: url(l.url) })).filter(l => l.url), a = m.ask || {};
    const at = v => (Array.isArray(v) && v.length === 2 && v.every(n => isFinite(n)) && v.some(n => +n) ? v.map(Number) : null);
    const out = {
      name, words: name.split(/\s+/), role: str(m.role), place: str(m.place), hello: str(m.hello), now: str(m.now), accent: /^#[0-9a-f]{6}$/i.test(str(m.accent)) ? str(m.accent) : '',
      stops: list(m.stops).map(s => ({ when: str(s.when), where: str(s.where), title: str(s.title) || str(s.where), say: str(s.say), wins: list(s.wins).map(str).filter(Boolean), url: url(s.url), at: at(s.at), span: P.span(s.when) })).filter(s => s.title),
      made: list(m.made).map(s => ({ name: str(s.name), say: str(s.say), url: url(s.url) })).filter(s => s.name),
      love: list(m.love).map(str).filter(Boolean), more: list(m.secrets).map(str).filter(Boolean), links,
      ask: { line: str(a.line) || 'Say hello.', label: str(a.label) || (links[0] ? links[0].label : ''), url: url(a.url) || (links[0] ? links[0].url : '') },
    };
    out.ask.more = /^say hello\W*$/i.test(out.ask.line) ? '' : out.ask.line; // for pages that already say it in the heading
    const town = s => s.where.split(',')[0], towns = out.stops.map(town).filter(Boolean), twice = new Set(towns).size < towns.length; out.stops.forEach(s => { s.pin = town(s) && !(twice && s.title.length <= 16) ? town(s) : s.title; }); // one short label each: the town, or the title when a town comes up twice
    return out;
  };
  P.link = (u, label, props) => (u ? P.h('a', { href: u, ...(u.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}), ...props }, label) : label);

  /* ---------- one loop: a smoothed scroll and a smoothed pointer ---------- */
  const jobs = []; let run = false, last = 0;
  let still = 1, seenY = 0; P.rest = 1; P.settle = x => P.lerp(x, Math.round(x), P.calm ? 1 : P.rest); // when the scroll rests, a scene goes to its nearest moment
  P.y = 0; P.v = 0; P.w = innerWidth; P.hgt = innerHeight; P.t = 0;
  P.mouse = { x: -9999, y: -9999, on: 0, vx: 0, vy: 0, tx: -9999, ty: -9999, seen: false };
  const loop = now => {
    if (!run) return; const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; P.t = now / 1000;
    const y = scrollY, k = P.calm ? 1 : 1 - Math.exp(-dt * 11), was = P.y; P.y = Math.abs(y - P.y) < 0.2 ? y : P.lerp(P.y, y, k); P.v = P.lerp(P.v, (P.y - was) / Math.max(dt, 0.008), 0.25);
    still = Math.abs(y - seenY) < 0.6 ? still + dt : 0; seenY = y; P.rest = P.lerp(P.rest, still > 0.16 ? 1 : 0, 1 - Math.exp(-dt * (still > 0.16 ? 4.2 : 12)));
    const m = P.mouse, q = 1 - Math.exp(-dt * 14), mx = m.x, my = m.y; m.x = m.x < -999 ? m.tx : P.lerp(m.x, m.tx, q); m.y = m.y < -999 ? m.ty : P.lerp(m.y, m.ty, q); m.vx = mx < -999 ? 0 : (m.x - mx) / Math.max(dt, 0.008); m.vy = my < -999 ? 0 : (m.y - my) / Math.max(dt, 0.008); m.on = P.lerp(m.on, m.seen ? 1 : 0, 1 - Math.exp(-dt * 6)); if (!m.seen && m.on < 0.01) { m.x = m.y = m.tx = m.ty = -9999; }
    for (const j of jobs) j(P.t, dt); requestAnimationFrame(loop);
  };
  const go = on => { if (on && !run) { run = true; last = 0; requestAnimationFrame(loop); } else if (!on) run = false; };
  P.frame = fn => { jobs.push(fn); go(true); };
  document.addEventListener('visibilitychange', () => go(!document.hidden && jobs.length > 0));
  let px, py; const move = e => { if (e.type === 'pointermove' && e.pointerType === 'mouse' && px === undefined) { px = e.clientX; py = e.clientY; return; } P.mouse.tx = e.clientX; P.mouse.ty = e.clientY; P.mouse.seen = true; };
  addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true });
  const off = () => { P.mouse.seen = false; }; addEventListener('pointerup', e => e.pointerType !== 'mouse' && off()); addEventListener('pointercancel', off); root.addEventListener('mouseleave', off);

  const fits = []; P.resize = fn => { fits.push(fn); fn(); };
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth === P.w && Math.abs(innerHeight - P.hgt) < 130) return; P.w = innerWidth; P.hgt = innerHeight; fits.forEach(f => f()); }, 90); });
  P.follow = (secs, els) => els.forEach((t, i) => t.addEventListener('focusin', () => getComputedStyle(t).opacity * getComputedStyle(secs[i]).opacity < 0.5 && scrollTo({ top: secs[i].offsetTop, behavior: P.calm ? 'auto' : 'smooth' }))); // tabbing to a link brings its scene
  P.hold = (secs, rest, lead = 0) => { // each text keeps its place on the screen, only one taller than the screen moves
    const q = secs.map(e => ({ e, t: e.firstElementChild, hi: 0, lo: 0, y: null })); P.follow(secs, q.map(o => o.t));
    P.resize(() => q.forEach(o => { const room = innerHeight - o.t.offsetHeight - (rest ? 18 : 0); o.hi = room < 0 ? (rest ? 22 : 0) : Math.min(rest ? rest(o.t) : 0, room); o.lo = room < 0 ? room : o.hi; o.e.style.setProperty('--more', Math.max(0, -room) * 1.8 + 'px'); o.y = null; }));
    return () => q.forEach(o => { const y = Math.round(P.clamp(o.hi + o.e.offsetTop - lead * innerHeight - P.y, o.lo, o.hi) * 2) / 2; if (y !== o.y) o.t.style.top = (o.y = y) + 'px'; });
  };
  P.canvas = (c, cap = 2) => { const g = c.getContext('2d'), d = Math.min(cap, devicePixelRatio || 1), r = c.getBoundingClientRect(); c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); g.setTransform(d, 0, 0, d, 0, 0); return { g, w: r.width, h: r.height, d }; };
  P.seen = (els, cls = 'in', margin = '0px 0px -14% 0px') => { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add(cls), io.unobserve(e.target))), { rootMargin: margin }); els.forEach(e => io.observe(e)); };
  P.gl = (c, frag, names) => { // one full-screen WebGL picture, or null where there is none
    const g = c.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false }); if (!g) return null;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(o)); return null; } return o; };
    const make = f => { const p = g.createProgram(), a = sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'), b = sh(g.FRAGMENT_SHADER, f); if (!a || !b) return null; g.attachShader(p, a); g.attachShader(p, b); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = g.getUniformLocation(p, n); } return { p, u }; };
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const main = make(frag); return main && { g, make, ...main };
  };

  P.start = fn => {
    let done = false;
    const go = raw => { if (done) return; done = true; const me = (P.me = tidy(raw)); document.title = me.name; root.style.setProperty('--long', Math.max(6, ...me.name.split(/[\s-]+/).map(w => w.length + 1))); root.style.setProperty('--all', Math.max(8, me.name.length)); if (me.accent) root.style.setProperty('--accent', me.accent); (document.fonts ? Promise.race([document.fonts.ready.then(() => Promise.all([...document.fonts].map(f => f.load().catch(() => 0)))), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(() => { fn(me); root.classList.add('ready'); if (/^#\w/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }); };
    if (root.hasAttribute('data-built')) go(window.ME);
    else if (parent !== window) { addEventListener('message', e => e.source === parent && e.data && e.data.door === 'me' && go(e.data.me)); parent.postMessage({ door: 'ready' }, '*'); if (!/[?&]wait/.test(location.search)) setTimeout(() => go(window.ME), 1500); }
    else go(window.ME);
  };
})();
