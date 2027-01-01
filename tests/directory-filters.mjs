// Offline regression test. Run with node tests/directory-filters.mjs from the repo root.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(process.argv[2] || path.join(import.meta.dirname, '..'));
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const main = read('assets/main.js');
const catalog = JSON.parse(read('assets/data/destinations.json'));
const start = main.indexOf('function bindSafraDirectory(');
const end = main.indexOf('// --- v4:', start);
assert.ok(start >= 0 && end > start);
const metadata = main.slice(main.indexOf('var SAFRA_META='), main.indexOf('var SAFRA_KLOOK='));

// Run the real handlers against the two directories' card attributes.
for (const lang of ['en', 'ar']) {
  const html = read(lang === 'en' ? 'en/destinations.html' : 'destinations.html');
  const cards = Array.from(html.matchAll(/<article class="card dir-card" ([^>]+)>/g), ([, attrs]) => ({
    style: {}, dataset: Object.fromEntries(Array.from(attrs.matchAll(/data-(\w+)="([^"]*)"/g), m => m.slice(1)))
  }));
  assert.equal(cards.length, catalog.count);
  const search = new EventTarget(), clear = new EventTarget(), ui = new EventTarget();
  const count = {}, summary = {}, favs = ['georgia'], doc = {
    documentElement: {lang},
    getElementById: id => id === 'dest-search' ? search : count,
    querySelectorAll: () => []
  };
  search.value = '';
  const fields = {fav: {checked:false, focus() {}}};
  for (const [key, initial] of Object.entries({budget:'0', flight:'99', visa:'', style:''})) {
    fields[key] = {value:initial, set selectedIndex(i) { assert.equal(i, 0); this.value = initial; }};
  }
  ui.querySelector = s => s === '[data-f-clear]' ? clear : s === '[data-f-count]' ? summary : fields[s.split('"')[1]];
  ui.querySelectorAll = () => [fields.budget, fields.flight, fields.visa, fields.style];
  const periods = ['0','1','6','12,1,2'].map(value => ({
    dataset: value.includes(',') ? {season:value} : {month:value},
    classList: {add() {}, toggle() {}},
    setAttribute(name, val) { this[name] = val; }
  }));
  const season = new EventTarget();
  season.parentNode = {querySelector: () => null};
  season.querySelectorAll = () => periods;
  season.querySelector = () => periods[0];
  const period = n => {
    season.closest = () => periods[n];
    season.dispatchEvent(new Event('click'));
    assert.equal(periods[n]['aria-pressed'], 'true');
    assert.equal(periods.filter(p => p['aria-pressed'] === 'true').length, 1);
  };
  const input = value => { search.value = value; search.dispatchEvent(new Event('input')); };
  const changed = () => ui.dispatchEvent(new Event('change'));
  const reset = () => clear.dispatchEvent(new Event('click'));
  // Simulate one missing city record. Search still works, but a price cap needs evidence.
  const data = catalog.core.concat(catalog.cities).filter(d => d.slug !== 'batumi');
  const bind = vm.runInNewContext(metadata + main.slice(start, end) + '\nbindSafraDirectory', {
    Event, document:doc, SAFRA_DEST:data
  });
  const updateFav = bind(cards, season, ui, favs, {results:'matching destinations'});
  function expect(expected) {
    const shown = cards.filter(c => c.style.display !== 'none').map(c => c.dataset.slug);
    if (Array.isArray(expected)) assert.deepEqual(shown, expected);
    else assert.equal(shown.length, expected);
    for (const label of [count, summary]) assert.equal(Number(label.textContent.match(/\d+/)[0]), shown.length);
  }
  const georgia = lang === 'en' ? 'Georgia' : 'جورجيا';
  expect(catalog.count);
  input(georgia); expect(['georgia','tbilisi','batumi']);
  period(1); expect([]);
  reset(); period(1); input(georgia); expect([]);
  period(2); expect(['georgia','tbilisi','batumi']);
  fields.budget.value = '3000'; changed(); expect(['georgia','tbilisi']);
  fields.budget.value = '0'; changed(); expect(['georgia','tbilisi','batumi']);
  fields.visa.value = 'easy'; changed(); expect(['georgia']);
  fields.fav.checked = true; changed(); period(3); expect([]);
  period(0); expect(['georgia']);
  favs.pop(); updateFav(); expect([]);
  reset(); expect(catalog.count);
  assert.equal(search.value, '');
  input(lang === 'en' ? 'Dubai' : 'دبي');
  fields.flight.value = '2'; changed(); expect(['dubai']);
  reset(); expect(catalog.count);
}
console.log('Directory filter regression passed in English and Arabic');
