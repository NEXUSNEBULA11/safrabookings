// Serve the repo locally. In a fresh tab for each of /en/destinations.html and
// /destinations.html, run await import('/tests/directory-comparison.js') in the console.
(() => {
  if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) throw Error('Use a local copy of Safra');
  const en = document.documentElement.lang === 'en';
  const get = selector => document.querySelector(selector);
  const card = slug => get('[data-compare-slug="' + slug + '"]');
  const remove = slug => get('[data-remove-compare="' + slug + '"]');
  const status = get('[data-compare] [role="status"]');
  const clear = get('[data-f-clear]');
  const search = get('#dest-search');
  function check(ok, message) { if (!ok) throw Error(message); }
  function choose(key, value) {
    const control = get('[data-f="' + key + '"]');
    control.value = value;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function oneMatch() {
    const matches = [...document.querySelectorAll('.dir-card')].filter(c => c.getClientRects().length);
    check(matches.length === 1 && matches[0].dataset.slug === 'japan', 'Only Japan should match');
    const expected = en ? '1 matching destination' : 'الوجهات المطابقة (1)';
    for (const selector of ['#dest-count', '[data-f-count]']) {
      check(get(selector).textContent === expected, 'Wrong result count in ' + selector);
    }
  }

  check(!get('[data-compare-slug]:checked'), 'Start with an empty comparison');
  clear.click();
  choose('flight', '2');
  card('dubai').click();
  check(remove('dubai') && !get('[data-compare] table'), 'One selection should be removable');
  card('abu-dhabi').click();
  const hours = [...get('[data-compare] tbody tr').cells].map(cell => cell.textContent);
  check(hours[0] === (en ? 'Flight time from Dubai' : 'مدة الطيران من دبي'), 'Wrong origin label');
  check(hours[1] === '≈0h' && hours[2] === '≈1h', 'Zero must stay distinct from missing flight time');
  card('abu-dhabi').click();
  clear.click();
  card('egypt').click();
  card('georgia').click();
  search.value = en ? 'Japan' : 'اليابان';
  search.dispatchEvent(new Event('input', { bubbles: true }));
  choose('style', 'culture'); // Text alone also matches cities in Japan.
  oneMatch();
  const japan = card('japan');
  japan.focus();
  japan.click();
  check(!japan.checked && document.activeElement === japan, 'Fourth selection must not move focus');
  check(status.getAttribute('aria-live') === 'polite' &&
    status.textContent.includes(en ? 'Remove one' : 'أزل وجهة'), 'Explain the limit');
  check(remove('georgia').getAttribute('aria-label').includes(en ? 'Georgia' : 'جورجيا'), 'Name the removal');
  remove('georgia').click();
  check(document.activeElement === remove('egypt'), 'Focus the adjacent choice');
  oneMatch();
  japan.click();
  oneMatch();
  const names = [...document.querySelectorAll('[data-compare] th[scope="col"]')].map(th => th.textContent);
  check(names.join('|') === (en ? 'Dubai|Egypt|Japan' : 'دبي|مصر|اليابان'), 'Wrong comparison columns');
  clear.click();
  check(!card('georgia').checked && japan.checked && !remove('georgia'), 'Reset must preserve the replacement');
  for (const slug of ['dubai', 'egypt', 'japan']) remove(slug).click();
  check(!get('[data-compare-slug]:checked') && !get('[data-compare] table'), 'Clear each selected place');
  console.log('Directory comparison passed in ' + document.documentElement.lang);
})();
