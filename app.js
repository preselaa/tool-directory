// Builds the whole page from tools.json. To add or change a tool, edit tools.json, not this file.
const $ = (s) => document.querySelector(s);
const ICONS = {
  chart: 'M4 19h16M7 15l4-5 3 3 5-7', check: 'M5 12.5l4.5 4.5L19 7', launch: 'M12 19V5M6 11l6-6 6 6',
  chat: 'M4 5h16v11H11l-5 4v-4H4z', play: 'M8 5l11 7-11 7z', star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.700l5.900-.8z',
  cart: 'M3 4h3l2 11h10l2-8H7M10 20h.01M17 20h.01', mail: 'M4 6h16v12H4zM4 7l8 6 8-6', money: 'M12 3v18M16.500 7.500c-1-1.500-8-2.500-8 1.300 0 3.700 8 2 8 6 0 3.700-7.500 3-8.500.7', video: 'M3 6h12v12H3zM15 11l6-4v10l-6-4', search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
};
const STATUS = { 'in use': 'use', 'being built': 'build', paused: 'pause' };
// Each login gets its own color, so you can see at a glance which tools share one.
const TAGS = ['#2b6fd6', '#c4610a', '#0b7a53', '#7a3fd0', '#b3275e', '#4d6b12'], tagColor = new Map();

const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== null && v !== false) k in n && k !== 'list' ? (n[k] = v) : n.setAttribute(k, v);
  n.append(...kids.filter((k) => k || k === 0)); return n;
};
const icon = (name, letter) => {
  if (!ICONS[name]) return el('b', { ariaHidden: 'true' }, (letter || '?')[0].toUpperCase());
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[name]); s.append(p); return s;
};
const safe = (u) => (/^https:\/\//.test(u || '') ? u : '');
const out = (href, text, props = {}) => safe(href) && el('a', { href, target: '_blank', rel: 'noopener', ...props }, text);
const color = (t) => (/^#[0-9a-f]{6}$/i.test(t.color || '') ? t.color : '#19376a');
const tile = (t) => { const s = el('span', { className: 'tile' }, icon(t.icon, t.name)); s.style.background = color(t); return s; };
const tag = (kind, name) => {
  if (!name) return el('span', {}, 'None'); const s = el('span', { className: 'tag' }, name);
  if (/^not (known|sure)/i.test(name)) { s.classList.add('unknown'); return s; }
  const key = kind + name; if (!tagColor.has(key)) tagColor.set(key, TAGS[tagColor.size % TAGS.length]); s.style.setProperty('--tag', tagColor.get(key)); return s;
};

// Pins stay on this phone or computer.
let pins = []; try { pins = JSON.parse(localStorage.getItem('pins')) || []; } catch { /* storage is off: pins last until you close the page */ }
if (!Array.isArray(pins)) pins = [];
const savePins = () => { try { localStorage.setItem('pins', JSON.stringify(pins)); } catch { /* same */ } };

// Login emails also stay on this phone or computer. They are never in the public files.
let emails = {}; try { emails = JSON.parse(localStorage.getItem('emails')) || {}; } catch { /* same */ }
const readEmails = (text) => Object.fromEntries(text.split('\n').map((l) => l.split('=')).filter((p) => p.length > 1 && p[0].trim() && p[1].trim()).map(([k, ...v]) => [k.trim().toLowerCase(), v.join('=').trim().slice(0, 120)]));
const emailOf = (t) => emails[t.name.toLowerCase()];
const showEmails = () => { $('#mails-text').value = data.tools.filter(emailOf).map((t) => `${t.name} = ${emailOf(t)}`).join('\n'); $('#mails-note').textContent = ''; $('#mails').showModal(); };

let data;
const words = (x) => [x.name, x.what, x.status, x.next, x.github_login && `github ${x.github_login}`, x.supabase_login && `supabase ${x.supabase_login}`, emails[x.name.toLowerCase()], ...(x.works_with || [])].filter(Boolean).join(' ').toLowerCase();
const hit = (x, q) => q.every((w) => words(x).includes(w));
const sorted = () => [...data.tools].sort((a, b) => pins.includes(b.name) - pins.includes(a.name));

function card(t) {
  const pinned = pins.includes(t.name), id = 't-' + t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const pic = el('div', { className: 'pic' });
  if (/^img\/[\w.-]+$/.test(t.picture || '')) pic.append(el('img', { src: t.picture, alt: `${t.name} screen with sample data`, width: 1280, height: 800, loading: 'lazy', decoding: 'async' }), el('span', { className: 'sample' }, 'Made-up sample data'));
  else pic.append(tile(t));
  const pin = el('button', { type: 'button', className: 'pin', ariaPressed: String(pinned), ariaLabel: `Pin ${t.name} to the top`, title: pinned ? 'Unpin' : 'Pin to the top' }, icon('star'));
  pin.onclick = () => { pins = pinned ? pins.filter((p) => p !== t.name) : [...pins, t.name]; savePins(); draw(); document.querySelector(`#${id} .pin`)?.focus({ preventScroll: true }); };
  const small = [out(t.code, 'Code'), out(t.supabase, 'Supabase'), out(t.keys, 'Keys page'), out(t.guide, t.guide_name || 'Setup guide')].filter(Boolean);
  for (const a of small) a.ariaLabel = `${a.textContent} for ${t.name}`;
  const row = (k, ...v) => el('div', {}, el('dt', {}, k), el('dd', {}, ...v));
  const mail = emailOf(t), see = el('button', { type: 'button', className: 'see', ariaLabel: `Show the Supabase email for ${t.name}`, onclick: showEmails }, 'Show email');
  const s = el('article', { className: 'card', id }, pic, el('div', { className: 'info' },
    el('header', {}, tile(t), el('h2', {}, t.name), el('span', { className: `status ${STATUS[(t.status || '').toLowerCase()] || ''}` }, t.status || 'No status'), pin),
    el('p', { className: 'what' }, t.what || ''),
    out(t.open, 'Open', { className: 'open', ariaLabel: `Open ${t.name}` }),
    small.length > 0 && el('p', { className: 'small' }, ...small),
    el('section', { className: 'acc', ariaLabel: 'Accounts' }, el('h3', {}, 'Accounts'), el('dl', {},
      row('GitHub', tag('g', t.github_login)), row('Supabase', tag('s', t.supabase_login), t.supabase && (mail ? el('span', { className: 'mail' }, mail) : see)),
      t.works_with?.length > 0 && row('Works with', t.works_with.join(', ') + (t.works_with_note ? ` (${t.works_with_note})` : ''))),
      out(data.logins_page, 'Which login?', { title: data.logins_help || '' })),
    t.next && el('p', { className: 'next' }, el('b', {}, 'Next step'), ' ', t.next)));
  return s;
}

function draw() {
  const q = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean), tools = sorted(), show = tools.filter((t) => hit(t, q));
  $('#dock').replaceChildren(...tools.map((t) => out(t.open, '', { className: 'app' })).map((a, i) => { a && a.append(tile(tools[i]), el('span', {}, tools[i].name)); return a; }).filter(Boolean));
  $('#tools').replaceChildren(...show.map(card));
  const stores = (data.stores || []).filter((s) => hit(s, q)), links = (data.links || []).filter((l) => hit(l, q));
  $('#stores').replaceChildren(...stores.map((s) => el('li', {}, out(s.open, s.name, { className: 'big' }), el('span', {}, s.what || ''), out(s.code, s.private ? 'Code (private)' : 'Code', { ariaLabel: `Code for ${s.name}` }))));
  $('#links').replaceChildren(...links.map((l) => el('li', {}, out(l.open, l.name))));
  $('#stores-box').hidden = !stores.length; $('#links-box').hidden = !links.length;
  const none = q.length && !show.length && !stores.length && !links.length;
  $('#note').textContent = none ? 'Nothing found. Try a tool name, like "profit", or an account, like "shopify".' : '';
}

async function start() {
  let text;
  try { const r = await fetch('tools.json', { cache: 'no-cache' }); if (!r.ok) throw 0; text = await r.text(); } catch { $('#note').textContent = 'The tool list did not load. Check your internet, then refresh.'; return; }
  try { data = JSON.parse(text); if (!Array.isArray(data.tools)) throw new Error('the "tools" list is missing'); } catch (e) { $('#note').textContent = `tools.json has a typo, so the page can't be built. Look for a missing comma or quote mark. (${e.message})`; return; }
  for (const t of data.tools) { tag('g', t.github_login); tag('s', t.supabase_login); } // fixed colors, even when pins change the order
  if (safe(data.logins_page)) $('#mails-link').href = data.logins_page;
  $('#login-help').textContent = data.logins_help || '';
  draw();
  if (location.hash.startsWith('#t-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
$('#q').oninput = () => data && draw();
addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); } });

// Add to the home screen: use the phone's own popup when there is one, else show the steps.
let ask; const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone; $('#phone').hidden = installed;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; });
addEventListener('appinstalled', () => { $('#phone').hidden = true; });
$('#phone').onclick = async () => { if (ask) { const a = ask; ask = null; a.prompt(); } else $('#how').showModal(); };
$('#my-mails').onclick = () => data && showEmails();
$('#mails-save').onclick = () => {
  const got = readEmails($('#mails-text').value), known = data.tools.filter((t) => got[t.name.toLowerCase()]);
  if (!known.length) { $('#mails-note').textContent = 'No tool names found. Each line should look like: Profit Tracker = my email'; return; }
  emails = got; try { localStorage.setItem('emails', JSON.stringify(emails)); } catch { /* same */ } draw(); $('#mails').close();
};
$('#mails-clear').onclick = () => { emails = {}; try { localStorage.removeItem('emails'); } catch { /* same */ } draw(); $('#mails').close(); };
$('#mails-close').onclick = () => $('#mails').close();
$('#mails').onclick = (e) => { if (e.target === $('#mails')) $('#mails').close(); };
$('#how').onclick = (e) => { if (e.target === $('#how')) $('#how').close(); };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
start();
