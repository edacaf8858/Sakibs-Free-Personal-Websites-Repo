/* Pick a Door: the small engine every site shares.
   You never need to edit this file. Your words live in me.js. */
(() => {
  const K = (window.Kit = {});
  const root = document.documentElement;
  const mq = q => matchMedia(q).matches;
  K.calm = mq('(prefers-reduced-motion: reduce)');
  K.touch = mq('(pointer: coarse)');
  K.framed = window.parent !== window;

  /* ---------- small maths ---------- */
  K.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  K.lerp = (a, b, t) => a + (b - a) * t;
  K.ease = t => t * t * (3 - 2 * t);
  K.span = (v, a, b) => K.clamp((v - a) / (b - a)); // where v sits between a and b, 0 to 1
  K.dwell = (x, hold = 0.5) => { // slides from stop to stop, resting at each one
    const i = Math.floor(x), f = x - i;
    return i + K.ease(K.span(f, hold / 2, 1 - hold / 2));
  };
  K.seed = s => { // the same words always give the same picture
    let a = 2166136261;
    for (const c of String(s)) a = Math.imul(a ^ c.codePointAt(0), 16777619);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  K.mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(K.lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
  const lum = h => { const [r, g, b] = rgb(h).map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  K.ramp = (stops, t) => { // stops: [[0,'#..'],[.5,'#..'],[1,'#..']]
    let i = 1;
    while (i < stops.length - 1 && t > stops[i][0]) i++;
    return K.mix(stops[i - 1][1], stops[i][1], K.span(t, stops[i - 1][0], stops[i][0]));
  };

  /* ---------- building the page: text is always text, never markup ---------- */
  const put = (e, kids) => { for (const k of kids.flat(9)) if (k != null && k !== false && k !== '') e.append(k.nodeType ? k : String(k)); return e; };
  const set = (e, p) => {
    for (const [k, v] of Object.entries(p || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
      else e.setAttribute(k, v === true ? '' : v);
    }
    return e;
  };
  K.h = (tag, props, ...kids) => put(set(document.createElement(tag), props), kids);
  K.s = (tag, props, ...kids) => put(set(document.createElementNS('http://www.w3.org/2000/svg', tag), props), kids);
  K.$ = (q, e = document) => e.querySelector(q);
  K.link = (l, props) => l && l.url ? K.h('a', { href: l.url, ...(/^https?:/.test(l.url) ? { target: '_blank', rel: 'noopener' } : {}), ...props }, l.label) : null;

  /* ---------- reading me.js kindly: anything can be missing ---------- */
  const str = v => (v == null || typeof v === 'object' ? '' : String(v).trim());
  const list = v => (Array.isArray(v) ? v : v ? [v] : []);
  const url = v => {
    v = str(v);
    if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return v;
    if (/^[^\s@/]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) return 'mailto:' + v;
    return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v) ? 'https://' + v : '';
  };
  const links = v => list(v).map(l => ({ label: str(l.label) || str(l.url), url: url(l.url) })).filter(l => l.url);
  K.tidy = raw => {
    const m = raw && typeof raw === 'object' ? raw : {};
    const name = str(m.name) || 'Your Name';
    const parts = name.split(/\s+/);
    const stops = list(m.stops).map(s => ({ kind: 'stop', when: str(s.when), where: str(s.where), title: str(s.title) || str(s.where), say: str(s.say), wins: list(s.wins).map(str).filter(Boolean), url: url(s.url) })).filter(s => s.title);
    const made = list(m.made).map(s => ({ kind: 'made', when: str(s.when), where: '', title: str(s.name), say: str(s.say), wins: [], url: url(s.url) })).filter(s => s.title);
    const ask = m.ask || {}, all = links(m.links);
    return {
      name, first: parts[0], last: parts.slice(1).join(' '),
      role: str(m.role), place: str(m.place), hello: str(m.hello), now: str(m.now), note: str(m.note),
      accent: /^#[0-9a-f]{6}$/i.test(str(m.accent)) ? str(m.accent) : '',
      links: all, stops, made, beats: [...stops, ...made],
      love: list(m.love).map(str).filter(Boolean), secrets: list(m.secrets).map(str).filter(Boolean),
      treats: [...list(m.secrets).map(str), ...list(m.love).map(l => str(l) && 'Something I love: ' + str(l))].filter(Boolean).slice(0, 8), // small things to find
      ask: { line: str(ask.line) || 'Say hello.', label: str(ask.label) || (all[0] ? all[0].label : ''), url: url(ask.url) || (all[0] ? all[0].url : '') },
    };
  };

  /* ---------- one frame loop, one smoothed scroll position ---------- */
  const jobs = [];
  let last = 0, running = false;
  K.p = 0; K.y = 0;
  const max = () => Math.max(1, root.scrollHeight - innerHeight);
  const tick = now => {
    if (!running) return;
    const t = now / 1000, dt = Math.min(0.05, last ? t - last : 0.016);
    last = t;
    const y = scrollY;
    K.y = K.calm || Math.abs(y - K.y) < 0.3 ? y : K.lerp(K.y, y, 1 - Math.pow(0.0008, dt));
    K.p = K.clamp(K.y / max());
    for (const j of jobs) j(t, dt);
    requestAnimationFrame(tick);
  };
  const run = on => { if (on && !running) { running = true; last = 0; requestAnimationFrame(tick); } else if (!on) running = false; };
  document.addEventListener('visibilitychange', () => run(!document.hidden && jobs.length > 0));
  K.frame = fn => { jobs.push(fn); run(true); };
  K.track = screens => { const e = K.h('div', { class: 'track', 'aria-hidden': 'true', style: { height: screens * 100 + 'vh' } }); document.body.append(e); return e; };
  K.goto = p => scrollTo({ top: p * max(), behavior: K.calm ? 'auto' : 'smooth' });

  K.canvas = (c, onsize, cap = 2) => { // a crisp canvas that keeps its size right
    const g = { c, x: c.getContext('2d'), w: 0, h: 0 };
    const fit = () => {
      const r = c.getBoundingClientRect(), d = Math.min(cap, devicePixelRatio || 1);
      if (Math.abs(r.width - g.w) < 1 && Math.abs(r.height - g.h) < 1) return;
      g.w = r.width; g.h = r.height; c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
      g.x.setTransform(d, 0, 0, d, 0, 0);
      onsize && onsize(g);
    };
    fit(); new ResizeObserver(fit).observe(c);
    return g;
  };
  K.mouse = fn => addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) fn(e); }, { passive: true }); // real moves only: browsers also send a made-up one at 0,0
  K.seen = (els, cb, at = 0.4) => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (io.unobserve(e.target), cb(e.target))), { threshold: at });
    [els].flat(9).forEach(e => io.observe(e));
  };
  const settle = go => { go(); document.fonts && document.fonts.ready.then(go); addEventListener('resize', go); };
  K.words = els => settle(() => els.forEach(e => { // one very long word makes its heading smaller instead of breaking
    e.style.fontSize = ''; e.style.overflowWrap = 'normal';
    const a = e.clientWidth, b = e.scrollWidth;
    if (a && b > a + 1) e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize) * a * 0.98) / b + 'px';
    e.style.overflowWrap = '';
  }));
  K.room = (e, least = 0.7) => { // a lot of text in a fixed frame: shrink it until it fits
    let z = 1; e.style.zoom = '';
    while (z > least && e.scrollHeight > e.clientHeight + 1) e.style.zoom = z -= 0.04;
  };
  K.fit = (e, big = 1) => { // makes any name, short or long, fill its line
    const up = getComputedStyle(e.parentElement); e.style.letterSpacing = (parseFloat(up.letterSpacing) / parseFloat(up.fontSize) || 0) + 'em';
    settle(() => {
      e.style.whiteSpace = 'nowrap'; e.style.display = 'inline-block'; e.style.fontSize = '100px';
      const room = e.parentElement.clientWidth - parseFloat(getComputedStyle(e.parentElement).paddingLeft) - parseFloat(getComputedStyle(e.parentElement).paddingRight);
      const size = Math.min(innerHeight * 0.3 * big, innerWidth * 0.4 * big, (100 * room * 0.985) / Math.max(1, e.offsetWidth)) + 'px';
      e.style.fontSize = size; if (e.parentElement.childNodes.length === 1) e.parentElement.style.fontSize = size;
    });
  };

  /* ---------- sound: made on the spot, off until asked for ---------- */
  const S = (K.sound = { on: false, ctx: null, subs: [] });
  S.toggle = v => {
    S.on = v == null ? !S.on : v;
    if (S.on && !S.ctx) {
      S.ctx = new (window.AudioContext || window.webkitAudioContext)();
      S.out = S.ctx.createGain(); S.out.gain.value = 0.5; S.out.connect(S.ctx.destination);
    }
    if (S.ctx) S.on ? S.ctx.resume() : S.ctx.suspend();
    S.subs.forEach(f => f(S.on));
  };
  S.tone = (f, dur = 0.3, type = 'sine', vol = 0.2, at = 0, slide = 0) => {
    if (!S.on) return;
    const t = S.ctx.currentTime + at, o = S.ctx.createOscillator(), g = S.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(S.out); o.start(t); o.stop(t + dur + 0.02);
  };
  S.noise = (dur = 0.4, vol = 0.2, freq = 1200, at = 0, type = 'lowpass') => {
    if (!S.on) return;
    const c = S.ctx, t = c.currentTime + at, n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(S.out); s.start(t);
  };
  K.chime = (n = 0) => [0, 4, 7].forEach((s, i) => S.tone(523 * 2 ** ((s + [0, 2, 4, 7, 9][n % 5]) / 12), 0.5, 'triangle', 0.12, i * 0.07));

  /* ---------- a sleepy little band: soft chords, a lazy beat, some dust ---------- */
  K.lofi = (words, { bpm = 72, low = 45, drums = 1, air = 'dust' } = {}) => {
    const R = K.seed(words), pick = a => a[Math.floor(R() * a.length)], six = 60 / bpm / 4;
    const M = [0, 4, 7, 11, 14], m = [0, 3, 7, 10, 14], d = [0, 4, 7, 10, 14];
    const song = pick([[[2, m], [7, d], [0, M], [9, m]], [[5, M], [4, m], [2, m], [0, M]], [[0, M], [9, m], [5, M], [7, d]], [[9, m], [5, M], [0, M], [4, m]]]);
    const root = low + Math.floor(R() * 5), tune = Array.from({ length: 32 }, () => (R() < 0.24 ? pick([0, 2, 4, 7, 9, 12, 14]) : null));
    const hz = n => 440 * 2 ** ((n - 69) / 12);
    let timer = 0, n = 0, next = 0, warm = null;
    const note = (f, at, dur, vol, type = 'sine') => {
      const c = S.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = f; o.detune.setValueAtTime(R() * 10 - 5, at); o.detune.linearRampToValueAtTime(R() * 16 - 8, at + dur);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g).connect(warm); o.start(at); o.stop(at + dur + 0.05);
    };
    const start = () => {
      const c = S.ctx; warm = c.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 1500; const loud = c.createGain(); loud.gain.value = 1.9; warm.connect(loud).connect(S.out);
      const len = c.sampleRate * 4, b = c.createBuffer(1, len, c.sampleRate), q = b.getChannelData(0); let v = 0; // rain, wheels, water or an old record
      for (let i = 0; i < len; i++) { v = v * 0.985 + (Math.random() * 2 - 1) * 0.06; q[i] = v * (air === 'dust' ? 0.12 : 0.5) + (Math.random() < 0.0002 ? (Math.random() - 0.5) * 0.7 : 0); }
      const a = c.createBufferSource(), g = c.createGain(); a.buffer = b; a.loop = true; g.gain.value = 0.22; a.connect(g).connect(S.out); a.start();
      next = c.currentTime + 0.1;
    };
    const play = () => {
      const c = S.ctx;
      while (next < c.currentTime + 0.25) {
        const i = n % 16, bar = Math.floor(n / 16) % 4, [deg, shape] = song[bar], at = next + (i % 4 === 2 ? six * 0.32 : 0);
        if (i === 0 || (i === 10 && bar % 2)) shape.forEach((s, k) => { note(hz(root + deg + 12 + s), at + k * 0.022, i ? 1.1 : 2.6, 0.075); note(hz(root + deg + 24 + s), at + k * 0.022, 0.5, 0.012, 'triangle'); });
        if (i === 0 || i === 7) note(hz(root + deg - 12), at, 1.1, 0.2, 'triangle');
        const t = tune[(n >> 1) % 32]; if (n % 2 === 0 && t != null && bar !== 3) note(hz(root + 24 + t), at, 0.9, 0.05, 'triangle');
        if (drums && n >= 16) { const w = at - c.currentTime; if (i === 0 || i === 7 || i === 10) S.tone(105, 0.24, 'sine', 0.34 * drums, w, 0.42); if (i === 4 || i === 12) S.noise(0.16, 0.12 * drums, 1700, w, 'bandpass'); if (i % 2 === 0) S.noise(0.04, 0.03 * drums, 7500, w, 'highpass'); }
        next += six; n++;
      }
    };
    S.subs.push(on => { clearInterval(timer); if (!on) return; if (!warm) start(); next = Math.max(next, S.ctx.currentTime + 0.05); timer = setInterval(play, 60); });
  };

  /* ---------- the quiet bar: a score, the plain facts, sound ---------- */
  const css = `body{overflow-wrap:break-word}.kit,#kit-toast,#facts{letter-spacing:normal;text-transform:none}.kit{position:fixed;z-index:60;top:max(10px,env(safe-area-inset-top));right:12px;display:flex;gap:6px;font:600 var(--kit-size,14px)/1 var(--kit-font,system-ui,sans-serif)}
.kit>*{appearance:none;border:0;margin:0;min-height:40px;padding:0 13px;border-radius:var(--kit-round,20px);background:var(--kit-bg,#111);color:var(--kit-ink,#fff);font:inherit;display:grid;place-items:center;white-space:nowrap}
.kit button{cursor:pointer}.kit button svg{display:block;width:18px;height:18px}
:focus-visible{outline:3px solid var(--kit-focus,currentColor);outline-offset:3px}
#kit-toast{position:fixed;z-index:70;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translate(-50%,30px);width:max-content;max-width:min(420px,calc(100vw - 32px));padding:13px 18px;border-radius:var(--kit-round,20px);background:var(--kit-bg,#111);color:var(--kit-ink,#fff);font:600 calc(var(--kit-size,14px) + 2px)/1.35 var(--kit-font,system-ui,sans-serif);opacity:0;transition:.35s;pointer-events:none;text-align:center;text-wrap:balance}
#kit-toast.on{opacity:1;transform:translate(-50%,0)}
#facts{border:0;padding:0;width:min(680px,100vw - 24px);height:auto;max-height:min(88vh,900px);max-height:min(88dvh,900px);border-radius:14px;background:#fff;overscroll-behavior:contain}
#facts::backdrop{background:#000a}
@media print{body>*:not(#facts){display:none!important}#facts{position:static;display:block!important;width:auto;max-height:none}}`;
  /* the facts sit in a sealed box, so a design's own headings and buttons can never reach them */
  const plain = `:host{all:initial!important;display:block!important}*{box-sizing:border-box}
.in{padding:clamp(20px,5vw,40px);color:#16161a;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;overflow-wrap:break-word;outline:0}
header{display:flex;flex-wrap:wrap-reverse;justify-content:flex-end;gap:12px;align-items:start}header>div:first-child{flex:1 1 170px;min-width:0}header>div:last-child{display:flex;gap:6px;flex:none}
h1{font-size:32px;line-height:1.05;margin:0 0 6px;letter-spacing:-.02em}h2{font-size:18px;margin:28px 0 8px;padding-top:14px;border-top:1px solid #ddd}h3{font-size:16px;margin:0}p{margin:4px 0}.hello{font-size:18px;margin-top:14px}.note{margin-top:24px}
ol,ul{margin:0;padding:0;list-style:none}ol>li{padding:9px 0}li ul{margin:4px 0 0 18px;list-style:disc}small{font-size:14px;color:#55555e}
a{color:#0b46c9;overflow-wrap:anywhere}button{min-height:40px;padding:0 15px;border:1px solid #bbb;border-radius:20px;background:#fff;color:inherit;font:600 14px system-ui,sans-serif;cursor:pointer}
:focus-visible{outline:3px solid #0b46c9;outline-offset:3px}.in:focus-visible{outline:0}@media print{button{display:none}}`;
  const icon = d => K.s('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, K.s('path', { d }));
  const facts = me => {
    const h = K.h, row = b => h('li', null, h('h3', null, b.title), h('small', null, [b.when, b.where].filter(Boolean).join(' · ')), b.say && h('p', null, b.say), b.wins.length > 0 && h('ul', null, b.wins.map(w => h('li', null, w))), b.url && h('p', null, K.link({ url: b.url, label: b.url.replace(/^https?:\/\/(www\.)?|\/$/g, '') })));
    const part = (t, ...k) => [h('h2', null, t), ...k];
    const box = h('div'), d = h('dialog', { id: 'facts', 'aria-label': 'The plain facts' }, box), page = h('div', { class: 'in', tabindex: '-1' },
      h('header', null, h('div', null, h('h1', null, me.name), h('p', null, me.role), h('small', null, me.place)), h('div', null, !K.framed && h('button', { type: 'button', onclick: () => print() }, 'Print'), h('button', { type: 'button', onclick: () => d.close() }, 'Close'))),
      me.hello && h('p', { class: 'hello' }, me.hello),
      me.now && part('Now', h('p', null, me.now)),
      me.stops.length > 0 && part('The path so far', h('ol', null, me.stops.map(row))),
      me.made.length > 0 && part('Things I made', h('ol', null, me.made.map(row))),
      me.love.length > 0 && part('Things I love', h('p', null, me.love.join(', '))),
      part('Get in touch', h('p', null, me.ask.line), h('ul', null, [me.ask.url && !me.links.some(l => l.url === me.ask.url) && me.ask, ...me.links].filter(Boolean).map(l => h('li', null, K.link(l), /^mailto:/.test(l.url) && l.label.indexOf('@') < 0 && ' ' + l.url.slice(7))))),
      me.note && h('p', { class: 'note' }, h('small', null, me.note)));
    box.attachShadow({ mode: 'open' }).append(h('style', null, plain), page);
    d.openUp = () => { d.showModal(); d.scrollTop = 0; page.focus({ preventScroll: true }); };
    d.addEventListener('click', e => e.target === d && d.close());
    document.body.append(d);
    return d;
  };
  let bar, score, toast, toastT, goal = 0, word = '';
  const got = new Set();
  K.found = got;
  K.quest = (total, w) => { goal = total; word = w; draw(); };
  const draw = () => {
    if (!goal) return;
    if (!score) { score = K.h('span', { role: 'status' }); bar.prepend(score); }
    score.textContent = `${got.size} of ${goal} ${word}`;
  };
  K.find = id => { // returns true the first time; fires the finale when everything is found
    if (got.has(id)) return false;
    got.add(id); draw(); K.chime(got.size);
    if (got.size === goal) root.classList.add('all-found'), K.onall && K.onall();
    return true;
  };
  K.say = (text, ms = 4600) => {
    if (!text) return;
    if (!toast) { toast = K.h('div', { id: 'kit-toast', role: 'status' }); document.body.append(toast); }
    toast.textContent = text; toast.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), ms);
  };

  /* ---------- start ---------- */
  K.start = (fn, opt = {}) => {
    let done = false;
    const go = raw => {
      if (done) return; done = true;
      const me = (K.me = K.tidy(raw));
      document.title = me.name;
      if (me.accent) { // any colour works: these two keep words readable on it and in it
        let lit = me.accent; while (contrast(lit, '#26323c') < 4.5) lit = K.mix(lit, '#ffffff', 0.12);
        for (const [k, v] of [['--accent', me.accent], ['--accent-lit', lit], ['--on-accent', contrast(me.accent, '#ffffff') > 3.6 ? '#ffffff' : '#17131c']]) root.style.setProperty(k, v);
      }
      document.head.append(K.h('style', null, css));
      const d = facts(me);
      bar = K.h('nav', { class: 'kit', 'aria-label': 'Page tools' }, K.h('button', { type: 'button', onclick: () => d.openUp() }, 'Just the facts'));
      if (opt.sound) {
        const b = K.h('button', { type: 'button', 'aria-label': 'Sound', 'aria-pressed': 'false', onclick: () => S.toggle() });
        const face = on => { b.replaceChildren(icon('M4 9v6h4l5 4V5L8 9z' + (on ? 'M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12' : 'M17 9l5 6M22 9l-5 6'))); b.setAttribute('aria-pressed', on); };
        face(false); S.subs.push(face); bar.append(b);
      }
      document.body.prepend(bar);
      fn(me); K.words([...document.querySelectorAll('h2,h3')].filter(e => !d.contains(e)));
      root.classList.add('ready');
    };
    if (root.hasAttribute('data-built')) go(window.ME);
    else if (K.framed) { // inside the Pick a Door page: it hands over the words to show
      addEventListener('message', e => e.source === parent && e.data && e.data.door === 'me' && go(e.data.me));
      parent.postMessage({ door: 'ready' }, '*');
      if (!/[?&]wait/.test(location.search)) setTimeout(() => go(window.ME), 1500);
    } else go(window.ME);
  };
})();
