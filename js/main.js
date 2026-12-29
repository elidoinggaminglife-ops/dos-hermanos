import { LUGAR, MENU } from './taqueria.js';
import { TEXTOS } from './textos.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const PLACE = 'ChIJN1SlMlMTAIkRHNaPWjB7n1s', FTID = '0x8900135332a55437:0x5b9f7b305a8fd61c';
const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const load = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

// ---------- the taco people build ----------
const pick = { meat: 'asada', veg: 'todo', salsa: 'verde' };
const SETS = { meat: ['asada', 'pastor', 'cabeza', 'pollo'], veg: ['todo', 'sinCebolla', 'sinCilantro', 'sola'], salsa: ['roja', 'verde'] };
let taco = null;
for (const box of $$('.elige')) {
  const set = box.dataset.set;
  box.innerHTML = SETS[set].map((k) => `<button type="button" data-k="${k}"><b data-t="${k}"></b><span data-t="${k}D"></span></button>`).join('');
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pick[set] = b.dataset.k; choose(); });
}
function choose() {
  for (const box of $$('.elige')) $$('button', box).forEach((b) => b.setAttribute('aria-pressed', pick[box.dataset.set] === b.dataset.k));
  taco?.choose({ meat: pick.meat, onion: +/todo|sinCilantro/.test(pick.veg), cil: +/todo|sinCebolla/.test(pick.veg), salsa: pick.salsa });
  recap(); wake();
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
function recap() { $('#resumen').textContent = fill(T.recap, { m: T[pick.meat], v: T['r' + cap(pick.veg)], s: T['r' + cap(pick.salsa)] }); }

// ---------- language ----------
const asked = new URLSearchParams(location.search).get('lang') || load('hermanos-idioma') || (navigator.language || '').slice(0, 2);
let lang = asked === 'es' ? 'es' : 'en', T = TEXTOS[lang];
function speak(to) {
  lang = to; T = TEXTOS[to]; const i = to === 'es' ? 1 : 0;
  document.documentElement.lang = to; document.title = T.title; $('meta[name=description]').content = T.desc;
  $('#carta').innerHTML = MENU.map((g) => `<section class="grupo"><img src="${g.foto}" alt="${g.alt[i]}" width="1000" height="860" loading="lazy" decoding="async"><div><h3>${g.t[i]}</h3><ul>${g.items.map((d) => `<li><strong lang="es">${d.n}</strong>${d.price ? `<em>${d.price}</em>` : ''}<span>${d.d[i]}</span></li>`).join('')}</ul></div></section>`).join('');
  $$('[data-t]').forEach((e) => { e.textContent = T[e.dataset.t]; });
  $$('[data-t-label]').forEach((e) => e.setAttribute('aria-label', T[e.dataset.tLabel]));
  $$('.elige').forEach((e) => e.setAttribute('aria-label', T[e.dataset.set + 'Q']));
  $$('.idioma button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === to));
  recap(); hours(); mapa(); measure();
}
$$('.idioma button').forEach((b) => b.addEventListener('click', () => { if (b.dataset.lang === lang) return; save('hermanos-idioma', b.dataset.lang); speak(b.dataset.lang); }));

// ---------- restaurant details ----------
const out = (e, href) => { e.href = href; e.target = '_blank'; e.rel = 'noopener'; };
$$('[data-phone]').forEach((e) => { e.textContent = LUGAR.phone; });
$$('[data-tel]').forEach((e) => { e.href = 'tel:+1' + LUGAR.phone.replace(/\D/g, ''); });
$$('[data-address]').forEach((e) => { e.textContent = LUGAR.address[e.dataset.address]; });
$$('[data-dir]').forEach((e) => out(e, `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('Taquería Dos Hermanos, ' + LUGAR.address.join(', '))}&destination_place_id=${PLACE}`));
$$('[data-reviews]').forEach((e) => out(e, `https://search.google.com/local/reviews?placeid=${PLACE}`));
const clock = (h) => `${Math.floor(h) % 12 || 12}${h % 1 ? ':' + String(Math.round((h % 1) * 60)).padStart(2, '0') : ''} ${h % 24 < 12 ? 'AM' : 'PM'}`;
// What day and time it is in Conway, wherever the visitor is.
function conway(add = 0) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const d = new Date(Date.UTC(+p.year, p.month - 1, +p.day + add)), key = d.toISOString().slice(0, 10), day = d.getUTCDay();
  return { key, day, now: +p.hour + p.minute / 60, span: key in LUGAR.special ? LUGAR.special[key] : LUGAR.hours[day] };
}
function hours() {
  const t = conway(), open = t.span && t.now >= t.span[0] && t.now < t.span[1]; let say;
  if (open) say = fill(T.openUntil, { t: clock(t.span[1]) });
  else if (t.span && t.now < t.span[0]) say = fill(T.opensAt, { t: clock(t.span[0]) });
  else for (let i = 1; i < 8 && !say; i++) { const n = conway(i); if (n.span) say = fill(T.opensNext, { d: T.days[n.day], t: clock(n.span[0]) }); }
  $('#abierto').textContent = say; $('#abierto').classList.toggle('si', !!open);
  $('#horario').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => { const s = d === t.day ? t.span : LUGAR.hours[d]; return `<div${d === t.day ? ' class="hoy"' : ''}><dt>${cap(T.days[d])}</dt><dd>${s ? `${clock(s[0])} ${T.to} ${clock(s[1])}` : T.closed}</dd></div>`; }).join('');
  $('#google').textContent = fill(T.reviews, { s: LUGAR.rating.score, n: LUGAR.rating.count });
}
setInterval(hours, 60000);
function mapa() {
  const f = $('#mapa iframe'); f.title = T.mapTitle;
  const u = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3300!2d-79.0194748!3d33.7588497!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s${encodeURIComponent(FTID)}!2sTaquer%C3%ADa%20Dos%20Hermanos!5e0!3m2!1s${lang}!2sus!4v1767000000000!5m2!1s${lang}!2sus`;
  if (f.src !== u) f.src = u;
}
addEventListener('securitypolicyviolation', (e) => { if (/google/.test(e.blockedURI)) $('#mapa').classList.add('sin'); });

// ---------- scrolling ----------
const canvas = $('#taco'), fondo = $('#fondo'), hint = $('.baja'), steps = $$('.paso'), os = $$('#inicio .o');
const RED = [196, 40, 27], COLORS = [RED, [184, 64, 12], [22, 92, 54], null, [245, 184, 46]], ROJA = [132, 18, 14], VERDE = [79, 107, 14];
let L = {}, cur = [0, 0, 0, 0, 0], tone = 1, last = 0, asleep = true, slow = 0, dpr = Math.min(devicePixelRatio || 1, 2), W = 0, H = 0;
function measure() {
  const y = (e) => { let t = 0; while (e) { t += e.offsetTop; e = e.offsetParent; } return t; };
  L = { tops: steps.map(y), menu: y($('#menu')), vh: innerHeight, os: os.map((o) => { const r = o.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, r: r.width / 2 }; }) };
  wake();
}
function sizeUp() {
  const w = document.documentElement.clientWidth, h = canvas.clientHeight; // clientHeight stays put when a phone's address bar slides away
  if (w === W && h === H) return; W = w; H = h; taco?.size(w, h, dpr); measure();
}
// How far each step has played, straight from the scroll position.
function targets() {
  const y = scrollY, v = L.vh, t = L.tops;
  return [clamp((y - v * 0.04) / (t[0] - v * 0.16)), clamp((y - t[0] + v * 0.12) / (v * 0.62)), clamp((y - t[1] + v * 0.12) / (v * 0.62)), clamp((y - t[2] + v * 0.12) / (v * 0.62)), clamp((y - t[3] + v * 0.05) / (v * 0.72))];
}
function wake() { if (asleep) { asleep = false; last = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  const real = now - last, dt = Math.min(0.05, real / 1000); last = now;
  const go = targets(), still = calm.matches; let moving = false;
  go.forEach((g, i) => { if (still) g = i === 0 ? +(scrollY > L.tops[0] * 0.5) : +(scrollY > L.tops[i - 1] - L.vh * 0.5); const d = g - cur[i]; if (Math.abs(d) < 0.0006 || still) cur[i] = g; else { cur[i] += d * (1 - Math.exp(-dt * 11)); moving = true; } });
  const wantTone = pick.salsa === 'verde' ? 1 : 0; if (Math.abs(wantTone - tone) > 0.004) { tone += (wantTone - tone) * (still ? 1 : 1 - Math.exp(-dt * 9)); moving = true; } else tone = wantTone;
  // each colour blooms out of the plate
  const [cx, cy] = taco ? taco.center() : [70, 50], y = scrollY, v = L.vh; let a = RED, b = RED, p = 0;
  COLORS[3] = ROJA.map((c, i) => c + (VERDE[i] - c) * tone);
  L.tops.forEach((t, i) => { const q = clamp((y - t + v * 0.62) / (v * 0.56)); if (q > 0) { a = COLORS[i]; b = COLORS[i + 1]; p = q; } });
  const rgb = (c) => `rgb(${c.map(Math.round)})`, far = Math.hypot(Math.max(cx, 100 - cx) * W, Math.max(cy, 100 - cy) * H) / 100 + 4, r = far * (still ? +(p > 0.5) : p * p * (3 - 2 * p));
  fondo.style.background = r <= 0 ? rgb(a) : r >= far ? rgb(b) : `radial-gradient(circle at ${cx}% ${cy}%, ${rgb(b)} ${r - 1}px, ${rgb(a)} ${r + 1}px)`;
  const see = clamp(1 - y / (v * 0.16)); hint.style.opacity = see; hint.style.visibility = see ? '' : 'hidden'; // the hint bows out as soon as it has been followed
  document.body.classList.toggle('claro', y > L.tops[3] - v * 0.36 && y < L.menu - 60);
  if (taco && !taco.lost) {
    const up = Math.max(0, y - (L.menu - v)), gone = up > H * 1.02; canvas.style.visibility = gone ? 'hidden' : ''; canvas.style.transform = up ? `translateY(${-up}px)` : '';
    if (!gone) {
      taco.frame({ os: L.os.map((o) => ({ x: o.x, y: o.y - y, r: o.r })), land: cur[0], meat: cur[1], veg: cur[2], salsa: cur[3], eat: cur[4], dt, still });
      if (!window.KEEP3D && moving) { // slower phones get a slightly softer picture instead of a stutter
        if (real > 34) slow++; else slow = Math.max(0, slow - 0.5);
        if (slow > 14) { slow = 0; if (dpr > 1) { dpr = Math.max(1, dpr * 0.78); taco.size(W, H, dpr); } else if (real > 260) flat(); }
      }
    }
  }
  if (moving || now < settle) requestAnimationFrame(tick); else asleep = true;
}
let settle = 0; // keep drawing a little after a choice, so colours can finish changing
const poke = () => { settle = performance.now() + 900; wake(); };
addEventListener('scroll', wake, { passive: true });
document.addEventListener('click', (e) => { if (e.target.closest('.elige')) poke(); });
new ResizeObserver(() => { sizeUp(); measure(); }).observe(document.body); addEventListener('resize', sizeUp);
document.fonts?.ready.then(measure);
function flat() { taco = null; document.body.classList.remove('tres'); document.body.classList.add('plano'); }

// ---------- which part the menu points to ----------
const links = $$('#nav nav a'), spots = { carne: 0, verdura: 0, salsa: 0, provecho: 0, menu: 1, visita: 2 };
const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((l, i) => (i === spots[e.target.id] ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'))); }), { rootMargin: '-45% 0px -54% 0px' });
$$('main > section').forEach((s) => spy.observe(s));

speak(lang); choose(); sizeUp();
document.body.classList.add('lista');
import('./taco.js').then(async ({ createTaco }) => {
  try { taco = createTaco(canvas, new URL('..', import.meta.url).href); } catch { return flat(); }
  W = 0; sizeUp(); choose(); await new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = new URL('../images/tortilla.webp', import.meta.url).href; });
  document.body.classList.add('tres'); poke();
}).catch(flat);
