// Pure filtering, ranking and Q&A logic. No DOM access, so it runs in the
// browser and in Node (see tests/logic.test.mjs).

/**
 * The MenuWise heat scale. "Mild" means different things in different
 * kitchens, so every level is anchored to a food most people have tasted.
 * A dish's `spice` (0-4) is a level on this scale.
 */
export const HEAT_SCALE = [
  {
    level: 0, name: 'No heat', anchor: 'cucumber', short: 'Cucumber', like: 'Like cucumber or plain rice',
    feel: 'No burn at all.', menuWord: 'not spicy',
  },
  {
    level: 1, name: 'Pepper warm', anchor: 'black pepper', short: 'Pepper', like: 'Like black pepper or fresh ginger',
    feel: 'A gentle warmth that fades in seconds.', menuWord: 'mild',
  },
  {
    level: 2, name: 'Sriracha kick', anchor: 'sriracha', short: 'Sriracha', like: 'Like a squeeze of sriracha',
    feel: 'You notice it, but keep eating comfortably.', menuWord: 'medium',
  },
  {
    level: 3, name: 'Jalapeño hot', anchor: 'fresh jalapeño', short: 'Jalapeño', like: 'Like slices of fresh jalapeño',
    feel: 'Your lips tingle and you reach for water.', menuWord: 'spicy or hot',
  },
  {
    level: 4, name: "Bird's-eye hot", anchor: "bird's-eye chili", short: "Bird's-eye", like: "Like Thai bird's-eye chili",
    feel: 'A burn that builds. Most people need breaks.', menuWord: 'Thai hot',
  },
];
export const HEAT_MAX = HEAT_SCALE.length - 1;

/** The most heat a diner enjoys. `max` is a level on the heat scale. */
export const SPICE_LEVELS = [
  { id: 'none', label: 'No heat', max: 0, target: 0 },
  { id: 'mild', label: 'Pepper warm', max: 1, target: 1 },
  { id: 'medium', label: 'Sriracha kick', max: 2, target: 2 },
  { id: 'hot', label: 'Jalapeño hot', max: 3, target: 3 },
  { id: 'any', label: 'Any heat', max: 4, target: 3 },
];

export const SPICE_WORDS = HEAT_SCALE.map((h) => h.name);
export const PORTION_WORDS = { light: 'Light', regular: 'Regular', filling: 'Filling' };
export const PORTION_LEVEL = { light: 1, regular: 2, filling: 3 };
export const MAIN_SECTIONS = ['Noodles', 'Mains'];

export const BUDGET_MIN = 10;
export const BUDGET_MAX = 50;
export const BUDGET_DEFAULT = 25;

export function defaultNeeds() {
  return { diets: [], budget: BUDGET_DEFAULT, spice: 'any', likes: [], avoids: [] };
}

export function spiceLevel(id) {
  return SPICE_LEVELS.find((s) => s.id === id) || SPICE_LEVELS[SPICE_LEVELS.length - 1];
}

export function heat(level) {
  return HEAT_SCALE[Math.max(0, Math.min(HEAT_MAX, level))];
}

/** "pepper warm (heat 1 of 4)", for use inside a sentence. */
export function heatPhrase(level) {
  return level === 0 ? 'no heat' : `${heat(level).name.toLowerCase()} (heat ${level} of ${HEAT_MAX})`;
}

/**
 * How a dish's heat compares with the diner's own limit.
 * Returns null when the diner hasn't set a limit.
 */
export function heatVsLimit(dish, needs) {
  const lim = spiceLevel(needs.spice);
  if (lim.id === 'any') return null;
  const diff = dish.spice - lim.max;
  const steps = (n) => `${n} ${n === 1 ? 'step' : 'steps'}`;
  if (diff > 0) return { diff, kind: 'over', text: `${steps(diff)} hotter than your limit` };
  if (diff === 0) return { diff, kind: 'at', text: dish.spice === 0 ? 'No heat, as you asked' : 'Right at your limit' };
  return { diff, kind: 'under', text: `${steps(-diff)} gentler than your limit` };
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** True if an ingredient name contains any of the match terms as whole words. */
export function ingredientMatches(name, terms) {
  return terms.some((t) => new RegExp(`\\b${escapeRegExp(t)}\\b`, 'i').test(name));
}

function findOption(list, label) {
  return list.find((o) => o.label === label);
}

export function dietLabel(options, id) {
  const d = options.diets.find((x) => x.id === id);
  return d ? d.label : id;
}

/**
 * Evaluate one dish against the diner's needs.
 * Returns { status: 'fit' | 'check' | 'out', out: [reasons], check: [reasons] }.
 * `ignoreLikes` evaluates only the hard needs (used for ingredient chip counts).
 */
export function evaluateDish(dish, needs, options, { ignoreLikes = false } = {}) {
  const out = [];
  const check = [];

  for (const dietId of needs.diets) {
    const label = dietLabel(options, dietId).toLowerCase();
    if (dish.diet.includes(dietId)) continue;
    if ((dish.dietCheck || []).includes(dietId)) {
      const hidden = (dish.hiddenFlags || []).map((f) => f.ingredient);
      check.push(hidden.length ? `May contain ${hidden.join(' and ')}` : `Might not be ${label}`);
    } else {
      out.push(`Not ${label}`);
    }
  }

  if (dish.price > needs.budget) out.push(`Over your $${needs.budget} budget`);

  const level = spiceLevel(needs.spice);
  if (dish.spice > level.max) out.push(`Hotter than your limit (${level.label.toLowerCase()})`);

  for (const label of needs.avoids) {
    const opt = findOption(options.avoids, label);
    if (!opt) continue;
    const hits = dish.ingredients.filter((i) => ingredientMatches(i.name, opt.match));
    if (hits.some((i) => i.source !== 'estimated')) out.push(`Has ${label.toLowerCase()}`);
    else if (hits.length) check.push(`May contain ${label.toLowerCase()}`);
  }

  if (!ignoreLikes && needs.likes.length) {
    const has = needs.likes.some((label) => dishHasLike(dish, options, label));
    if (!has) out.push(`No ${needs.likes.map((l) => l.toLowerCase()).join(' or ')}`);
  }

  const uniqueCheck = [...new Set(check)];
  const status = out.length ? 'out' : uniqueCheck.length ? 'check' : 'fit';
  return { status, out, check: uniqueCheck };
}

export function dishHasLike(dish, options, label) {
  const opt = findOption(options.likes, label);
  if (!opt) return false;
  return dish.ingredients.some((i) => ingredientMatches(i.name, opt.match));
}

/** Rank dishes that fit: mains first, then closeness to target spice, then price, then menu order. */
export function rankDishes(dishes, needs) {
  const target = spiceLevel(needs.spice).target;
  return dishes
    .map((d, i) => ({ d, i }))
    .sort((a, b) => {
      const mainA = MAIN_SECTIONS.includes(a.d.section) ? 0 : 1;
      const mainB = MAIN_SECTIONS.includes(b.d.section) ? 0 : 1;
      if (mainA !== mainB) return mainA - mainB;
      const spA = Math.abs(a.d.spice - target);
      const spB = Math.abs(b.d.spice - target);
      if (spA !== spB) return spA - spB;
      if (a.d.price !== b.d.price) return a.d.price - b.d.price;
      return a.i - b.i;
    })
    .map((x) => x.d);
}

/** Split the menu into fits (ranked), needs-checking and doesn't-fit groups. */
export function summarize(data, needs) {
  const fits = [];
  const checks = [];
  const outs = [];
  const evals = {};
  for (const dish of data.dishes) {
    const e = evaluateDish(dish, needs, data.options);
    evals[dish.id] = e;
    if (e.status === 'fit') fits.push(dish);
    else if (e.status === 'check') checks.push(dish);
    else outs.push(dish);
  }
  return { fits: rankDishes(fits, needs), checks, outs, evals, total: data.dishes.length };
}

/** How many dishes fit the hard needs and contain this liked ingredient. */
export function likeCount(data, needs, label) {
  return data.dishes.filter(
    (d) =>
      evaluateDish(d, needs, data.options, { ignoreLikes: true }).status === 'fit' &&
      dishHasLike(d, data.options, label),
  ).length;
}

function countFits(data, needs) {
  return data.dishes.filter((d) => evaluateDish(d, needs, data.options).status === 'fit').length;
}

/**
 * When nothing fits, suggest which single filter to loosen.
 * Returns [{ label, gain, patch }] sorted by how many dishes each would add.
 */
export function loosenSuggestions(data, needs) {
  const base = countFits(data, needs);
  const out = [];
  const tryPatch = (label, patch) => {
    const n = countFits(data, { ...needs, ...patch });
    if (n > base) out.push({ label, gain: n - base, patch });
  };

  if (needs.budget < BUDGET_MAX) {
    for (let b = needs.budget + 1; b <= BUDGET_MAX; b++) {
      if (countFits(data, { ...needs, budget: b }) > base) {
        tryPatch(`Raise budget to $${b}`, { budget: b });
        break;
      }
    }
  }
  const idx = SPICE_LEVELS.findIndex((s) => s.id === needs.spice);
  if (idx >= 0 && idx < SPICE_LEVELS.length - 1) {
    const next = SPICE_LEVELS[idx + 1];
    tryPatch(next.id === 'any' ? 'Allow any heat' : `Allow up to ${next.label.toLowerCase()}`, { spice: next.id });
  }
  for (const d of needs.diets) {
    tryPatch(`Remove ${dietLabel(data.options, d)}`, { diets: needs.diets.filter((x) => x !== d) });
  }
  for (const a of needs.avoids) {
    tryPatch(`Stop avoiding ${a.toLowerCase()}`, { avoids: needs.avoids.filter((x) => x !== a) });
  }
  if (needs.likes.length) tryPatch('Clear ingredient picks', { likes: [] });

  return out.sort((a, b) => b.gain - a.gain);
}

/** Three short tags for a card: diet, spice, portion. */
export function dishTags(dish, needs, options) {
  let diet;
  const chosen = needs.diets.find((d) => dish.diet.includes(d));
  if (chosen) diet = { text: dietLabel(options, chosen), kind: 'diet' };
  else if (dish.diet.includes('vegan')) diet = { text: 'Vegan', kind: 'diet' };
  else if (dish.diet.includes('vegetarian')) diet = { text: 'Vegetarian', kind: 'diet' };
  else if ((dish.dietCheck || []).includes('vegetarian')) diet = { text: 'Vegetarian?', kind: 'check' };
  else diet = { text: 'Not vegetarian', kind: 'plain' };
  return [
    diet,
    { text: SPICE_WORDS[dish.spice], kind: 'spice', level: dish.spice },
    { text: `${PORTION_WORDS[dish.portion]} portion`, kind: 'portion', level: PORTION_LEVEL[dish.portion] },
  ];
}

/** One "Why it fits" sentence for a matching dish. */
export function whyItFits(dish, needs, options) {
  const parts = [];
  const diets = needs.diets.filter((d) => dish.diet.includes(d)).map((d) => dietLabel(options, d).toLowerCase());
  if (diets.length) parts.push(diets.join(' and '));
  if (needs.spice !== 'any') parts.push(heatPhrase(dish.spice));
  const likes = needs.likes.filter((l) => dishHasLike(dish, options, l)).map((l) => l.toLowerCase());
  if (likes.length) parts.push(`has ${likes.join(' and ')}`);
  if (needs.avoids.length) parts.push(`no ${needs.avoids.map((a) => a.toLowerCase()).join(' or ')}`);

  const under = needs.budget - dish.price;
  const budget = needs.budget < BUDGET_MAX
    ? under === 0 ? `right at your $${needs.budget} budget` : `$${under} under your budget`
    : null;

  let s = parts.length ? capitalize(parts.join(', ')) : capitalize(PORTION_WORDS[dish.portion].toLowerCase());
  if (budget) s += parts.length ? `, and ${budget}` : `, ${budget}`;
  if (MAIN_SECTIONS.includes(dish.section) && dish.portion === 'filling') s += '. A full meal';
  return s + '.';
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Combine base diner data with the diner's own one-tap rating (F14 feeds F8). */
export function dinerStats(dish, myRating) {
  const base = dish.diners || { reports: 0, reorderPct: 0, notes: [] };
  if (!myRating) return { ...base, includesMine: false };
  const n = base.reports;
  const yes = (base.reorderPct / 100) * n + (myRating.thumb === 'up' ? 1 : 0);
  return {
    ...base,
    reports: n + 1,
    reorderPct: Math.round((yes / (n + 1)) * 100),
    includesMine: true,
  };
}

/* ---------- Scripted Q&A (Wizard of Oz) ---------- */

function normalize(s) {
  return ` ${s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ')} `;
}

function score(entry, text) {
  const t = normalize(text);
  let s = 0;
  for (const k of entry.keywords || []) {
    if (t.includes(normalize(k))) s += k.includes(' ') ? 2 : 1;
  }
  if (normalize(entry.question).trim() === t.trim()) s += 10;
  return s;
}

export const FALLBACK_SOURCE = 'server';

/**
 * Answer a question about a dish from its scripted qa list, then the
 * restaurant-wide list. `context` gives the current fits for computed answers.
 */
export function answerQuestion(data, dish, text, context = {}) {
  const candidates = [
    ...(dish.qa || []).map((q) => ({ ...q, scope: 'dish' })),
    ...(data.generalQa || []).map((q) => ({ ...q, scope: 'general' })),
  ];
  let best = null;
  let bestScore = 0;
  for (const c of candidates) {
    const s = score(c, text) + (c.scope === 'dish' ? 0.5 : 0);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }
  if (!best || bestScore < 1) {
    return {
      answer: "I don't have that from the menu or from diners. Your server will know, so it's worth asking them directly.",
      source: FALLBACK_SOURCE,
    };
  }
  if (best.answer === '__LESS_SPICY__') return lessSpicyAnswer(data, dish, context);
  return { answer: best.answer, source: best.source };
}

function lessSpicyAnswer(data, dish, context) {
  const pool = (context.fits && context.fits.length ? context.fits : data.dishes).filter(
    (d) => d.id !== dish.id && d.spice < dish.spice,
  );
  if (dish.spice === 0) {
    return { answer: `${dish.name} has no heat at all (heat 0 of ${HEAT_MAX}).`, source: 'menu' };
  }
  if (!pool.length) {
    const lower = heat(dish.spice - 1).name.toLowerCase();
    return {
      answer: `Nothing that fits your needs is gentler than ${dish.name}. You could ask for it ${lower} instead. Your order card shows how to say it.`,
      source: 'menu',
    };
  }
  // Prefer a dish of the same kind (a main for a main), then the mildest, then the cheapest.
  const isMain = (d) => MAIN_SECTIONS.includes(d.section);
  const sameKind = (d) => (isMain(d) === isMain(dish) ? 0 : 1);
  const pick = [...pool].sort((a, b) => sameKind(a) - sameKind(b) || a.spice - b.spice || a.price - b.price)[0];
  return {
    answer: `Yes: ${pick.name} ($${pick.price}) ${pick.spice === 0 ? 'has no heat' : `is ${heatPhrase(pick.spice)}`}, compared with ${heatPhrase(dish.spice)} for ${dish.name}.`,
    source: 'menu',
    dishId: pick.id,
  };
}
