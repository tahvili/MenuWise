// MenuWise prototype: screens S1–S11, hash routing, state and instrumentation.
import {
  SPICE_LEVELS, PORTION_WORDS, PORTION_LEVEL, BUDGET_MIN, BUDGET_MAX, HEAT_SCALE, HEAT_MAX,
  defaultNeeds, spiceLevel, summarize, likeCount, loosenSuggestions, dishTags,
  whyItFits, dinerStats, answerQuestion, evaluateDish, dietLabel, heat, heatVsLimit,
} from './logic.js';
import { dishArt, menuThumb, logoMark } from './art.js';

/* ---------- Helpers ---------- */

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const els = {
  app: $('#app'),
  topbar: $('#topbar'),
  main: $('#main'),
  tabbar: $('#tabbar'),
  sheet: $('#sheet'),
  toast: $('#toast'),
};

const ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z" fill="currentColor"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3 10.6 19C5.4 14.3 2 11.3 2 7.5 2 4.4 4.4 2 7.5 2c1.7 0 3.4.8 4.5 2.1C13.1 2.8 14.8 2 16.5 2 19.6 2 22 4.4 22 7.5c0 3.8-3.4 6.8-8.6 11.5z" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" fill="currentColor"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5M8 12h8M8 16h8M8 8h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5 3 10l12 2-12 2z" fill="currentColor"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" fill="currentColor"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 1 21h22zm1 15h-2v-2h2zm0-4h-2V9h2z" fill="currentColor"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8z" fill="currentColor"/></svg>',
  cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm5 13.6L15.6 17 12 13.4 8.4 17 7 15.6 10.6 12 7 8.4 8.4 7 12 10.6 15.6 7 17 8.4 13.4 12z" fill="currentColor"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21h4V9H2zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7z" fill="currentColor"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 3h-4v12h4zM2 14a2 2 0 0 0 2 2h6.3l-1 4.6v.3c0 .4.2.8.4 1.1l1.1 1 6.6-6.6c.4-.4.6-.9.6-1.4V5a2 2 0 0 0-2-2H7c-.8 0-1.5.5-1.8 1.2l-3 7.1c-.1.2-.2.5-.2.7z" fill="currentColor"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z" fill="currentColor"/></svg>',
  filter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  people: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm0 2c-3.3 0-7 1.7-7 4.5V20h14v-2.5C16 14.7 12.3 13 9 13zm7.5-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm1 2.1c1.9.6 4.5 1.8 4.5 4.4V20h-4v-2.5c0-1.7-.9-3.2-2.3-4.3.6-.1 1.2-.1 1.8-.1z" fill="currentColor"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C10 4 4 9 4 16c0 1.4.3 2.6.8 3.6C7 13 11 10 15 9c-4 2-7.4 5.6-9 11 1 .4 2.2.6 3.5.6C16 20.6 20 14 20 4z" fill="currentColor"/></svg>',
  bowl: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-2 2-2 2-4M12 7c0-2 2-2 2-4M16 7c0-2 2-2 2-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};

/* ---------- State ---------- */

const STORE_KEY = 'menuwise.v2';
let DATA = null;
let byId = {};

function freshState() {
  return {
    scanned: false,
    needs: defaultNeeds(),
    saved: [],
    compareSel: [],
    ratings: {},
    requests: {},
    heatReq: {},
    lastList: '#/picks',
    budgetV2: true,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const stored = JSON.parse(raw);
      const st = { ...freshState(), ...stored };
      // Older builds started the budget at $50. Move a budget still at that old default to the new $25 one, once.
      if (!stored.budgetV2) {
        if (st.needs && st.needs.budget === BUDGET_MAX) st.needs = { ...st.needs, budget: defaultNeeds().budget };
        st.budgetV2 = true;
      }
      return st;
    }
  } catch (_) { /* storage blocked: run in memory */ }
  return freshState();
}

let state = loadState();
const chats = {}; // per-dish chat history, kept in memory only

function persist() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { /* ignore */ }
}

/* ---------- Instrumentation (time and taps to "I'll have this") ---------- */

const metrics = { start: null, taps: 0, screens: [] };
window.MenuWiseMetrics = [];

function startTask() {
  metrics.start = performance.now();
  metrics.taps = 0;
  metrics.screens = [];
  console.info('[MenuWise] Task started: timing to "I\'ll have this".');
}

function logChoice(dish) {
  if (metrics.start == null) return;
  const seconds = Math.round((performance.now() - metrics.start) / 100) / 10;
  const entry = { dish: dish.name, seconds, taps: metrics.taps, screens: metrics.screens.length, path: metrics.screens.join(' > ') };
  window.MenuWiseMetrics.push(entry);
  console.info(`[MenuWise] Reached "I'll have this" (${dish.name}) in ${seconds} s with ${metrics.taps} taps across ${entry.screens} screens.`);
  console.table([entry]);
}

document.addEventListener('click', (e) => {
  if (metrics.start == null) return;
  if (e.target.closest('button, a, input, label, summary, select')) metrics.taps += 1;
}, true);

/* ---------- Derived data ---------- */

function current() {
  return summarize(DATA, state.needs);
}

function needsAreDefault() {
  const n = state.needs;
  return !n.diets.length && n.budget >= BUDGET_MAX && n.spice === 'any' && !n.likes.length && !n.avoids.length;
}

/** Page title with a "Filters" button showing how many filters are on. */
function titleRowHTML(h1) {
  const n = state.needs;
  const parts = [];
  if (n.diets.length) parts.push(n.diets.map((d) => dietLabel(DATA.options, d)).join(', '));
  parts.push(n.budget >= BUDGET_MAX ? 'Any budget' : `Up to $${n.budget}`);
  parts.push(n.spice === 'any' ? 'Any heat' : `${spiceLevel(n.spice).label} at most`);
  if (n.likes.length) parts.push(`With ${n.likes.join(' or ').toLowerCase()}`);
  if (n.avoids.length) parts.push(`No ${n.avoids.join(', ').toLowerCase()}`);
  const count = n.diets.length + (n.budget < BUDGET_MAX ? 1 : 0) + (n.spice !== 'any' ? 1 : 0) + n.likes.length + n.avoids.length;
  const summary = count ? `${count} on: ${parts.join(', ')}` : 'none on';
  return `<div class="title-row">
    <h1 tabindex="-1">${esc(h1)}</h1>
    <a class="filter-btn ${count ? 'on' : ''}" href="#/needs">${ICONS.filter}<span>Filters</span>${count ? `<span class="filter-count" aria-hidden="true">${count}</span>` : ''}<span class="visually-hidden">, ${esc(summary)}</span></a>
  </div>`;
}

/* ---------- Shared pieces ---------- */

function photoHTML(dish, variant = 0, { note = true } = {}) {
  const src = dish.photos && dish.photos.length ? dish.photos[variant % dish.photos.length] : null;
  if (src) {
    return `<img src="${esc(src)}" alt="Photo of ${esc(dish.name)}" loading="lazy">${note ? '<span class="img-note">Stock photo</span>' : ''}`;
  }
  return `${dishArt(dish, variant)}<span class="visually-hidden">Illustration of ${esc(dish.name)}</span>${note ? '<span class="img-note" aria-hidden="true">Sample image</span>' : ''}`;
}

const CHILI_SVG = '<path d="M15.6 5.2c2.6-.3 4.6 1.8 4.3 4.5-.7 6-6.9 11.7-14.6 12.8-1 .1-1.4-1.1-.6-1.7 4.6-3.1 6.6-7.1 7.6-10.9.6-2.4 1.4-4.4 3.3-4.7z" fill="currentColor"/><path d="M13.6 6.6c1.3-1.6 4-1.9 5.6-.5M16.4 5.3c-.2-1.5.4-2.8 1.9-3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
const BOWL_SVG = '<path d="M2.5 11.2h19v1.2c0 4.3-3.5 7.6-7.8 7.6h-3.4c-4.3 0-7.8-3.3-7.8-7.6zM9 20.6h6V22H9zM6.8 10.2c.3-2.6 2.6-4.4 5.2-4.4s4.9 1.8 5.2 4.4z" fill="currentColor"/>';

/** Four chilies; the first `level` are lit, coloured by level. Size follows font-size. */
function heatPips(level) {
  return `<span class="pips h${level}" aria-hidden="true">${[1, 2, 3, 4].map((i) => `<svg viewBox="0 0 24 24" class="${i <= level ? 'on' : ''}">${CHILI_SVG}</svg>`).join('')}</span>`;
}

/** Three bowls; the first `level` are filled (1 light, 2 regular, 3 filling). */
function bowlsHTML(level) {
  return `<span class="bowls" aria-hidden="true">${[1, 2, 3].map((i) => `<svg viewBox="0 0 24 24" class="${i <= level ? 'on' : ''}">${BOWL_SVG}</svg>`).join('')}</span>`;
}

const PORTION_NOTE = { light: 'A snack or side', regular: 'A regular meal', filling: 'A big, full meal' };

/** How to say a heat level to the server, from the restaurant's own phrases. */
function heatSay(level) {
  return (DATA.options.heatPhrases || []).find((x) => x.level === level) || null;
}

function tagsHTML(dish) {
  return `<ul class="tags">${dishTags(dish, state.needs, DATA.options)
    .map((t) => {
      if (t.kind === 'spice') {
        return `<li class="tag spice">${heatPips(t.level)}<span class="visually-hidden">Heat ${t.level} of ${HEAT_MAX}: </span>${esc(t.text)}</li>`;
      }
      if (t.kind === 'portion') {
        return `<li class="tag portion"><svg viewBox="0 0 24 24" aria-hidden="true">${BOWL_SVG}</svg>${esc(t.text)}</li>`;
      }
      if (t.kind === 'diet') return `<li class="tag diet">${ICONS.leaf}${esc(t.text)}</li>`;
      return `<li class="tag ${t.kind}">${esc(t.text)}</li>`;
    })
    .join('')}</ul>`;
}

const SOURCE_INFO = {
  menu: { label: () => 'On menu', explain: () => `Printed on ${DATA.restaurant.name}'s menu.` },
  diners: {
    label: (n) => `Diner reports (${n})`,
    explain: (n) => `Based on ${plural(n, 'diner')} who rated this dish in MenuWise.`,
  },
  estimated: {
    label: () => 'Estimated, check with server',
    explain: () => "MenuWise's best guess from similar dishes. It isn't on the menu, so check with your server.",
  },
  server: { label: () => 'Ask your server', explain: () => 'MenuWise has no information on this. Your server will know.' },
};

function srcHTML(source, n = 0) {
  const info = SOURCE_INFO[source] || SOURCE_INFO.estimated;
  const label = info.label(n);
  return `<button type="button" class="src src-${esc(source)}" data-action="explain-source" data-src="${esc(source)}" data-n="${n}" aria-label="Source: ${esc(label)}. Tap for details.">${esc(label)}</button>`;
}

/** Spice and portion facts come from diners when there are enough reports. */
function factSource(dish) {
  const stats = dinerStats(dish, state.ratings[dish.id]);
  return stats.reports >= 3 ? { src: 'diners', n: stats.reports } : { src: 'estimated', n: 0 };
}

function heartBtn(dish, extraClass = '') {
  const on = state.saved.includes(dish.id);
  return `<button type="button" class="icon-btn heart ${extraClass}" data-action="toggle-save" data-id="${dish.id}" aria-pressed="${on}" aria-label="${on ? 'Saved' : 'Save'}: ${esc(dish.name)}">${ICONS.heart}</button>`;
}

/** A compact dish row: name and price, then heat and portion on one line, then one status line. */
function rowHTML(d, status = '') {
  return `<a class="row srow" href="#/dish/${d.id}">
    <span class="thumb">${photoHTML(d, 0, { note: false })}</span>
    <span class="info">
      <span class="top"><span class="name">${esc(d.name)}</span><span class="price">$${d.price}</span></span>
      <span class="srow-meta">
        <span>${heatPips(d.spice)}<span class="visually-hidden">Heat: </span>${esc(HEAT_SCALE[d.spice].name)}</span>
        <span>${bowlsHTML(PORTION_LEVEL[d.portion])}<span class="visually-hidden">Portion: </span>${esc(PORTION_WORDS[d.portion])}</span>
      </span>
      ${status}
    </span>
  </a>`;
}

/** The status line for a row: whether the dish fits, or the first thing to check, or why it doesn't fit. */
function rowStatusHTML(ev, { fitText = 'Fits you' } = {}) {
  if (ev.status === 'fit') return `<span class="srow-status fit">${ICONS.check}${esc(fitText)}</span>`;
  if (ev.status === 'check') return `<span class="srow-status check">${esc(ev.check[0])}${ev.check.length > 1 ? ` +${ev.check.length - 1}` : ''}</span>`;
  return `<span class="srow-status out">${esc([...new Set(ev.out.map(shortReason))].join(' · '))}</span>`;
}

/** On Menu, fitting rows show the diet instead, since their section already says they fit. */
function dietStatusHTML(d) {
  const t = dishTags(d, state.needs, DATA.options)[0];
  if (t.kind === 'diet') return `<span class="srow-status diet">${ICONS.leaf}${esc(t.text)}</span>`;
  if (t.kind === 'check') return `<span class="srow-status check">${esc(t.text)}</span>`;
  return `<span class="srow-status plain">${esc(t.text)}</span>`;
}

function suggestionsHTML(action = 'apply-suggestion') {
  const sug = loosenSuggestions(DATA, state.needs).slice(0, 3);
  if (!sug.length) return '<p class="muted">Try clearing some of your choices.</p>';
  return `<div class="chips">${sug
    .map((s, i) => `<button type="button" class="chip suggest" data-action="${action}" data-i="${i}">${esc(s.label)} <span class="count">+${s.gain}</span></button>`)
    .join('')}</div>`;
}

function emptyHTML() {
  return `<div class="empty">
    <div class="icon">${ICONS.bowl}</div>
    <h2>No dishes fit all your needs</h2>
    <p>Loosen one thing to see more:</p>
    ${suggestionsHTML()}
    <p style="margin-top:16px"><a class="btn secondary" href="#/needs">Change my needs</a></p>
  </div>`;
}

/* ---------- Screens ---------- */

// S1 Start
function viewStart() {
  const preview = ['khao-soi-tofu', 'tofu-pad-thai', 'mango-sticky-rice'].map((id) => byId[id]).filter(Boolean);
  return {
    topbar: false,
    body: `<div class="start">
      <div class="hero-photo" aria-hidden="true">${photoHTML(preview[0], 0, { note: false })}</div>
      <div class="hero">
        ${logoMark(56)}
        <h1 class="brand" tabindex="-1">MenuWise</h1>
        <p class="tagline">Scan a menu to see what each dish is, how hot it is, and which ones suit you.</p>
      </div>
      <div class="actions">
        <button type="button" class="btn primary block" data-action="scan">${ICONS.camera} Scan menu</button>
        <button type="button" class="btn secondary block" data-action="scan" data-sample="1">${ICONS.doc} Use sample menu</button>
        ${state.scanned ? `<div class="start-links">
          <a class="link-btn" href="#/menu">Back to ${esc(DATA.restaurant.name)}</a>
          <button type="button" class="link-btn" data-action="reset-all">Start over</button>
        </div>` : ''}
      </div>
      <p class="fine">Prototype: scanning uses a sample menu from ${esc(DATA.restaurant.name)}, a fictional Thai restaurant.</p>
    </div>`,
  };
}

// S2 Reading menu
let readingTimer = null;
function viewReading() {
  clearTimeout(readingTimer);
  readingTimer = setTimeout(() => {
    if (location.hash === '#/reading') location.replace('#/confirm');
  }, 2000);
  return {
    title: 'Reading menu',
    pill: false,
    body: `<div class="reading">
      <div class="scan-frame">${menuThumb()}<div class="beam"></div></div>
      <div>
        <h1 tabindex="-1" style="font-size:22px">Reading menu…</h1>
        <p class="sub" aria-live="polite">Finding dishes and prices</p>
      </div>
      <div class="progress" role="progressbar" aria-label="Reading menu"><i></i></div>
    </div>`,
  };
}

// S3 Confirm what was read
function viewConfirm() {
  const sections = [...new Set(DATA.dishes.map((d) => d.section))];
  const list = sections
    .map((s) => `<li class="sec">${esc(s)}</li>${DATA.dishes
      .filter((d) => d.section === s)
      .map((d) => `<li><span>${esc(d.name)}</span><span class="leader" aria-hidden="true"></span><span class="price">$${d.price}</span></li>`)
      .join('')}`)
    .join('');
  return {
    title: 'Check the menu',
    pill: false,
    back: '#/',
    body: `<div class="screen">
      <p class="eyebrow">${esc(DATA.restaurant.name)}</p>
      <h1 tabindex="-1">We found ${DATA.dishes.length} dishes</h1>
      <p class="sub">Check the names and prices match the printed menu.</p>
      <ul class="menu-list" style="margin-top:16px" aria-label="Dishes found">${list}</ul>
    </div>
    <div class="actionbar">
      <button type="button" class="btn secondary" data-action="retake">${ICONS.camera} Retake</button>
      <button type="button" class="btn primary" data-action="confirm-menu">Looks right</button>
    </div>`,
  };
}

// S4 Your needs
function viewNeeds() {
  const n = state.needs;
  const o = DATA.options;
  const spice = SPICE_LEVELS.map((s) => {
    const h = heat(s.max);
    const any = s.id === 'any';
    return `<label for="spice-${s.id}">
        <input type="radio" name="spice" id="spice-${s.id}" value="${s.id}" ${n.spice === s.id ? 'checked' : ''}>
        ${heatPips(s.max)}
        <span class="hp-text">
          <span class="hp-name">${esc(any ? 'Any heat' : h.name)}</span>
          <span class="hp-like">${esc(any ? "Every level, up to bird's-eye chili" : h.like)}</span>
          ${any ? '' : `<span class="hp-menu">Menus often say “${esc(h.menuWord)}”</span>`}
        </span>
      </label>`;
  }).join('');

  return {
    title: 'Your needs',
    back: '#/confirm',
    tabs: true,
    body: `<div class="screen">
      <h1 tabindex="-1">What do you need?</h1>
      <p class="sub">Everything is optional. The count below updates as you go.</p>

      <fieldset class="field">
        <legend>Diet</legend>
        <div class="chips">${o.diets.map((d) => `<button type="button" class="chip" data-action="toggle-diet" data-value="${d.id}" aria-pressed="${n.diets.includes(d.id)}">${esc(d.label)}</button>`).join('')}</div>
      </fieldset>

      <div class="field">
        <label class="label" for="budget">Budget <span class="hint">per dish</span></label>
        <div class="budget-row">
          <button type="button" class="stepper" data-action="budget-step" data-step="-1" aria-label="Lower budget by $1">−</button>
          <input type="range" id="budget" min="${BUDGET_MIN}" max="${BUDGET_MAX}" step="1" value="${n.budget}" aria-valuetext="Up to $${n.budget}">
          <button type="button" class="stepper" data-action="budget-step" data-step="1" aria-label="Raise budget by $1">+</button>
          <output for="budget" id="budget-out">$${n.budget}</output>
        </div>
        <div class="range-scale" aria-hidden="true"><span>$${BUDGET_MIN}</span><span>$${BUDGET_MAX}</span></div>
      </div>

      <fieldset class="field">
        <legend>Most heat you enjoy</legend>
        <p class="field-help">Pick the hottest food you'd happily eat. MenuWise rates every dish on the same scale.</p>
        <div class="heat-picker">${spice}</div>
        <button type="button" class="link-btn" data-action="heat-scale">How the heat scale works</button>
      </fieldset>

      <fieldset class="field">
        <legend>Ingredients you'd like <span class="hint">dishes that fit</span></legend>
        <div class="chips" id="like-chips">${o.likes.map((l) => `<button type="button" class="chip" data-action="toggle-like" data-value="${esc(l.label)}" aria-pressed="${n.likes.includes(l.label)}">${esc(l.label)} <span class="count">0</span></button>`).join('')}</div>
      </fieldset>

      <fieldset class="field">
        <legend>Avoid <span class="hint">optional</span></legend>
        <div class="chips">${o.avoids.map((a) => `<button type="button" class="chip avoid" data-action="toggle-avoid" data-value="${esc(a.label)}" aria-pressed="${n.avoids.includes(a.label)}">${esc(a.label)}</button>`).join('')}</div>
      </fieldset>

      <p style="margin-top:20px"><button type="button" class="link-btn" data-action="reset-needs">Clear all</button></p>
    </div>
    <div class="actionbar col" id="needs-bar">
      <div class="suggest-box" id="suggest-box" hidden></div>
      <div style="display:flex;gap:12px;align-items:center">
        <div class="counter" aria-live="polite" aria-atomic="true" id="counter"></div>
        <button type="button" class="btn primary" style="flex:none" data-action="show-picks" id="show-picks">Show my picks</button>
      </div>
    </div>`,
    after: () => refreshNeeds(false),
  };
}

let lastFitCount = null;
function refreshNeeds(animate = true) {
  if (!$('#counter')) return;
  const n = state.needs;
  const s = current();

  $$('[data-action="toggle-diet"]').forEach((b) => b.setAttribute('aria-pressed', n.diets.includes(b.dataset.value)));
  $$('[data-action="toggle-avoid"]').forEach((b) => b.setAttribute('aria-pressed', n.avoids.includes(b.dataset.value)));
  $$('[data-action="toggle-like"]').forEach((b) => {
    const on = n.likes.includes(b.dataset.value);
    const count = likeCount(DATA, n, b.dataset.value);
    b.setAttribute('aria-pressed', on);
    b.querySelector('.count').textContent = count;
    b.disabled = !on && count === 0;
    b.setAttribute('aria-label', `${b.dataset.value}, ${plural(count, 'dish', 'dishes')}`);
  });

  const range = $('#budget');
  range.value = n.budget;
  range.style.setProperty('--fill', `${((n.budget - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100}%`);
  range.setAttribute('aria-valuetext', `Up to $${n.budget}`);
  $('#budget-out').textContent = `$${n.budget}`;
  const radio = $(`#spice-${n.spice}`);
  if (radio) radio.checked = true;

  const fit = s.fits.length;
  const check = s.checks.length;
  const checkText = check ? `${fit ? '+ ' : ''}${check} ${check === 1 ? 'needs' : 'need'} checking` : '';
  $('#counter').innerHTML = `<span class="big">${fit} of ${s.total}</span><span class="counter-label">dishes fit you</span>${check ? `<span class="check">${checkText}</span>` : ''}`;
  if (animate && lastFitCount !== null && lastFitCount !== fit) {
    const big = $('#counter .big');
    big.classList.remove('bump');
    void big.offsetWidth;
    big.classList.add('bump');
  }
  lastFitCount = fit;

  const box = $('#suggest-box');
  if (fit === 0) {
    box.hidden = false;
    box.innerHTML = `<p>Nothing fits. Try one of these:</p>${suggestionsHTML()}`;
  } else {
    box.hidden = true;
    box.innerHTML = '';
  }
  const btn = $('#show-picks');
  btn.disabled = fit === 0;
  btn.textContent = fit === 0 ? 'No picks yet' : 'Show my picks';
}

// S5 Top picks
function viewPicks() {
  const s = current();
  const top = s.fits.slice(0, 3);
  let body;
  if (!top.length) {
    body = emptyHTML();
  } else {
    body = `${top.map((d, i) => `
      <article class="card" aria-labelledby="pick-${d.id}">
        ${heartBtn(d)}
        <div class="photo">${photoHTML(d, 0)}</div>
        <div class="card-body">
          <div class="card-head">
            <span class="rank" aria-hidden="true">${i + 1}</span>
            <h2 id="pick-${d.id}"><a href="#/dish/${d.id}"><span class="visually-hidden">Pick ${i + 1}: </span>${esc(d.name)}</a></h2>
            <span class="leader" aria-hidden="true"></span><span class="price">$${d.price}</span>
          </div>
          ${tagsHTML(d)}
          <p class="why"><strong>Why it fits:</strong> ${esc(whyItFits(d, state.needs, DATA.options))}</p>
        </div>
      </article>`).join('')}
      <p style="margin-top:18px;text-align:center"><a class="btn secondary block" href="#/menu">See all ${s.fits.length} that fit</a></p>
      ${s.checks.length ? `<p class="muted" style="margin-top:12px;text-align:center">${plural(s.checks.length, 'more dish', 'more dishes')} ${s.checks.length === 1 ? 'needs' : 'need'} checking. <a href="#/menu">See ${s.checks.length === 1 ? 'it' : 'them'} on Menu</a></p>` : ''}`;
  }
  return {
    title: DATA.restaurant.name,
    tabs: 'picks',
    body: `<div class="screen">
      ${titleRowHTML(top.length === 1 ? 'Your top pick' : top.length ? `Your top ${top.length}` : 'Your top picks')}
      <p class="sub" style="margin-bottom:16px">${top.length ? 'Ranked by how well they fit. Tap a dish to see what it is.' : ''}</p>
      ${body}
    </div>`,
  };
}

// S6 Menu (filtered list)
function viewMenu() {
  const s = current();
  const n = state.needs;
  const likeChips = DATA.options.likes.map((l) => {
    const c = likeCount(DATA, n, l.label);
    const on = n.likes.includes(l.label);
    return `<button type="button" class="chip" data-action="toggle-like-menu" data-value="${esc(l.label)}" aria-pressed="${on}" ${!on && c === 0 ? 'disabled' : ''} aria-label="${esc(l.label)}, ${plural(c, 'dish', 'dishes')}">${esc(l.label)} <span class="count">${c}</span></button>`;
  }).join('');

  const fitsLabel = needsAreDefault() ? `All dishes (${s.fits.length})` : `Fits your needs (${s.fits.length})`;
  const fitsHTML = s.fits.length
    ? `<ul class="rows">${s.fits.map((d) => `<li>${rowHTML(d, dietStatusHTML(d))}</li>`).join('')}</ul>`
    : emptyHTML();

  const checksHTML = s.checks.length
    ? `<section class="group-check" aria-labelledby="h-check">
        <div class="section-head"><h2 class="h2" id="h-check">Needs checking (${s.checks.length})</h2></div>
        <p class="muted" style="margin-bottom:10px">These look like they fit, but probably contain something the menu doesn't mention.</p>
        <ul class="rows">${s.checks.map((d) => `<li>${rowHTML(d, rowStatusHTML(s.evals[d.id]))}</li>`).join('')}</ul>
      </section>`
    : '';

  const outsHTML = s.outs.length
    ? `<details class="outs"><summary>Doesn't fit (${s.outs.length})</summary>
        <ul class="rows">${s.outs.map((d) => `<li>${rowHTML(d, rowStatusHTML(s.evals[d.id]))}</li>`).join('')}</ul>
      </details>`
    : '';

  return {
    title: DATA.restaurant.name,
    tabs: 'menu',
    body: `<div class="screen">
      ${titleRowHTML('Menu')}
      <div class="place">
        <span class="place-icon" aria-hidden="true">${ICONS.doc}</span>
        <span class="place-text"><span class="place-name">${esc(DATA.restaurant.name)}</span><span class="place-sub">${DATA.dishes.length} dishes</span></span>
        <button type="button" class="btn secondary small" data-action="change-menu">${ICONS.camera}New menu</button>
      </div>
      <section class="section" style="margin-top:16px" aria-labelledby="h-pick">
        <h2 class="eyebrow" id="h-pick" style="margin-bottom:8px">Pick by ingredient</h2>
        <div class="chips scroll">${likeChips}</div>
      </section>
      <section class="section" style="margin-top:20px" aria-labelledby="h-fits">
        <div class="section-head"><h2 class="h2" id="h-fits">${fitsLabel}</h2></div>
        ${fitsHTML}
      </section>
      ${checksHTML}
      ${outsHTML}
    </div>`,
  };
}

// Saved tab
function viewSaved() {
  const saved = state.saved.map((id) => byId[id]).filter(Boolean);
  state.compareSel = state.compareSel.filter((id) => state.saved.includes(id));
  const sel = state.compareSel;
  let body;
  if (!saved.length) {
    body = `<div class="empty">
      <div class="icon">${ICONS.heart}</div>
      <h2>Nothing saved yet</h2>
      <p>Tap the heart on a dish to save it. Save 2 or 3 to compare them side by side.</p>
      <a class="btn secondary" href="#/picks">See my picks</a>
    </div>`;
  } else {
    body = `<p class="sub saved-hint">Select 2 or 3 to compare.</p>
      <ul class="rows">${saved.map((d) => {
        const ev = evaluateDish(d, state.needs, DATA.options);
        const checked = sel.includes(d.id);
        const full = !checked && sel.length >= 3;
        return `<li class="select-row">
          <label class="cmp-toggle"><input type="checkbox" data-action="toggle-compare" data-id="${d.id}" ${checked ? 'checked' : ''} ${full ? 'disabled' : ''}><span class="visually-hidden">Compare ${esc(d.name)}</span></label>
          ${rowHTML(d, rowStatusHTML(ev))}</li>`;
      }).join('')}</ul>
      ${sel.length >= 3 && saved.length > 3 ? '<p class="muted" style="margin-top:10px">You can compare up to 3 at a time.</p>' : ''}`;
  }
  return {
    title: 'Saved',
    tabs: 'saved',
    body: `<div class="screen">
      <h1 tabindex="-1">Saved dishes</h1>
      ${body}
    </div>
    ${saved.length ? `<div class="actionbar"><button type="button" class="btn primary" data-action="open-compare" ${sel.length < 2 ? 'disabled' : ''}>${sel.length < 2 ? 'Select 2 or 3 to compare' : `Compare ${sel.length} dishes`}</button></div>` : ''}`,
  };
}

// S9 Compare
/** A short "doesn't fit" reason for narrow places. */
function shortReason(r) {
  if (/^Hotter/.test(r)) return 'Too hot';
  if (/budget/.test(r)) return 'Over budget';
  return r;
}

function viewCompare() {
  const dishes = state.compareSel.map((id) => byId[id]).filter(Boolean).slice(0, 3);
  if (dishes.length < 2) {
    return { redirect: '#/saved' };
  }
  const nCols = dishes.length;
  const minPrice = Math.min(...dishes.map((d) => d.price));
  const cheapest = dishes.filter((d) => d.price === minPrice).length === 1 ? minPrice : null;
  const stats = dishes.map((d) => dinerStats(d, state.ratings[d.id]));
  const rated = stats.filter((s) => s.reports >= 3).map((s) => s.reorderPct);
  const maxReorder = rated.length > 1 ? Math.max(...rated) : null;
  const showFit = !needsAreDefault();

  const col = (d, i) => {
    const st = stats[i];
    const ev = evaluateDish(d, state.needs, DATA.options);
    const diet = dishTags(d, state.needs, DATA.options)[0];
    const fit = ev.status === 'fit' ? `<p class="cmp-fit fit">${ICONS.check}<span>Fits you</span></p>`
      : ev.status === 'check' ? `<p class="cmp-fit check">${ICONS.warn}<span>Check first</span></p>`
        : `<p class="cmp-fit out">${ICONS.cross}<span>${esc(shortReason(ev.out[0]))}</span></p>`;
    const liked = st.reports >= 3 && st.reorderPct === maxReorder;
    return `<article class="cmp-col" aria-labelledby="cmp-${d.id}">
      <div class="cmp-photo">${photoHTML(d, 0, { note: false })}</div>
      <h2 class="cmp-name" id="cmp-${d.id}"><a href="#/dish/${d.id}">${esc(d.name)}</a></h2>
      <p class="cmp-price">$${d.price}${d.price === cheapest ? '<span class="cmp-best">Lowest price</span>' : ''}</p>
      ${showFit ? fit : '<span></span>'}
      <div class="cmp-attr"><p class="cmp-label">Heat</p>${heatPips(d.spice)}<p>${esc(heat(d.spice).name)}</p></div>
      <div class="cmp-attr"><p class="cmp-label">Portion</p>${bowlsHTML(PORTION_LEVEL[d.portion])}<p>${esc(PORTION_WORDS[d.portion])}</p></div>
      <div class="cmp-attr"><p class="cmp-label">Diet</p><p class="cmp-diet ${diet.kind}">${diet.kind === 'diet' ? ICONS.leaf : ''}${esc(diet.text)}</p></div>
      <div class="cmp-attr"><p class="cmp-label">Diners</p>${st.reports
        ? `<p class="cmp-big">${st.reorderPct}%</p><p class="muted">would reorder</p><p class="cmp-small">${plural(st.reports, 'report')}</p>${liked ? '<span class="cmp-best">Most liked</span>' : ''}`
        : '<p class="muted">No reports yet</p>'}</div>
      <button type="button" class="btn primary cbtn" data-action="choose" data-id="${d.id}" aria-label="I'll have ${esc(d.name)}">Choose</button>
    </article>`;
  };

  return {
    title: 'Compare',
    back: '#/saved',
    tabs: 'saved',
    body: `<div class="screen">
      <h1 tabindex="-1" class="visually-hidden">Compare ${nCols} dishes</h1>
      <div class="cmp cols-${nCols}">${dishes.map(col).join('')}</div>
    </div>`,
  };
}

// S7 Dish page
function viewDish(id) {
  const d = byId[id];
  if (!d) return { redirect: '#/menu' };
  const ev = evaluateDish(d, state.needs, DATA.options);
  const stats = dinerStats(d, state.ratings[d.id]);
  const fsrc = factSource(d);
  const nPhotos = (d.photos || []).length;
  // Real photos: one slide each (up to 3). No photos: three illustration variants.
  const variants = nPhotos ? [...Array(Math.min(3, nPhotos)).keys()] : [0, 1, 2];

  const gallery = `<div class="gallery" aria-label="Photos of ${esc(d.name)}">
    <div class="track" id="gallery-track">${variants.map((v) => `<div class="slide" role="group" aria-label="Photo ${v + 1} of ${variants.length}">${photoHTML(d, v)}</div>`).join('')}</div>
    ${variants.length > 1 ? `<div class="dots" aria-hidden="true">${variants.map((v) => `<i class="${v === 0 ? 'on' : ''}" data-i="${v}"></i>`).join('')}</div>
    <button type="button" class="gal-btn prev" aria-label="Previous photo" hidden>${ICONS.back}</button>
    <button type="button" class="gal-btn next" aria-label="Next photo">${ICONS.back}</button>` : ''}
  </div>${d.photoNote ? `<p class="photo-note">${esc(d.photoNote)}</p>` : ''}`;

  let status;
  if (needsAreDefault()) status = '';
  else if (ev.status === 'fit') status = `<div class="fit-status fit">${ICONS.check}<span>Fits your needs</span></div>`;
  else if (ev.status === 'check') status = `<div class="fit-status check">${ICONS.warn}<span>Needs checking: ${esc(ev.check.join('; ').toLowerCase())}</span></div>`;
  else status = `<div class="fit-status out">${ICONS.cross}<span>Doesn't fit: ${esc(ev.out.join('; ').toLowerCase())}</span></div>`;

  const flags = (d.hiddenFlags || []).map((f, i) => {
    const req = cleanRequest(f.request);
    const on = (state.requests[d.id] || defaultRequests(d)).includes(req);
    return `<section class="flag" aria-labelledby="flag-${i}">
      <h2 id="flag-${i}">${ICONS.warn} Not on the menu: ${esc(f.ingredient)}</h2>
      <p>This dish usually contains ${esc(f.ingredient)}, but the menu doesn't say so. Ask your server:</p>
      <p class="ask-line">“${esc(f.question)}”</p>
      <label class="toggle"><input type="checkbox" data-action="toggle-request" data-id="${d.id}" data-req="${esc(req)}" ${on ? 'checked' : ''}> Add “${esc(req)}” to my order</label>
    </section>`;
  }).join('');

  const h = heat(d.spice);
  const vs = heatVsLimit(d, state.needs);
  const dinersSay = stats.reports >= 3;
  const heatDiners = { milder: 'Gentler than rated', spicier: 'Hotter than rated', 'as expected': 'As rated' }[d.diners.spiceVsExpected];
  const portionDiners = d.diners.portionVsExpected === 'as expected' ? 'As expected'
    : d.diners.portionVsExpected ? `${d.diners.portionVsExpected.charAt(0).toUpperCase()}${d.diners.portionVsExpected.slice(1)} than expected` : '';
  const dinerLine = (text) => (dinersSay && text ? `<p class="tile-diners">${ICONS.people}<span><span class="visually-hidden">Diners say: </span>${esc(text)}</span></p>` : '');
  let heatStatus = '';
  if (vs) {
    const label = vs.kind === 'over' ? 'Above your limit' : vs.kind === 'at' ? 'At your limit' : 'Under your limit';
    heatStatus = `<p class="tile-status ${vs.kind}">${vs.kind === 'over' ? ICONS.warn : ICONS.check}<span>${esc(label)}</span></p>`;
  }
  const heatTile = `<div class="tile heat-tile">
    <p class="tile-label">Heat</p>
    ${heatPips(d.spice)}
    <p class="tile-value">${esc(h.name)}<span class="visually-hidden">, heat ${d.spice} of ${HEAT_MAX}</span></p>
    <p class="tile-sub">${esc(h.like)}</p>
    ${heatStatus}
    ${dinerLine(heatDiners)}
  </div>`;
  const portionTile = `<div class="tile portion-tile">
    <p class="tile-label">Portion</p>
    ${bowlsHTML(PORTION_LEVEL[d.portion])}
    <p class="tile-value">${esc(PORTION_WORDS[d.portion])}</p>
    <p class="tile-sub">${esc(PORTION_NOTE[d.portion])}</p>
    ${dinerLine(portionDiners)}
  </div>`;

  const ingredients = `<ul class="ingredients">${d.ingredients.map((i) => `<li><span class="iname">${esc(i.name)}</span>${srcHTML(i.source, i.source === 'diners' ? stats.reports : 0)}</li>`).join('')}</ul>`;

  const thumbVariants = nPhotos ? variants.slice(1) : [1, 2];
  let dinersBlock;
  if (!stats.reports) {
    dinersBlock = `<div class="diners"><p class="thin">No diner reports yet. Everything above comes from the menu or is estimated.</p></div>`;
  } else {
    dinersBlock = `<div class="diners">
      <div class="stat"><strong>${stats.reorderPct}%</strong><span>would order it again</span></div>
      <div class="vs">
        <span class="tag">Heat ${esc(heatVsText(d.diners.spiceVsExpected))}</span>
        <span class="tag">Portion: ${esc(vsText(d.diners.portionVsExpected))}</span>
      </div>
      ${stats.reports < 5 ? `<p class="thin">Only ${plural(stats.reports, 'diner has', 'diners have')} rated this. Treat it as a rough guide.</p>` : ''}
      <ul class="notes">${(d.diners.notes || []).slice(0, 3).map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
      ${thumbVariants.length ? `<div class="thumbs" aria-hidden="true">${thumbVariants.map((v) => `<div class="t">${photoHTML(d, v, { note: false })}</div>`).join('')}</div>` : ''}
      ${stats.includesMine ? '<p class="mine">Includes your rating. Thank you!</p>' : ''}
    </div>`;
  }

  const qs = suggestedQuestions(d).slice(0, 3);

  return {
    title: '',
    back: state.lastList,
    backLabel: backLabel(state.lastList),
    right: heartBtn(d),
    tabs: tabForList(state.lastList),
    body: `<div class="screen flush">
      ${gallery}
      <div class="dish-head">
        <p class="eyebrow">${esc(d.section)} · ${esc(DATA.restaurant.name)}</p>
        <div class="titlerow"><h1 tabindex="-1">${esc(d.name)}</h1><span class="leader" aria-hidden="true"></span><span class="price">$${d.price}</span></div>
        ${tagsHTML(d)}
        ${status}
      </div>

      <section class="dsec" aria-label="What it is">
        <p class="explain">${esc(d.plainExplanation)}</p>
        <div class="comparison"><p class="q">${esc(d.familiarComparison)}</p><div style="margin-top:6px">${srcHTML('estimated')}</div></div>
      </section>

      ${flags}

      <section class="dsec" aria-labelledby="h-meters">
        <div class="dsec-title"><h2 id="h-meters">Heat and portion</h2>${srcHTML(fsrc.src, fsrc.n)}</div>
        <div class="tiles">${heatTile}${portionTile}</div>
        <button type="button" class="link-btn" data-action="heat-scale">How the heat scale works</button>
      </section>

      <section class="dsec" aria-labelledby="h-ingr">
        <div class="dsec-title"><h2 id="h-ingr">Ingredients</h2></div>
        ${ingredients}
        <div class="fact" style="margin-top:12px"><span class="printed">“${esc(d.menuDescription)}”</span>${srcHTML('menu')}</div>
      </section>

      <section class="dsec" aria-labelledby="h-diners">
        <div class="dsec-title"><h2 id="h-diners">What diners say</h2>${stats.reports ? srcHTML('diners', stats.reports) : ''}</div>
        ${dinersBlock}
      </section>

      <section class="dsec" aria-labelledby="h-ask" style="margin-bottom:8px">
        <div class="ask-teaser">
          <h2 id="h-ask" class="h2" style="font-size:18px">Have a question?</h2>
          <div class="chips">${qs.map((q) => `<button type="button" class="chip" data-action="ask" data-id="${d.id}" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
        </div>
      </section>
    </div>
    <div class="actionbar">
      <button type="button" class="btn secondary" style="flex:0 0 auto" data-action="ask" data-id="${d.id}">${ICONS.chat} Ask</button>
      <button type="button" class="btn primary" data-action="choose" data-id="${d.id}">I'll have this</button>
    </div>`,
    after: () => {
      const track = $('#gallery-track');
      if (!track) return;
      initGallery(track);
    },
  };
}

/** Photo gallery: touch swipes natively; mouse users can drag, use the arrows or click a dot. */
function initGallery(track) {
  const gallery = track.closest('.gallery');
  const count = track.children.length;
  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = (i) => track.scrollTo({ left: Math.max(0, Math.min(count - 1, i)) * track.clientWidth, behavior: 'smooth' });
  const sync = () => {
    const i = index();
    $$('.dots i', gallery).forEach((dot, j) => dot.classList.toggle('on', i === j));
    const prev = $('.gal-btn.prev', gallery);
    const next = $('.gal-btn.next', gallery);
    if (prev) prev.hidden = i <= 0;
    if (next) next.hidden = i >= count - 1;
  };
  track.addEventListener('scroll', sync, { passive: true });
  gallery.addEventListener('click', (e) => {
    if (e.target.closest('.gal-btn.prev')) go(index() - 1);
    else if (e.target.closest('.gal-btn.next')) go(index() + 1);
    else if (e.target.matches('.dots i')) go(Number(e.target.dataset.i));
  });
  track.addEventListener('dragstart', (e) => e.preventDefault());

  // Mouse drag, snapping to the nearest photo in the drag's direction
  let drag = null;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || count < 2) return;
    drag = { x: e.clientX, left: track.scrollLeft, start: index() };
    track.classList.add('dragging');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => {
    if (drag) track.scrollLeft = drag.left - (e.clientX - drag.x);
  });
  const end = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const threshold = track.clientWidth * 0.15;
    const target = dx < -threshold ? drag.start + 1 : dx > threshold ? drag.start - 1 : drag.start;
    track.classList.remove('dragging');
    drag = null;
    go(target);
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
}

function heatVsText(v) {
  return { milder: 'is gentler than its rating', spicier: 'is hotter than its rating', 'as expected': 'matches its rating' }[v] || 'has no reports yet';
}

function vsText(v) {
  if (!v) return 'no data';
  return v === 'as expected' ? 'as expected' : `${v} than expected`;
}

function suggestedQuestions(d) {
  const qs = (d.qa || []).map((q) => q.question);
  if (d.spice > 0) qs.push('Anything less spicy?');
  if (!qs.some((q) => /fish sauce/i.test(q))) qs.push('Is there fish sauce?');
  return [...new Set(qs)];
}

function backLabel(hash) {
  return { '#/picks': 'Back to top picks', '#/menu': 'Back to menu', '#/saved': 'Back to saved', '#/compare': 'Back to compare' }[hash] || 'Back';
}
function tabForList(hash) {
  return { '#/picks': 'picks', '#/menu': 'menu', '#/saved': 'saved', '#/compare': 'saved' }[hash] || 'picks';
}

/* ---------- Order requests ---------- */

function cleanRequest(r) {
  return r.replace(/,?\s*please\.?$/i, '').trim();
}

function requestOptions(d) {
  const opts = (d.hiddenFlags || []).map((f) => cleanRequest(f.request));
  if (d.ingredients.some((i) => /\bpeanut|\bcashew/i.test(i.name))) opts.push('no nuts');
  if (d.ingredients.some((i) => /\begg\b/i.test(i.name) && !/noodles/i.test(i.name))) opts.push('no egg');
  return [...new Set(opts)];
}

function defaultRequests(d) {
  const vegNeeds = state.needs.diets.filter((x) => x === 'vegetarian' || x === 'vegan');
  if (!vegNeeds.length) return [];
  if (!vegNeeds.some((x) => (d.dietCheck || []).includes(x))) return [];
  return (d.hiddenFlags || []).map((f) => cleanRequest(f.request));
}

function getRequests(d) {
  if (!state.requests[d.id]) state.requests[d.id] = defaultRequests(d);
  return state.requests[d.id];
}

/** The heat level to ask for: the diner's limit, or one step gentler when they set none. */
function wantedHeat(d) {
  const lim = spiceLevel(state.needs.spice);
  return lim.id === 'any' ? Math.max(0, d.spice - 1) : Math.min(lim.max, d.spice);
}

function heatRequestOn(d) {
  if (d.spice === 0) return false;
  if (d.id in state.heatReq) return state.heatReq[d.id];
  return spiceLevel(state.needs.spice).id !== 'any';
}

function heatRequestText(d) {
  const level = wantedHeat(d);
  const say = heatSay(level);
  const what = level === 0 ? 'no chili at all' : `heat at ${heat(level).anchor} level`;
  return say ? `${what} (“${say.say}”)` : what;
}

function orderLine(d) {
  const reqs = [...getRequests(d)];
  if (heatRequestOn(d)) reqs.push(heatRequestText(d));
  return `Hi! Could I have the ${d.name}${reqs.length ? `, ${reqs.join(', ')}` : ''}, please?`;
}

function heatCardHTML(d) {
  if (!heatRequestOn(d)) return '';
  const level = wantedHeat(d);
  const h = heat(level);
  const say = heatSay(level);
  return `<div class="heat-say">
    ${heatPips(level)}
    <div>
      <p class="hs-title">${esc(h.name)} <span class="muted">· ${esc(h.like.toLowerCase())}</span></p>
      ${say ? `<p class="hs-native" lang="th">${esc(say.native)}</p><p class="hs-roman">Say “${esc(say.say)}”</p>` : ''}
    </div>
  </div>`;
}

// S10 Order card
function viewOrder(id) {
  const d = byId[id];
  if (!d) return { redirect: '#/picks' };
  const reqs = getRequests(d);
  const opts = requestOptions(d);
  return {
    title: 'Your order',
    back: `#/dish/${d.id}`,
    backLabel: `Back to ${d.name}`,
    tabs: tabForList(state.lastList),
    body: `<div class="screen">
      <h1 tabindex="-1" class="visually-hidden">Your order</h1>
      <div class="order-card">
        <p class="eyebrow">Read this to your server</p>
        <p class="order-line" id="order-line">“${esc(orderLine(d))}”</p>
        <div id="heat-card">${heatCardHTML(d)}</div>
        <div class="order-dish">
          <span class="thumb">${photoHTML(d, 0, { note: false })}</span>
          <span class="nm">${esc(d.name)}</span><span class="leader" aria-hidden="true"></span><span class="price">$${d.price}</span>
        </div>
      </div>
      ${opts.length || d.spice > 0 ? `<fieldset class="field">
        <legend>Add a request <span class="hint">optional</span></legend>
        <div class="chips">${d.spice > 0 ? `<button type="button" class="chip" data-action="toggle-heat-request" data-id="${d.id}" aria-pressed="${heatRequestOn(d)}">${esc(wantedHeat(d) === 0 ? 'No chili at all' : `Heat: ${heat(wantedHeat(d)).name.toLowerCase()}`)}</button>` : ''}${opts.map((o) => `<button type="button" class="chip" data-action="toggle-order-request" data-id="${d.id}" data-req="${esc(o)}" aria-pressed="${reqs.includes(o)}">${esc(o.charAt(0).toUpperCase() + o.slice(1))}</button>`).join('')}</div>
      </fieldset>` : ''}
      <p style="margin-top:20px"><button type="button" class="btn secondary block" data-action="show-big">Show it larger to the server</button></p>
    </div>
    <div class="actionbar col">
      <a class="btn primary" href="#/rate/${d.id}">After the meal: how was it?</a>
      <a class="btn ghost" href="${esc(state.lastList)}">Back to ${tabForList(state.lastList) === 'menu' ? 'menu' : tabForList(state.lastList) === 'saved' ? 'saved' : 'top picks'}</a>
    </div>`,
  };
}

// S11 After the meal
const rateDraft = {};
function viewRate(id) {
  const d = byId[id];
  if (!d) return { redirect: '#/picks' };
  const draft = rateDraft[id] || (rateDraft[id] = { thumb: null, spice: null, portion: null });
  const chipset = (key, opts) => `<div class="chips">${opts.map(([v, label]) => `<button type="button" class="chip" data-action="rate-set" data-key="${key}" data-value="${v}" data-id="${id}" aria-pressed="${draft[key] === v}">${label}</button>`).join('')}</div>`;
  return {
    title: 'After the meal',
    back: `#/order/${d.id}`,
    tabs: tabForList(state.lastList),
    body: `<div class="screen">
      <p class="eyebrow">Optional · one tap</p>
      <h1 tabindex="-1">How was the ${esc(d.name)}?</h1>
      <p class="sub">Your rating helps the next diner. It shows up in “What diners say”.</p>
      <div class="field">
        <div class="thumbs-row" role="group" aria-label="Would you order it again?">
          <button type="button" class="thumb-btn" data-action="rate-set" data-key="thumb" data-value="up" data-id="${id}" aria-pressed="${draft.thumb === 'up'}">${ICONS.up}Would order again</button>
          <button type="button" class="thumb-btn down" data-action="rate-set" data-key="thumb" data-value="down" data-id="${id}" aria-pressed="${draft.thumb === 'down'}">${ICONS.down}Wouldn't</button>
        </div>
      </div>
      <fieldset class="field"><legend>Heat, compared with its rating</legend>
        <p class="field-help">Rated ${esc(heat(d.spice).name.toLowerCase())}: ${esc(heat(d.spice).like.toLowerCase())}.</p>
        ${chipset('spice', [['milder', 'Gentler'], ['as expected', 'About right'], ['spicier', 'Hotter']])}</fieldset>
      <fieldset class="field"><legend>Portion was</legend>${chipset('portion', [['smaller', 'Smaller'], ['as expected', 'As expected'], ['bigger', 'Bigger']])}</fieldset>
    </div>
    <div class="actionbar">
      <button type="button" class="btn secondary" data-action="rate-skip">Skip</button>
      <button type="button" class="btn primary" data-action="rate-send" data-id="${id}" id="rate-send" ${draft.thumb ? '' : 'disabled'}>Send</button>
    </div>`,
  };
}

/* ---------- Ask sheet (S8) ---------- */

function openAsk(id, question) {
  const d = byId[id];
  if (!d) return;
  if (!chats[id]) {
    chats[id] = [{ who: 'bot', text: `Ask anything about ${d.name}. Answers come from the menu and diner reports, and say where they come from.` }];
  }
  els.sheet.innerHTML = `<div class="sheet-backdrop" data-action="close-ask"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="ask-title">
      <div class="grab" aria-hidden="true"></div>
      <div class="sheet-head"><h2 id="ask-title" tabindex="-1">Ask about ${esc(d.name)}</h2>
        <button type="button" class="icon-btn" data-action="close-ask" aria-label="Close questions">${ICONS.close}</button></div>
      <div class="chat" id="chat" aria-live="polite"></div>
      <div class="suggestions"><div class="chips scroll" id="ask-chips">${suggestedQuestions(d).map((q) => `<button type="button" class="chip" data-action="ask-q" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>
      <form id="ask-form" autocomplete="off">
        <label for="ask-input" class="visually-hidden">Type a question</label>
        <input type="text" id="ask-input" placeholder="Type a question…" enterkeyhint="send">
        <button type="submit" class="send" aria-label="Send question">${ICONS.send}</button>
      </form>
    </div>`;
  els.sheet.classList.add('open');
  els.sheet.dataset.dish = id;
  for (const el of [els.topbar, els.main, els.tabbar]) el.inert = true;
  renderChat(id);
  $('#ask-title').focus();
  $('#ask-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#ask-input');
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    askQuestion(id, q);
  });
  if (question) askQuestion(id, question);
}

function renderChat(id) {
  const chat = $('#chat');
  if (!chat) return;
  chat.innerHTML = chats[id].map((m) => {
    if (m.who === 'me') return `<div class="bubble me">${esc(m.text)}</div>`;
    if (m.typing) return '<div class="bubble bot typing">Checking…</div>';
    const link = m.dishId ? `<a href="#/dish/${m.dishId}" data-action="close-ask-go">View ${esc(byId[m.dishId].name)}</a>` : '';
    return `<div class="bubble bot">${esc(m.text)}${m.source ? `<div class="meta">${srcHTML(m.source, m.source === 'diners' ? dinerStats(byId[id], state.ratings[id]).reports : 0)}${link}</div>` : ''}</div>`;
  }).join('');
  chat.scrollTop = chat.scrollHeight;
}

function askQuestion(id, q) {
  const d = byId[id];
  chats[id].push({ who: 'me', text: q });
  chats[id].push({ who: 'bot', typing: true });
  renderChat(id);
  setTimeout(() => {
    const a = answerQuestion(DATA, d, q, { fits: current().fits });
    chats[id].pop();
    chats[id].push({ who: 'bot', text: a.answer, source: a.source, dishId: a.dishId });
    renderChat(id);
  }, 600);
}

function closeAsk() {
  const id = els.sheet.dataset.dish;
  els.sheet.classList.remove('open');
  els.sheet.innerHTML = '';
  for (const el of [els.topbar, els.main, els.tabbar]) el.inert = false;
  const btn = id ? $(`.actionbar [data-action="ask"][data-id="${id}"]`) : sheetReturnFocus;
  sheetReturnFocus = null;
  if (btn && btn.isConnected) btn.focus();
}

/* ---------- Heat scale sheet ---------- */

let sheetReturnFocus = null;
function openHeatScale() {
  sheetReturnFocus = document.activeElement;
  const lim = spiceLevel(state.needs.spice);
  els.sheet.innerHTML = `<div class="sheet-backdrop" data-action="close-ask"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="heat-title">
      <div class="grab" aria-hidden="true"></div>
      <div class="sheet-head"><h2 id="heat-title" tabindex="-1">The heat scale</h2>
        <button type="button" class="icon-btn" data-action="close-ask" aria-label="Close heat scale">${ICONS.close}</button></div>
      <div class="chat heat-sheet">
        <p>“Mild” means something different in every kitchen. MenuWise rates heat against foods most people have tasted, so a 1 means the same on every menu.</p>
        <ol class="scale-list">${HEAT_SCALE.map((x) => {
          const say = heatSay(x.level);
          const mine = lim.id !== 'any' && lim.max === x.level;
          return `<li class="${mine ? 'mine' : ''}">
            ${heatPips(x.level)}
            <div>
              <p class="sl-name">${x.level} · ${esc(x.name)}${mine ? ' <span class="sl-mine">Your limit</span>' : ''}</p>
              <p>${esc(x.like)}. ${esc(x.feel)}</p>
              <p class="muted">Menus often say “${esc(x.menuWord)}”${say ? `. In Thai: <span lang="th">${esc(say.native)}</span> (${esc(say.say)})` : ''}</p>
            </div>
          </li>`;
        }).join('')}</ol>
        <p class="muted">After your meal, you can say whether a dish was gentler or hotter than its rating. Those reports keep the scale honest.</p>
      </div>
    </div>`;
  els.sheet.classList.add('open');
  delete els.sheet.dataset.dish;
  for (const el of [els.topbar, els.main, els.tabbar]) el.inert = true;
  $('#heat-title').focus();
}

/* ---------- Current menu sheet ---------- */

function openMenuSheet() {
  sheetReturnFocus = document.activeElement;
  els.sheet.innerHTML = `<div class="sheet-backdrop" data-action="close-ask"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="menu-title">
      <div class="grab" aria-hidden="true"></div>
      <div class="sheet-head"><h2 id="menu-title" tabindex="-1">Current menu</h2>
        <button type="button" class="icon-btn" data-action="close-ask" aria-label="Close">${ICONS.close}</button></div>
      <div class="menu-sheet">
        <div class="place">
          <span class="place-icon" aria-hidden="true">${ICONS.doc}</span>
          <span class="place-text"><span class="place-name">${esc(DATA.restaurant.name)}</span><span class="place-sub">${DATA.dishes.length} dishes · Sample menu</span></span>
        </div>
        <p class="muted">This prototype simulates scanning, so every scan loads this sample menu from a fictional Thai restaurant.</p>
        <button type="button" class="btn primary block" data-action="change-menu">${ICONS.camera}Choose a new menu</button>
        <p class="muted small-note">Your needs carry over to the new menu.</p>
        <button type="button" class="btn ghost block" data-action="start-over">Start over and clear everything</button>
      </div>
    </div>`;
  els.sheet.classList.add('open');
  delete els.sheet.dataset.dish;
  for (const el of [els.topbar, els.main, els.tabbar]) el.inert = true;
  $('#menu-title').focus();
}

/* ---------- Toast ---------- */

let toastTimer = null;
function toast(html, ms = 3800) {
  els.toast.innerHTML = html;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), ms);
}

/* ---------- Router ---------- */

const ROUTES = [
  [/^#?\/?$/, viewStart, false],
  [/^#\/reading$/, viewReading, false],
  [/^#\/confirm$/, viewConfirm, false],
  [/^#\/needs$/, viewNeeds, true],
  [/^#\/picks$/, viewPicks, true],
  [/^#\/menu$/, viewMenu, true],
  [/^#\/saved$/, viewSaved, true],
  [/^#\/compare$/, viewCompare, true],
  [/^#\/dish\/([\w-]+)$/, viewDish, true],
  [/^#\/order\/([\w-]+)$/, viewOrder, true],
  [/^#\/rate\/([\w-]+)$/, viewRate, true],
];

const LIST_ROUTES = ['#/picks', '#/menu', '#/saved', '#/compare'];
const scrollMemory = {};
let currentHash = null;

function route() {
  const hash = location.hash || '#/';
  if (els.sheet.classList.contains('open')) closeAsk();

  if (currentHash) scrollMemory[currentHash] = els.main.scrollTop;
  const prev = currentHash;
  currentHash = hash;

  let match = null;
  for (const [re, view, needsScan] of ROUTES) {
    const m = hash.match(re);
    if (m) { match = { view, args: m.slice(1), needsScan }; break; }
  }
  if (!match) { location.replace('#/'); return; }
  if (match.needsScan && !state.scanned) { location.replace('#/'); return; }

  if (LIST_ROUTES.includes(hash)) {
    state.lastList = hash;
    persist();
  }
  if (metrics.start != null && prev !== null) metrics.screens.push(hash.replace('#/', '') || 'start');

  const v = match.view(...match.args);
  if (v.redirect) { location.replace(v.redirect); return; }
  mount(v);

  const comingBack = prev && /^#\/(dish|order|rate|compare)/.test(prev) && LIST_ROUTES.includes(hash);
  els.main.scrollTop = comingBack ? scrollMemory[hash] || 0 : 0;
  if (prev !== null) {
    const h1 = $('h1[tabindex="-1"]', els.main);
    if (h1) h1.focus({ preventScroll: true });
  }
}

function mount(v) {
  // Top bar
  // On the start screen the photo runs under the status bar, so its text turns white
  $('#device').classList.toggle('status-on-photo', v.topbar === false);
  if (v.topbar === false) {
    els.topbar.hidden = true;
  } else {
    els.topbar.hidden = false;
    els.topbar.innerHTML = `${v.back ? `<a class="icon-btn back" href="${esc(v.back)}" aria-label="${esc(v.backLabel || 'Back')}">${ICONS.back}</a>` : '<span class="nav-spacer"></span>'}
      <span class="title">${esc(v.title || '')}</span>
      <span class="right">${v.pill === false ? '' : '<button type="button" class="sample-pill" data-action="about-sample"><span>Sample</span><span class="visually-hidden"> menu: change menu</span></button>'}${v.right || ''}</span>`;
    // Keep the centred title clear of whichever side is wider
    const side = Math.max(els.topbar.firstElementChild.offsetWidth, els.topbar.querySelector('.right').offsetWidth);
    els.topbar.style.setProperty('--side', `${side}px`);
  }
  els.main.innerHTML = v.body;
  els.topbar.classList.remove('scrolled');
  // Like a native large title: the bar's title appears once the page heading scrolls away
  const pageTitle = els.main.querySelector('h1');
  els.topbar.classList.toggle('large', !!pageTitle && !pageTitle.classList.contains('visually-hidden'));

  // Bottom tabs (F9): visible on every screen once the menu is confirmed
  if (v.tabs && state.scanned) {
    const active = typeof v.tabs === 'string' ? v.tabs : null;
    const tab = (id, label, icon, badge = '') => `<a href="#/${id}" ${active === id ? 'aria-current="page"' : ''}>${icon}<span>${label}</span>${badge}</a>`;
    const n = state.saved.length;
    els.tabbar.hidden = false;
    els.tabbar.innerHTML = tab('picks', 'Picks', ICONS.star) + tab('menu', 'Menu', ICONS.list) +
      tab('saved', 'Saved', ICONS.heart, n ? `<span class="badge" aria-label="${n} saved">${n}</span>` : '');
  } else {
    els.tabbar.hidden = true;
    els.tabbar.innerHTML = '';
  }
  if (v.after) v.after();
}

els.main.addEventListener('scroll', () => {
  els.topbar.classList.toggle('scrolled', els.main.scrollTop > 4);
}, { passive: true });

/* ---------- Actions ---------- */

function rerender() {
  const top = els.main.scrollTop;
  const focusKey = document.activeElement && document.activeElement.dataset
    ? [document.activeElement.dataset.action, document.activeElement.dataset.value || document.activeElement.dataset.id || ''].join('|')
    : null;
  const hash = currentHash;
  currentHash = null; // avoid scroll memory/focus changes
  route();
  currentHash = hash;
  els.main.scrollTop = top;
  if (focusKey) {
    const [action, key] = focusKey.split('|');
    const el = $$(`[data-action="${action}"]`).find((x) => (x.dataset.value || x.dataset.id || '') === key);
    if (el) el.focus({ preventScroll: true });
  }
}

function toggleIn(arr, v) {
  const i = arr.indexOf(v);
  if (i >= 0) arr.splice(i, 1);
  else arr.push(v);
}

const actions = {
  scan(el) {
    startTask();
    if (!el.dataset.sample) toast('Prototype: the camera is simulated, so this loads the sample menu.');
    location.hash = '#/reading';
  },
  retake() { location.replace('#/reading'); },
  'confirm-menu'() {
    state.scanned = true;
    persist();
    location.hash = '#/needs';
  },
  'toggle-diet'(el) { toggleIn(state.needs.diets, el.dataset.value); persist(); refreshNeeds(); },
  'toggle-avoid'(el) { toggleIn(state.needs.avoids, el.dataset.value); persist(); refreshNeeds(); },
  'toggle-like'(el) { toggleIn(state.needs.likes, el.dataset.value); persist(); refreshNeeds(); },
  'toggle-like-menu'(el) { toggleIn(state.needs.likes, el.dataset.value); persist(); rerender(); },
  'budget-step'(el) {
    state.needs.budget = Math.max(BUDGET_MIN, Math.min(BUDGET_MAX, state.needs.budget + Number(el.dataset.step)));
    persist();
    refreshNeeds();
  },
  'reset-needs'() { state.needs = defaultNeeds(); persist(); refreshNeeds(); },
  'apply-suggestion'(el) {
    const sug = loosenSuggestions(DATA, state.needs)[Number(el.dataset.i)];
    if (!sug) return;
    state.needs = { ...state.needs, ...sug.patch };
    persist();
    if ($('#counter')) refreshNeeds();
    else rerender();
    toast(`${esc(sug.label)}: ${plural(sug.gain, 'more dish', 'more dishes')} now fit.`);
  },
  'show-picks'() { location.hash = '#/picks'; },
  'toggle-save'(el) {
    const id = el.dataset.id;
    const adding = !state.saved.includes(id);
    toggleIn(state.saved, id);
    if (adding && state.compareSel.length < 3) state.compareSel.push(id);
    if (!adding) state.compareSel = state.compareSel.filter((x) => x !== id);
    persist();
    el.setAttribute('aria-pressed', adding);
    el.setAttribute('aria-label', `${adding ? 'Saved' : 'Save'}: ${byId[id].name}`);
    const n = state.saved.length;
    const savedTab = $('a[href="#/saved"]', els.tabbar);
    if (savedTab) {
      const old = $('.badge', savedTab);
      if (old) old.remove();
      if (n) savedTab.insertAdjacentHTML('beforeend', `<span class="badge" aria-label="${n} saved">${n}</span>`);
    }
    toast(adding
      ? `Saved <strong>${esc(byId[id].name)}</strong>. ${n >= 2 ? 'Open Saved to compare.' : 'Save one more to compare.'}`
      : `Removed ${esc(byId[id].name)} from Saved.`);
    if (currentHash === '#/saved') rerender();
  },
  'toggle-compare'(el) {
    const id = el.dataset.id;
    if (el.checked && !state.compareSel.includes(id) && state.compareSel.length < 3) state.compareSel.push(id);
    if (!el.checked) state.compareSel = state.compareSel.filter((x) => x !== id);
    persist();
    rerender();
  },
  'open-compare'() { location.hash = '#/compare'; },
  'explain-source'(el) {
    const info = SOURCE_INFO[el.dataset.src] || SOURCE_INFO.estimated;
    const n = Number(el.dataset.n) || 0;
    toast(`<strong>${esc(info.label(n))}</strong>: ${esc(info.explain(n))}`, 5000);
  },
  'about-sample'() { openMenuSheet(); },
  'change-menu'() {
    if (els.sheet.classList.contains('open')) closeAsk();
    location.hash = '#/';
  },
  'start-over'() {
    if (els.sheet.classList.contains('open')) closeAsk();
    actions['reset-all']();
  },
  ask(el) { openAsk(el.dataset.id, el.dataset.q); },
  'heat-scale'() { openHeatScale(); },
  'toggle-heat-request'(el) {
    const d = byId[el.dataset.id];
    state.heatReq[d.id] = !heatRequestOn(d);
    persist();
    el.setAttribute('aria-pressed', heatRequestOn(d));
    $('#order-line').textContent = `“${orderLine(d)}”`;
    $('#heat-card').innerHTML = heatCardHTML(d);
  },
  'ask-q'(el) { askQuestion(els.sheet.dataset.dish, el.dataset.q); },
  'close-ask'() { closeAsk(); },
  'close-ask-go'() { /* link navigates; route() closes the sheet */ },
  choose(el) {
    const d = byId[el.dataset.id];
    logChoice(d);
    location.hash = `#/order/${d.id}`;
  },
  'toggle-request'(el) {
    const d = byId[el.dataset.id];
    const reqs = getRequests(d);
    const r = el.dataset.req;
    if (el.checked && !reqs.includes(r)) reqs.push(r);
    if (!el.checked) state.requests[d.id] = reqs.filter((x) => x !== r);
    persist();
  },
  'toggle-order-request'(el) {
    const d = byId[el.dataset.id];
    const reqs = getRequests(d);
    toggleIn(reqs, el.dataset.req);
    persist();
    el.setAttribute('aria-pressed', reqs.includes(el.dataset.req));
    $('#order-line').textContent = `“${orderLine(d)}”`;
  },
  'show-big'() {
    const id = currentHash.split('/').pop();
    const d = byId[id];
    const div = document.createElement('div');
    div.className = 'big-order';
    div.setAttribute('role', 'dialog');
    div.setAttribute('aria-label', 'Order, shown large');
    div.tabIndex = -1;
    const say = heatRequestOn(d) ? heatSay(wantedHeat(d)) : null;
    div.innerHTML = `<p>${esc(orderLine(d))}</p>${say ? `<p class="big-native" lang="th">${esc(say.native)}</p>` : ''}<small>Tap anywhere to close</small>`;
    div.addEventListener('click', () => div.remove());
    div.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') div.remove(); });
    els.app.appendChild(div);
    div.focus();
  },
  'rate-set'(el) {
    const draft = rateDraft[el.dataset.id];
    const { key, value } = el.dataset;
    draft[key] = draft[key] === value ? null : value;
    $$(`[data-action="rate-set"][data-key="${key}"]`).forEach((b) => b.setAttribute('aria-pressed', draft[key] === b.dataset.value));
    $('#rate-send').disabled = !draft.thumb;
  },
  'rate-send'(el) {
    const id = el.dataset.id;
    state.ratings[id] = { ...rateDraft[id], at: new Date().toISOString() };
    persist();
    console.info(`[MenuWise] Post-meal rating for ${byId[id].name}:`, state.ratings[id]);
    toast('Thanks! Your rating now shows in <strong>What diners say</strong>.');
    location.hash = `#/dish/${id}`;
  },
  'rate-skip'() { location.hash = state.lastList || '#/picks'; },
  'reset-all'() {
    try { localStorage.removeItem(STORE_KEY); } catch (_) { /* ignore */ }
    state = freshState();
    for (const k of Object.keys(chats)) delete chats[k];
    for (const k of Object.keys(rateDraft)) delete rateDraft[k];
    metrics.start = null;
    if (location.hash === '#/' || !location.hash) route();
    else location.hash = '#/';
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (!fn) return;
  if (el.tagName === 'INPUT') { fn(el, e); return; }
  if (el.tagName !== 'A') e.preventDefault();
  fn(el, e);
});

// Budget slider and spice radios update the live counter immediately (F3)
document.addEventListener('input', (e) => {
  if (e.target.id === 'budget') {
    state.needs.budget = Number(e.target.value);
    persist();
    refreshNeeds();
  }
});
document.addEventListener('change', (e) => {
  if (e.target.name === 'spice') {
    state.needs.spice = e.target.value;
    persist();
    refreshNeeds();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && els.sheet.classList.contains('open')) closeAsk();
});

/* ---------- Boot ---------- */

async function boot() {
  try {
    const res = await fetch('data/dishes.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
  } catch (err) {
    els.topbar.hidden = true;
    els.main.innerHTML = `<div class="load-error"><h1>Couldn't load the menu</h1>
      <p class="sub">MenuWise reads <code>data/dishes.json</code>. If you opened <code>index.html</code> directly from your files, start a local web server instead (see README), or use the GitHub Pages link.</p>
      <p class="sub">Details: ${esc(err.message)}</p></div>`;
    return;
  }
  byId = Object.fromEntries(DATA.dishes.map((d) => [d.id, d]));
  state.saved = state.saved.filter((id) => byId[id]);
  window.addEventListener('hashchange', route);
  route();
}

boot();
