// Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  summarize, defaultNeeds, likeCount, loosenSuggestions, answerQuestion, whyItFits, dinerStats,
  HEAT_SCALE, SPICE_LEVELS, heatVsLimit,
} from '../js/logic.js';

const data = JSON.parse(readFileSync(new URL('../data/dishes.json', import.meta.url)));
const scenario = { ...defaultNeeds(), diets: ['vegetarian'], budget: 25, spice: 'mild' };
const row = (id) => data.dishes.findIndex((d) => d.id === id) + 1;

test('menu has 18 dishes with unique ids', () => {
  assert.equal(data.dishes.length, 18);
  assert.equal(new Set(data.dishes.map((d) => d.id)).size, 18);
});

test('defaults: a $25 budget, so everything but the $34 fish fits', () => {
  assert.equal(defaultNeeds().budget, 25);
  const s = summarize(data, defaultNeeds());
  assert.equal(s.fits.length, 17);
  assert.deepEqual(s.outs.map((d) => d.price), [34]);
});

test('scenario: 7 fit (rows 1,2,7,8,9,16,18), row 4 needs checking', () => {
  const s = summarize(data, scenario);
  assert.deepEqual(s.fits.map((d) => row(d.id)).sort((a, b) => a - b), [1, 2, 7, 8, 9, 16, 18]);
  assert.deepEqual(s.checks.map((d) => row(d.id)), [4]);
});

test('scenario: top 3 are Tofu Pad Thai, Pad See Ew with Tofu, Khao Soi with Tofu', () => {
  const s = summarize(data, scenario);
  assert.deepEqual(s.fits.slice(0, 3).map((d) => d.name), ['Tofu Pad Thai', 'Pad See Ew with Tofu', 'Khao Soi with Tofu']);
});

test('ingredient chip counts are live', () => {
  assert.equal(likeCount(data, scenario, 'Tofu'), 5);
  assert.equal(likeCount(data, scenario, 'Mushroom'), 1);
  const withTofu = summarize(data, { ...scenario, likes: ['Tofu'] });
  assert.equal(withTofu.fits.length, 5);
});

test('avoiding an estimated ingredient moves a dish to needs checking', () => {
  const s = summarize(data, { ...defaultNeeds(), avoids: ['Fish sauce'] });
  assert.ok(s.checks.some((d) => d.id === 'tom-yum-shrimp'));
  assert.ok(s.fits.some((d) => d.id === 'khao-soi-tofu'));
});

test('zero matches suggests which filter to loosen', () => {
  const needs = { ...defaultNeeds(), diets: ['vegan'], budget: 10, spice: 'none', avoids: ['Nuts', 'Coconut'] };
  const s = summarize(data, needs);
  assert.equal(s.fits.length, 0);
  const sug = loosenSuggestions(data, needs);
  assert.ok(sug.length > 0);
  assert.ok(sug.every((x) => x.gain > 0));
});

test('scripted answers match by keyword, with fallback', () => {
  const khao = data.dishes.find((d) => d.id === 'khao-soi-tofu');
  assert.equal(answerQuestion(data, khao, 'Is there fish sauce?').source, 'menu');
  const less = answerQuestion(data, khao, 'Anything less spicy?', { fits: summarize(data, scenario).fits });
  assert.match(less.answer, /Pineapple Fried Rice/);
  assert.equal(answerQuestion(data, khao, 'Do you take credit cards?').source, 'server');
});

test('why it fits line', () => {
  const khao = data.dishes.find((d) => d.id === 'khao-soi-tofu');
  assert.equal(whyItFits(khao, scenario, data.options), 'Vegetarian, pepper warm (heat 1 of 4), and $6 under your budget. A full meal.');
});

test('one-tap rating feeds diner stats', () => {
  const khao = data.dishes.find((d) => d.id === 'khao-soi-tofu');
  const s = dinerStats(khao, { thumb: 'up' });
  assert.equal(s.reports, 15);
  assert.equal(s.reorderPct, 83);
});

test('heat scale: every level has a food anchor, and every limit maps to a level', () => {
  assert.equal(HEAT_SCALE.length, 5);
  HEAT_SCALE.forEach((h, i) => {
    assert.equal(h.level, i);
    assert.ok(h.anchor && h.like && h.feel && h.short);
  });
  for (const s of SPICE_LEVELS) assert.ok(HEAT_SCALE[s.max]);
  assert.equal(data.options.heatPhrases.length, HEAT_SCALE.length);
  for (const d of data.dishes) assert.ok(d.spice >= 0 && d.spice <= 4, d.id);
});

test('heat is shown relative to the diner\'s own limit', () => {
  const byId = Object.fromEntries(data.dishes.map((d) => [d.id, d]));
  assert.equal(heatVsLimit(byId['khao-soi-tofu'], scenario).kind, 'at');
  assert.equal(heatVsLimit(byId['mango-sticky-rice'], scenario).text, '1 step gentler than your limit');
  assert.equal(heatVsLimit(byId['som-tam'], scenario).text, '3 steps hotter than your limit');
  assert.equal(heatVsLimit(byId['som-tam'], defaultNeeds()), null);
});

test('less spicy answer uses the heat scale', () => {
  const khao = data.dishes.find((d) => d.id === 'khao-soi-tofu');
  const less = answerQuestion(data, khao, 'Anything less spicy?', { fits: summarize(data, scenario).fits });
  assert.match(less.answer, /has no heat, compared with pepper warm \(heat 1 of 4\)/);
});
