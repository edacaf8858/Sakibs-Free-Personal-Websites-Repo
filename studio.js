/* The front page: open a door, fill in the boxes, take the site home. Nothing leaves this page unless you press a button that says so. */
{
  const $ = id => document.getElementById(id), root = document.documentElement;
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list' && k !== 'form') e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat().filter(k => k != null && k !== false)); return e; };
  const door = id => DOORS.find(d => d.id === id);
  let me = null, chosen = document.body.dataset.first || 'relief', picked = false, inside = null; // picked: you chose this design yourself
  const story = () => (me?.name ? me : window.ME); // your words once there are any, the example until then

  /* ---------- the shape of your words ---------- */
  const { LISTS, arr, clean, tidy } = Words;
  const read = text => { // finds the words in an AI answer, a me.js or a finished index.html
    if (/STEP 1\. Get to know me/.test(text)) { text = String(text).replace(/Make my personal website with Pick a Door[\s\S]*?(STEP 5\.[\s\S]*?in the same way\.|$)/g, ''); if (!Words.read(text)) throw Error('message'); } // the message itself, not the answer to it
    const link = Words.read(text); if (link) { chosen = link.door; $('pick').value = chosen; return link.me; } let t = String(text); const at = t.search(/window\.ME\s*=/); if (at >= 0) { t = t.slice(at); const end = t.search(/\};?\s*(<\/script|$)/); if (end > 0) t = t.slice(0, end + 1); }
    const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw Error('none');
    t = t.slice(a, b + 1); let o; try { o = JSON.parse(t); } catch { o = JSON.parse(t.replace(/[\u201c\u201d]/g, '"').replace(/,\s*([}\]])/g, '$1')); }
    o = clean(o); if (!o.name) throw Error('noname'); return o;
  };

  const SHAPE = `{
  "name": "", "role": "", "place": "", "hello": "", "now": "",
  "stops": [{ "when": "", "where": "", "title": "", "say": "", "wins": [""], "url": "", "at": [0, 0] }],
  "made": [{ "name": "", "say": "", "url": "" }],
  "love": [""], "secrets": [""],
  "links": [{ "label": "", "url": "" }],
  "ask": { "line": "", "label": "", "url": "" }
}`;
  const RULES = `Write the words for my personal website, from my CV and whatever else I tell you.

Rules
1. Facts only. Never invent a job, date, number, award, link or memory. If something is missing, leave it out.
2. First person, short plain words, the way a person talks. No buzzwords. Do not use dashes as punctuation.
3. hello: one human sentence only I could say, 25 words at most. Do not start with a job title.
4. stops: 3 to 8 moments, oldest first. title: up to 5 words. say: one or two sentences, 28 words at most, about what it was like or what I learned. wins: up to 3 short facts, with numbers only if I gave them. at: latitude and longitude of the city, or leave it out.
5. made: up to 4 things I built or wrote. love: up to 5 favourites. secrets: up to 3 small, harmless, true things I told you.
6. ask: line is one friendly sentence about who should write to me, label is the button, url is my best link.
7. Leave out my phone number and home address. Use my email only if I say it is fine.`;
  const prompt = text => `${RULES}\n\nDo not ask questions. Leave empty what you do not know. Reply with only this JSON, filled in:\n${SHAPE}\n\nAbout me:\n${text}`; // for Claude inside this page
  const online = /^https?:$/.test(location.protocol) && !window.claude, home = online ? new URL('.', location.href).href : Words.HOME; // where shared links should point
  let recipe = `Read https://github.com/edacaf8858/Sakibs-Free-Personal-Websites-Repo and make my website. Follow the part of the README called For the AI.`;
  fetch('llms.txt').then(r => (r.ok ? r.text() : '')).then(t => { if (t.includes(Words.HOME)) recipe = t.replaceAll(Words.HOME, home).trim(); }).catch(() => {});
  let asked = ''; const message = text => { // with a door already picked, the AI is not asked to choose
    asked = picked ? chosen : ''; const t = picked ? recipe.replace(/STEP 2\.[\s\S]*?(?=\n\nSTEP 3)/, `STEP 2. The design is ${chosen}. I have picked it already.`).replace(/\/w\/#[a-z-]+\?/, `/w/#${chosen}?`) : recipe; return text ? `${t}\n\nABOUT ME\n${text}` : t;
  };
  const mark = n => [...$('steps').children].forEach((li, i) => li.classList.toggle('now', i === n)), title = () => { $('make').textContent = picked ? `Make ${door(chosen).name} yours` : 'Make yours'; };

  /* ---------- opening a door ---------- */
  const feed = new Set();
  addEventListener('message', e => { if (!e.data || e.data.door !== 'ready') return; for (const f of feed) if (f.contentWindow === e.source) e.source.postMessage({ door: 'me', me: tidy(clean(story())) }, '*'); });
  const load = (f, id) => { feed.add(f); f.src = `sites/${id}/index.html`; };
  const visit = $('visit'); visit.tabIndex = -1; const frame = () => { visit.querySelector('iframe')?.remove(); const d = door(inside), f = el('iframe', { title: d.name + ', the live site', allow: 'autoplay; fullscreen' }); feed.clear(); feed.add($('live')); visit.append(f); load(f, inside); $('vname').textContent = d.name; };
  const whos = () => { const own = !!me?.name; visit.classList.toggle('own', own); $('mine').hidden = own; for (const b of owner) b.hidden = !own; };
  const owner = [el('button', { type: 'button', onclick: () => { keep(); leave(); setTimeout(() => $('form').scrollIntoView({ block: 'start' }), 60); } }, 'Edit words'), el('button', { type: 'button', className: 'w', onclick: () => { keep(); bring('tip'); } }, 'Download'), el('button', { type: 'button', className: 's', onclick: () => { keep(); share('tip'); } }, 'Copy my link')];
  visit.querySelector('.bar').append(...owner); const tip = el('p', { id: 'tip', className: 'tip', role: 'status' }); visit.append(tip);
  const keep = () => { chosen = inside || chosen; $('pick').value = chosen; live(); save(); };
  const rest = () => { const f = $('live').cloneNode(); f.removeAttribute('src'); $('live').replaceWith(f); }; // one website at a time: a phone has little memory, so the small preview stops while a door is open
  const enter = id => { if (!door(id)) return; inside = id; whos(); if (!visit.open) { rest(); visit.showModal(); visit.focus(); document.documentElement.classList.add('inside'); } frame(); tip.textContent = ''; };
  const leave = () => { if (visit.open) visit.close(); };
  visit.addEventListener('close', () => { document.documentElement.classList.remove('inside'); visit.querySelector('iframe')?.remove(); live(); document.querySelectorAll('.house.open').forEach(h => h.classList.remove('open')); if (location.hash && $('pick').value) history.replaceState(null, '', location.pathname + location.search); document.querySelector(`[data-door="${inside}"]`)?.focus({ preventScroll: true }); inside = null; });
  const route = async () => { // #lens opens a design, #lens?name=... or #lens~d... opens somebody's own site
    const h = location.hash, id = h.slice(1); if (door(id)) return enter(id);
    let got = null, broken = false; try { got = (await Words.unpack(h)) || Words.read(h); } catch { broken = true; }
    if (!got) { leave(); if (broken || /[?&]name=/i.test(h)) { say('That link is cut short. Go back to your AI and copy all of it, or paste its answer here.', true); $('yours').scrollIntoView(); } return; }
    if (me?.name && me.name !== got.me.name) before = now(); me = got.me; chosen = got.door; $('pick').value = chosen; form(); live(); again();
    enter(chosen); hello();
  };
  let before = null, shown = ''; const again = () => { // one quiet line, under the title and above the boxes: start over, or undo that
    const own = !!me?.name, state = `${own} ${before && me?.name} ${before?.me.name}`; if (state === shown) return; shown = state;
    const line = own ? (before ? `The doors show the words for ${me.name}.` : 'The doors show your words now.') : before ? 'The doors show the examples again.' : '', b = (t, go) => el('button', { type: 'button', onclick: e => { const p = e.currentTarget.closest('.over'); go(); p.querySelector('button')?.focus({ preventScroll: true }); } }, t);
    document.querySelectorAll('.over').forEach(p => p.replaceChildren(...[line, own && b('Start over', over), before && b(own ? `Bring back the words for ${before.me.name}` : 'Undo', back)].filter(Boolean).flatMap(x => [x, ' '])));
  };
  const put = s => { me = s.me; chosen = s.chosen; picked = s.picked; $('cv').value = s.cv; $('pick').value = chosen; title(); mark(0); say(''); say('', false, 'sent'); say('', false, 'took'); form(); live(); save(); };
  const now = () => ({ me, chosen, picked, cv: $('cv').value });
  const over = () => { before = now(); put({ me: clean({}), chosen: document.body.dataset.first || 'relief', picked: false, cv: '' }); again(); };
  const back = () => { const s = before; before = null; put(s); again(); };
  addEventListener('hashchange', route);
  document.querySelectorAll('.house').forEach(h => h.addEventListener('click', () => { h.classList.add('open'); setTimeout(() => { location.hash = h.dataset.door; if (!inside) enter(h.dataset.door); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 480); }));
  if (matchMedia('(hover: none)').matches) { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('open', e.isIntersecting)), { rootMargin: '-34% 0px -34% 0px' }); document.querySelectorAll('.house').forEach(h => io.observe(h)); } // on a phone, doors swing open as they pass the middle
  const step = n => { const i = DOORS.findIndex(d => d.id === inside); enter(DOORS[(i + n + DOORS.length) % DOORS.length].id); const at = inside; if (me?.name) Words.pack(at, me).then(h => inside === at && history.replaceState(null, '', h)); else history.replaceState(null, '', '#' + at); }; // the address always holds what you see
  $('out').onclick = leave; $('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
  $('mine').onclick = () => { chosen = inside; picked = true; $('pick').value = chosen; title(); mark(0); leave(); live(); save(); setTimeout(() => $('yours').scrollIntoView({ block: 'start' }), 60); };

  /* ---------- the boxes ---------- */
  const say = (t, bad, id = 'msg') => { $(id).textContent = t; $(id).classList.toggle('bad', !!bad); };
  let timer; const live = (wait = 0) => { clearTimeout(timer); timer = setTimeout(() => visit.open || load($('live'), chosen), wait); };
  const save = () => { try { localStorage.setItem('pick-a-door', JSON.stringify({ me, chosen })); } catch {} window.claude?.hot?.snapshot?.(() => ({ me, chosen, cv: $('cv').value })); };
  const changed = () => { save(); live(700); again(); };
  const words = t => t.trim().split(/\s+/).filter(Boolean).length;
  const box = (o, k, label, hint, big, max) => {
    const id = 'f' + (box.n = (box.n || 0) + 1), note = el('small', { textContent: hint ? ` ${hint}` : '' });
    const i = el(big ? 'textarea' : 'input', { id, value: Array.isArray(o[k]) ? o[k].join('\n') : o[k] || '', oninput: () => { o[k] = Array.isArray(o[k]) ? i.value.split('\n').map(s => s.trim()).filter(Boolean) : i.value; if (max) note.textContent = words(i.value) > max ? ` ${words(i.value)} words. ${max} or fewer reads better.` : hint ? ` ${hint}` : ''; changed(); } });
    return el('div', {}, el('label', { htmlFor: id }, label, note), i);
  };
  const FIELDS = {
    stops: ['Your stops', 'a stop', (o) => [el('div', { className: 'two' }, box(o, 'title', 'Title'), box(o, 'when', 'When'), box(o, 'where', 'Where')), box(o, 'say', 'What it was like', '', true, 30), box(o, 'wins', 'Good things that happened', '(one per line)', true), box(o, 'url', 'Link')]],
    made: ['Things you made', 'something you made', (o) => [el('div', { className: 'two' }, box(o, 'name', 'Name'), box(o, 'url', 'Link')), box(o, 'say', 'What it is', '', true, 30)]],
    links: ['Where to find you', 'a link', (o) => [el('div', { className: 'two' }, box(o, 'label', 'Label'), box(o, 'url', 'Link or email'))]],
  };
  const fresh = k => { const q = {}; for (const n of LISTS[k]) q[n] = ''; if (k === 'stops') q.wins = []; return q; };
  const group = k => {
    const [title, one, make] = FIELDS[k], items = el('div');
    const draw = focus => { items.replaceChildren(...me[k].map((o, i) => { const move = n => { me[k].splice(i, 1); me[k].splice(i + n, 0, o); draw(); changed(); }; return el('div', { className: 'item' }, make(o), el('div', { className: 'tools' }, i > 0 && el('button', { type: 'button', onclick: () => move(-1) }, 'Move up'), i < me[k].length - 1 && el('button', { type: 'button', onclick: () => move(1) }, 'Move down'), el('button', { type: 'button', onclick: () => { me[k].splice(i, 1); draw(); changed(); } }, 'Remove'))); })); if (focus) items.lastChild?.querySelector('input')?.focus(); };
    draw(); return el('details', { open: k === 'stops' && me[k].length < 4 }, el('summary', {}, title), items, el('button', { type: 'button', className: 'add', onclick: () => { me[k].push(fresh(k)); draw(true); } }, 'Add ' + one));
  };
  const form = () => {
    if (!me) me = clean({}); const col = el('input', { type: 'color', id: 'accent', value: me.accent || '#d62f62', oninput: () => { me.accent = col.value; changed(); } });
    $('form').replaceChildren(el('h3', {}, 'Your words'), el('p', { className: 'hint' }, 'Everything is optional except your name. Changes show in the preview.'),
      el('div', { className: 'two' }, box(me, 'name', 'Name'), box(me, 'role', 'What you do'), box(me, 'place', 'Where you live')), box(me, 'hello', 'One sentence only you could say', '', true, 25), box(me, 'now', 'What you are up to now', '', true, 30),
      group('stops'), group('made'),
      el('details', { open: !me.secrets.length && !me.love.length }, el('summary', {}, 'Little things to find'), el('p', { className: 'hint' }, 'Most doors hide these for visitors to discover.'), box(me, 'secrets', 'Small true things about you', '(one per line)', true), box(me, 'love', 'Things you love', '(one per line)', true)),
      group('links'),
      el('details', { open: !me.ask.line }, el('summary', {}, 'The last line'), box(me.ask, 'line', 'Who should write to you, and why', '', true, 25), el('div', { className: 'two' }, box(me.ask, 'label', 'Button'), box(me.ask, 'url', 'Link or email'))),
      el('details', {}, el('summary', {}, 'Your colour'), el('label', { htmlFor: 'accent' }, 'Accent ', el('small', {}, '(optional, every door has its own)')), col, el('button', { type: 'button', className: 'add', onclick: () => { me.accent = ''; changed(); } }, 'Use the door\u2019s own colour')));
  };
  $('form').addEventListener('submit', e => e.preventDefault());
  const take = (o, note) => { me = o; before = null; form(); changed(); live(); say(note || `Hello ${me.name.split(' ')[0]}. Your words are in the boxes below.`); };

  /* ---------- reading a CV, on this device ---------- */
  const lib = (src, name) => (window[name] ? Promise.resolve(window[name]) : new Promise((ok, no) => document.head.append(el('script', { src, onload: () => ok(window[name]), onerror: no }))));
  const open = async f => {
    if (!f) return; const n = f.name.toLowerCase(); say('Reading ' + f.name);
    try {
      if (/\.(html|js|json)$/.test(n)) { take(read(await f.text()), 'Welcome back. Your words are in the boxes below.'); return; }
      let text = '';
      if (n.endsWith('.pdf')) { const V = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', pdf = await lib(V + 'pdf.min.js', 'pdfjsLib'); pdf.GlobalWorkerOptions.workerSrc = V + 'pdf.worker.min.js'; const d = await pdf.getDocument({ data: await f.arrayBuffer() }).promise; for (let i = 1; i <= Math.min(d.numPages, 12); i++) { const t = await (await d.getPage(i)).getTextContent(); text += t.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('') + '\n'; } }
      else if (n.endsWith('.docx')) text = (await (await lib('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js', 'mammoth')).extractRawText({ arrayBuffer: await f.arrayBuffer() })).value;
      else text = await f.text();
      text = text.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
      if (text.length < 40) { say('That file has no text I can read, it may be a picture. Attach the file in your AI chat instead, or type a few lines.', true); return; }
      $('cv').value = text.slice(0, 24000); save(); say(`Got it, ${words(text)} words. ${sampler ? 'Now let Claude write it.' : 'Now press Copy the message above. Your CV is in it.'}`);
    } catch { say('I could not read that file. Paste the text instead, or attach the file in your AI chat.', true); }
  };
  $('file').onchange = e => { open(e.target.files[0]); e.target.value = ''; };
  for (const [t, on] of [['dragover', 1], ['dragleave', 0], ['drop', 0]]) $('drop').addEventListener(t, e => { e.preventDefault(); $('drop').classList.toggle('on', !!on); if (t === 'drop') open(e.dataTransfer.files[0]); });

  /* ---------- asking an AI: here if this page can, in any chat if not ---------- */
  let sampler = null, saver = null; const use = n => (window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
  use('sample').then(s => { if (!s) return; sampler = s; $('ask').hidden = false; $('start').open = true; });
  use('downloads').then(d => { saver = d; });
  $('ask').onclick = async () => {
    const text = $('cv').value.trim(); if (words(text) < 6) { say('Add your CV or a few lines first.', true); $('cv').focus(); return; }
    $('ask').disabled = true; say('Claude is writing. This takes a little while.');
    try { const o = clean(await sampler.json(prompt(text))); if (!o.name) o.name = 'Your Name'; take(o, 'Done. Read every line, then fix anything that is not quite you.'); }
    catch (e) { if (e?.code === 'not_granted') { $('ask').hidden = true; say('No problem. Copy the message above and use any AI chat instead.'); } else say(e?.code === 'rate_limited' ? 'Claude needs a short break. Try again in a few minutes, or copy the message above.' : 'That did not work. Try once more, or copy the message above.', true); }
    $('ask').disabled = false;
  };
  const copy = async (t, done, id) => { try { await navigator.clipboard.writeText(t); say(done, false, id); } catch { const a = el('textarea', { value: t }); document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); say(ok ? done : 'Your browser would not let me copy.', !ok, id); } };
  let away = false; const own = () => $('cv').value.trim();
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => { await copy(message(own()), own() ? 'Copied, with your story in it. Now open your AI and paste it there.' : 'Copied. Now open your AI, paste it there and add your CV.', b.dataset.copy || 'sent'); mark(1); }));
  document.querySelectorAll('[data-ai]').forEach(a => a.addEventListener('click', () => { const t = message(own()); copy(t, `The message is copied and ${a.textContent} is open. Paste it there${own() ? '' : ' and add your CV'}, then come back with the answer.`, 'sent'); if (a.dataset.ai) a.href = own() ? a.dataset.to : a.dataset.ai + encodeURIComponent(t); mark(2); away = true; }));
  document.addEventListener('visibilitychange', () => { if (document.hidden || !away) return; away = false; say('Welcome back. Copied the answer? Press Paste the answer.', false, 'sent'); mark(2); $('paste').scrollIntoView({ block: 'center' }); });
  const share = async id => { if (!me?.name) { say('Add your name first, in the boxes.', true, id); return; } await copy(new URL('w/' + (await Words.pack(chosen, me)), home).href, 'Copied. Anyone who opens this link sees your website. Changed something later? Copy it again.', id); };
  $('share') && ($('share').onclick = () => share('took'));
  const hello = () => { tip.textContent = `This is your website, ${me.name.split(' ')[0]}. The arrows try other designs. When you like it, press Copy my link and share that.`; };
  const land = t => { // an answer came back: open it, or say what is wrong with it
    const was = chosen; try { const m = read(t); if (picked && was !== asked) chosen = was; $('pick').value = chosen; take(m); $('answer').value = ''; say('', false, 'sent'); mark(2); enter(chosen); hello(); return true; }
    catch (x) { say(x.message === 'message' ? 'That is the message for your AI. Send it there first, then copy what it writes back.' : x.message === 'noname' ? 'There is no name in that answer. Check that all of it was copied.' : 'I could not find a website in that. Copy the whole answer from your AI, the long line included.', true, 'sent'); return false; }
  };
  $('put').onclick = async () => {
    let t = ''; try { t = await navigator.clipboard.readText(); } catch { $('answer').focus(); say(matchMedia('(hover: none)').matches ? 'Hold your finger on the box, then choose Paste.' : 'Now press Ctrl and V together. On a Mac, Command and V.', false, 'sent'); return; }
    if (t.trim()) land(t); else say('Nothing is copied yet. Copy the answer from your AI first.', true, 'sent');
  };
  $('answer').oninput = e => { const t = e.target.value; if (t.trim().length > 24 && !land(t)) e.target.select(); }; // selected, so the next paste replaces it
  document.addEventListener('paste', e => { if (visit.open || e.target.closest?.('input, textarea')) return; const t = e.clipboardData?.getData('text') || ''; if (t.trim()) { $('paste').scrollIntoView({ block: 'center' }); land(t); } }); // anywhere on the page will do

  /* ---------- one file with everything inside (make.py does the same) ---------- */
  const get = async (u, bin) => { const q = await fetch(u); if (!q.ok) throw Error(u); return bin ? q.blob() : q.text(); };
  const b64 = b => new Promise(ok => { const q = new FileReader(); q.onload = () => ok(q.result.split(',')[1]); q.readAsDataURL(b); });
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const plain = o => [`<h1>${esc(o.name)}</h1>`, o.role && `<p>${esc(o.role)}</p>`, o.hello && `<p>${esc(o.hello)}</p>`, ...arr(o.stops).map(q => `<h2>${esc(q.title || q.where || '')}</h2><p>${esc([q.when, q.where].filter(Boolean).join(', '))}</p><p>${esc(q.say || '')}</p>`), ...arr(o.made).map(q => `<h2>${esc(q.name || '')}</h2><p>${esc(q.say || '')}</p>`)].filter(Boolean).join('');
  const pack = async (id, o) => {
    o = tidy(clean(o)); let page = await get(`sites/${id}/index.html`); const core = page.includes('../../core.js') ? 'core.js' : 'kit.js', kit = await get(core);
    const fonts = [...new Set(page.match(/\.\.\/\.\.\/fonts\/[\w-]+\.woff2/g))]; for (const f of fonts) page = page.replaceAll(f, 'data:font/woff2;base64,' + await b64(await get(f.slice(6), true)));
    const about = o.hello || o.role || 'Personal website';
    const head = `<title>${esc(o.name)}</title>\n<meta name="description" content="${esc(about)}">\n<meta property="og:title" content="${esc(o.name)}">\n<meta property="og:description" content="${esc(about)}">\n<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${/^#[0-9a-f]{6}$/i.test(o.accent) ? o.accent : '#2b1535'}"/><text x="16" y="23" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="20" fill="#fff">${esc(o.name[0])}</text></svg>`)}">`;
    const swap = (a, b) => { if (!page.includes(a)) throw Error(a); page = page.replace(a, () => b); };
    swap('<html lang="en">', '<html lang="en" data-built>'); page = page.replace(/<title>[^<]*<\/title>/, () => head); swap('<body>', `<body>\n<noscript>${plain(o)}</noscript>`);
    swap(`<script src="../../${core}"></script>`, `<script>\n${kit.replaceAll('</script', '<\\/script')}</script>`);
    swap('<script src="../../me.js"></script>', `<script>\n/* Your words. To change them, drop this file into Pick a Door, or ask Claude to edit only this part. */\nwindow.ME = ${JSON.stringify(o, null, 1).replaceAll('<', '\\u003c')};\n</script>`);
    return page;
  };
  const bring = async id => {
    if (!me?.name) { say('Add your name first, in the boxes.', true, id); return; }
    $('take').disabled = true; say('Packing.', false, id);
    try {
      const page = await pack(chosen, me);
      if (saver) { await saver.save({ filename: 'index.html', data: page }); say('Saved as index.html. Open it to see your site.', false, id); }
      else if (window.claude) await copy(page, 'Copied the whole site. Paste it into an empty file called index.html.', id);
      else { const a = el('a', { href: URL.createObjectURL(new Blob([page], { type: 'text/html' })), download: 'index.html' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); say('Saved as index.html. Open it to see your site.', false, id); }
    } catch (e) {
      if (location.protocol === 'file:') await copy(`window.ME = ${JSON.stringify(tidy(clean(me)), null, 2)};\n`, `This page is open from your disk, so the browser will not let it pack files. Your words are copied: paste them into me.js, then run python3 make.py ${chosen}`, id);
      else say('Not saved. Press the button to try again.', true, id);
    }
    $('take').disabled = false;
  };
  $('take').onclick = () => bring('took');
  $('big').onclick = () => { location.hash = chosen; if (!inside) enter(chosen); };

  /* ---------- start ---------- */
  $('pick').append(...DOORS.map(d => el('option', { value: d.id, textContent: d.name })));
  $('pick').onchange = e => { chosen = e.target.value; picked = true; title(); live(); save(); };
  $('cv').addEventListener('input', save);
  const start = d => { try { d = d?.me ? d : JSON.parse(localStorage.getItem('pick-a-door') || '{}'); } catch { d = {}; } if (d.cv) $('cv').value = d.cv; if (door(d.chosen)) chosen = d.chosen; if (d.me?.name) { me = clean(d.me); } $('pick').value = chosen; form(); again(); feed.add($('live')); const io = new IntersectionObserver(es => es.some(e => e.isIntersecting) && (io.disconnect(), live()), { rootMargin: '300px' }); io.observe($('live')); route(); };
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
  window.PickADoor = { read, clean, tidy, pack, prompt };
}
