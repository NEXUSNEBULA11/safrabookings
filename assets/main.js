// Only a bare root visit can use the browser language. Keep explicit links intact.
(function () {
  try {
    // Empty '?' and '#' suffixes are also absent from location.search and .hash.
    var bareRoot = location.pathname === '/' && !location.search && !location.hash &&
      !/[?#]$/.test(location.href);
    if (bareRoot && /^en(?:-|$)/i.test(navigator.language || '') &&
        localStorage.getItem('safra-lang') === null) {
      location.replace('/en/');
      return;
    }
  } catch (e) {}
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.lang-toggle').forEach(function (a) {
      a.addEventListener('click', function () {
        try { localStorage.setItem('safra-lang', a.getAttribute('hreflang') || 'ar'); } catch (e) {}
      });
    });
  });
})();

// SAFRA — small vanilla JS: mobile nav + placeholder affiliate link notice.
document.addEventListener('DOMContentLoaded', function () {
 var burger = document.querySelector('.burger');
 var nav = document.querySelector('nav.main');
 var more = document.querySelector('.nav-more');
 var moreBtn = document.querySelector('.nav-more-btn');
 var scrim = document.querySelector('.nav-scrim');
 function closeMore() { if (more) { more.classList.remove('open'); moreBtn.setAttribute('aria-expanded', 'false'); } }
 function closeNav() { if (nav) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('nav-open'); } closeMore(); }
 if (burger && nav) {
  burger.addEventListener('click', function () {
   var open = nav.classList.toggle('open');
   burger.setAttribute('aria-expanded', open ? 'true' : 'false');
   document.body.classList.toggle('nav-open', open);
   if (!open) closeMore();
  });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });
 }
 if (more && moreBtn) {
  moreBtn.addEventListener('click', function (e) {
   e.stopPropagation();
   var open = more.classList.toggle('open');
   moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) { if (!more.contains(e.target)) closeMore(); });
  more.addEventListener('mouseenter', function () { if (window.innerWidth > 1080) moreBtn.setAttribute('aria-expanded', 'true'); });
  more.addEventListener('mouseleave', function () { if (window.innerWidth > 1080 && !more.classList.contains('open')) moreBtn.setAttribute('aria-expanded', 'false'); });
 }
 if (scrim) scrim.addEventListener('click', closeNav);
 document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (more && more.classList.contains('open')) { closeMore(); moreBtn.focus(); }
  else if (nav && nav.classList.contains('open')) { closeNav(); burger.focus(); }
 });
 window.addEventListener('resize', function () { if (window.innerWidth > 1080) closeNav(); });
 // Placeholder affiliate links (href="#") are swapped for real tracked
 // links once each program is approved. Until then, explain instead of
 // jumping to the top of the page.
 document.querySelectorAll('a[data-affiliate][href="#"]').forEach(function (a) {
 a.addEventListener('click', function (e) {
 e.preventDefault();
 alert(document.documentElement.lang==='en' ? 'This booking link is still being activated. Soon you will be able to book right here — meanwhile, reach us via the contact page.' : 'رابط الحجز ده لسه بيتم تفعيله. قريبًا هتقدر تحجز من هنا مباشرة — وفي الوقت الحالي تقدر تتواصل معانا من صفحة اتصل بنا.');
 });
 });
});

// --- v2: search tabs, currency converter, mailto forms ---
document.addEventListener('DOMContentLoaded', function () {
 // Search tabs and partner handoffs.
 var tabs = document.querySelectorAll('.tab[data-tab]');
 var form = document.getElementById('search-form');
 var btn = document.getElementById('search-btn');
 var mode = 'flights';
 var labels = { flights: 'ابحث عن طيران', hotels: 'ابحث عن فنادق', activities: 'ابحث عن أنشطة' };
 var labelsEn = { flights: 'Search flights', hotels: 'Search hotels', activities: 'Search activities' };
 tabs.forEach(function (t) {
 t.addEventListener('click', function () {
 tabs.forEach(function (x) { x.classList.remove('active'); });
 t.classList.add('active');
 mode = t.getAttribute('data-tab');
 if (btn) { btn.dataset.touched='1'; btn.textContent = document.documentElement.lang==='en' ? labelsEn[mode] : labels[mode]; }
 var from = document.getElementById('search-from');
 if (from) from.closest('label').style.display = mode === 'flights' ? '' : 'none';
 });
 });
 if (form) {
 form.addEventListener('submit', function (e) {
 e.preventDefault();
 var destEl = document.getElementById('search-dest');
 var dest = destEl.value.trim();
 var fromEl = document.getElementById('search-from');
 var win;
 function routeError() {
   if (win) win.close();
   if (mode === 'flights') note.textContent = ar
     ? 'اختر مطارين مختلفين من الاقتراحات أو أدخل رمز كل مطار من ثلاثة أحرف.'
     : 'Choose two different airports from the suggestions or enter their three-letter codes.';
 }
 if (mode === 'flights') {
   var from = fromEl.value.trim(), date = field.value, ret = back.value;
   if (!updateDates()) { form.reportValidity(); return; }
   if (!from || !dest || typeof window.SAFRA_RESOLVE_CODE !== 'function') {
     routeError();
     return;
   }
 }
 win = window.open('about:blank', '_blank');
 function go(url){ if(win) win.location=url; else window.open(url,'_blank','noopener'); }
 if (mode === 'flights') {
   function ddmm(iso) { return iso ? iso.slice(8) + iso.slice(5,7) : ''; }
   Promise.resolve().then(function () {
     return Promise.all([window.SAFRA_RESOLVE_CODE(fromEl), window.SAFRA_RESOLVE_CODE(destEl)]);
   }).then(function (codes) {
     if (mode !== 'flights' || from !== fromEl.value.trim() || dest !== destEl.value.trim() ||
         date !== field.value || ret !== back.value) {
       if (win) win.close();
       return;
     }
     if (!codes.every(function (code) { return typeof code === 'string' && /^[A-Z]{3}$/.test(code); }) ||
         codes[0] === codes[1]) {
       routeError();
       return;
     }
     // Aviasales uses FROM + DDMM + TO + optional DDMM + one adult.
     var path = codes[0] + ddmm(date) + codes[1] + ddmm(ret) + '1';
     var url = date ? 'https://www.aviasales.com/search/' + path + '?'
                    : 'https://www.aviasales.com/?params=' + path + '&';
     go(url + 'marker=743296.Zze62fdd80fa6043d88efd8c6-743296');
   }, routeError);
 } else if (mode === 'hotels') {
 var hk = Object.keys(window.SAFRA_KLOOK_HOTELS||{}).find(function(k){return dest.toLowerCase().indexOf(k)!==-1;});
 go(hk ? window.SAFRA_KLOOK_HOTELS[hk] : (window.SAFRA_KLOOK_GENERIC||'https://klook.tpo.lu/uxYAWJmm'));
 } else {
 go(window.SAFRA_RESOLVE_ACTIVITY_URL ? window.SAFRA_RESOLVE_ACTIVITY_URL(dest) : (window.SAFRA_KLOOK_GENERIC||'https://klook.tpo.lu/uxYAWJmm'));
 }
 });
 }

 // Currency converter. EDITABLE indicative rates (Dec 2026, approximate):
 // value of 1 unit in AED. Update these constants as rates move.
 var RATES_TO_AED = { AED: 1, USD: 3.6725, EGP: 0.077, EUR: 3.98, GBP: 4.68 };
 var amount = document.getElementById('conv-amount');
 var fromSel = document.getElementById('conv-from');
 var toSel = document.getElementById('conv-to');
 var result = document.getElementById('conv-result');
 function convert() {
 if (!amount || !result) return;
 var v = parseFloat(amount.value) || 0;
 var out = v * RATES_TO_AED[fromSel.value] / RATES_TO_AED[toSel.value];
 var loc = document.documentElement.lang==='en' ? 'en-US' : 'ar-EG';
 result.textContent = v.toLocaleString(loc) + ' ' + fromSel.value + ' ≈ ' +
 out.toLocaleString(loc, { maximumFractionDigits: 2 }) + ' ' + toSel.value + (document.documentElement.lang==='en' ? ' (approx.)' : ' (تقريبي)');
 }
 [amount, fromSel, toSel].forEach(function (el) {
 if (el) el.addEventListener('input', convert);
 });
 convert();

 // Mailto forms (enquiry, newsletter, price alerts): compose email, store nothing.
 document.querySelectorAll('form[data-mailto-form]').forEach(function (f) {
 f.addEventListener('submit', function (e) {
 e.preventDefault();
 var lines = [];
 f.querySelectorAll('input[name], select[name], textarea[name]').forEach(function (field) {
 if (field.value.trim()) lines.push(field.name + ': ' + field.value.trim());
 });
 var subject = f.getAttribute('data-subject') || 'رسالة من موقع سَفرة';
 window.location.href = 'mailto:hello@safrabookings.com?subject=' +
 encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
 });
 });

  // Keep full flight dates visible before handoff. Airlines has departure only.
  var field = document.querySelector('#search-form #search-date, #flight-search #fs-date');
  if (!field) return;
  var back = form && document.getElementById('search-return');
  var ar = location.pathname.indexOf('/en/') === -1;
  var note = document.createElement('div');
  note.className = 'departure-check';
  note.id = field.id + '-check';
  note.lang = ar ? 'ar' : 'en';
  note.dir = ar ? 'rtl' : 'ltr';
  note.setAttribute('role', 'status');
  field.form.insertAdjacentElement('afterend', note);

  function validDate(iso) {
    if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    var day = new Date(iso + 'T00:00:00Z');
    return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === iso;
  }

  function formatDate(day, month) {
    return day.toLocaleDateString(ar ? 'ar-EG' : 'en-GB', {
      day: 'numeric', month: month, year: 'numeric', timeZone: 'UTC'
    });
  }

  function dateLabel(iso, label, month) {
    var time = document.createElement('time');
    time.dateTime = iso;
    time.textContent = label + ' · ' + formatDate(new Date(iso + 'T00:00:00Z'), month);
    return time;
  }

  function rangeError(last) {
    return (ar ? 'اختر تاريخًا من اليوم حتى ' : 'Choose a date from today through ') + formatDate(last, 'long') + '.';
  }

  var displayedReturn;
  function updateDates() {
    var out = mode === 'flights' ? field.value : '';
    var ret = mode === 'flights' && back ? back.value : '';
    var outError = out && !validDate(out) ? (ar ? 'أدخل تاريخ مغادرة صحيحًا بصيغة YYYY-MM-DD.' :
      'Enter a valid departure date in YYYY-MM-DD format.') : '';
    var retError = ret && !validDate(ret) ? (ar ? 'أدخل تاريخ عودة صحيحًا بصيغة YYYY-MM-DD.' :
      'Enter a valid return date in YYYY-MM-DD format.') : '';

    // The homepage link has no year. Allow only one occurrence of each DDMM
    // from the traveller's local today up to (but excluding) its anniversary.
    if (back && (out || ret)) {
      var now = new Date();
      var today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
      var last = new Date(Date.UTC(now.getFullYear() + 1, now.getMonth(), now.getDate() - 1));
      var limit = last.toISOString().slice(0, 10);
      if (!out) outError = ar ? 'اختر تاريخ المغادرة أولًا.' : 'Choose a departure date first.';
      else if (!outError && (out < today || out > limit)) outError = rangeError(last);
      if (ret && !retError) {
        if (out && !outError && ret < out) retError = ar ? 'لا يمكن أن تسبق العودة تاريخ المغادرة.' :
          'Return must be on or after departure.';
        else if (ret < today || ret > limit) retError = rangeError(last);
      }
    }

    field.setCustomValidity(outError);
    if (back) back.setCustomValidity(retError);
    if (!field.validity.valid || (back && !back.validity.valid)) {
      note.textContent = outError || retError;
      return false;
    }
    if (note.firstChild && note.firstChild.dateTime === out && displayedReturn === ret) return true;
    displayedReturn = ret;
    note.textContent = '';
    if (!out) return true;
    var month = ret && !ar ? 'short' : 'long';
    note.append(dateLabel(out, ar ? 'المغادرة' : (ret ? 'Depart' : 'Departure'), month));
    if (ret) note.append(' ', dateLabel(ret, ar ? 'العودة' : 'Return', month));
    note.append(ar
      ? (ret ? ' لا يتضمّن الرابط السنة. تحقّق من تاريخَي الذهاب والعودة كاملَين على\u00a0Aviasales.'
             : ' ينقل الرابط اليوم والشهر فقط. تحقّق من السنة على\u00a0Aviasales.')
      : (ret ? ' The link omits the year. Confirm both full dates on\u00a0Aviasales.'
             : ' The link includes only the day and month. Check the year on\u00a0Aviasales.'));
    return true;
  }
  [field, back].forEach(function (input) {
    if (!input) return;
    input.setAttribute('aria-describedby', note.id);
    input.addEventListener('input', updateDates);
    input.addEventListener('change', updateDates);
  });
  field.form.addEventListener('reset', function () { setTimeout(updateDates, 0); });
  if (back) {
    tabs.forEach(function (tab) { tab.addEventListener('click', updateDates); });
    ['search-from', 'search-dest'].forEach(function (id) {
      var airport = document.getElementById(id);
      airport.addEventListener('input', updateDates);
      airport.addEventListener('change', updateDates);
    });
  }
  window.addEventListener('pageshow', updateDates);
  updateDates();
});

// --- v3: destination directory search/filter ---
// Search, season and smart controls all update the same cards and counts.
function bindSafraDirectory(cards, season, ui, favs, labels) {
  var search = document.getElementById('dest-search');
  var count = document.getElementById('dest-count');
  var summary = ui.querySelector('[data-f-count]');
  var regions = document.querySelectorAll('[data-region]');
  var buttons = season.querySelectorAll('button');
  var all = season.querySelector('[data-month="0"]');
  var best = season.parentNode.querySelector('[data-best-now]');
  var bestMonth = season.parentNode.querySelector('h3 [data-current-month]');
  var bySlug = new Map();
  SAFRA_DEST.forEach(function (d) { bySlug.set(d.slug, d); });

  function control(name) { return ui.querySelector('[data-f="' + name + '"]'); }
  var favourites = control('fav');
  var months = [];
  function selectPeriod(button) {
    months = button === all ? [] : (button.dataset.season || button.dataset.month).split(',');
    buttons.forEach(function (b) {
      b.classList.toggle('active', b === button);
      b.setAttribute('aria-pressed', String(b === button));
    });
  }

  function apply() {
    var query = search.value.trim().toLowerCase();
    var budget = Number(control('budget').value);
    var flight = Number(control('flight').value);
    var visa = control('visa').value;
    var style = control('style').value;
    var filtered = query || months.length || budget || flight !== 99 || visa || style || favourites.checked;
    var visible = 0;
    cards.forEach(function (card) {
      var slug = card.dataset.slug;
      var d = bySlug.get(slug);
      var meta = SAFRA_META[slug] || [];
      // Dubai has a known zero-hour flight. Missing data cannot satisfy an active limit.
      var hours = SAFRA_FLIGHT[slug];
      if (hours == null && d) hours = d.flight;
      var peak = (card.dataset.peak || '').split(',');
      var show = (!query || (card.dataset.search || '').toLowerCase().indexOf(query) !== -1)
        && (!months.length || months.some(function (m) { return peak.indexOf(m) !== -1; }))
        && (!budget || (d && Number.isFinite(d.lo) && d.lo >= 0 && d.lo <= budget))
        && (flight === 99 || (Number.isFinite(hours) && hours >= 0 && hours <= flight))
        && (!visa || meta[0] === visa)
        && (!style || (meta[1] || []).indexOf(style) !== -1)
        && (!favourites.checked || favs.indexOf(slug) !== -1);
      card.style.display = show ? '' : 'none';
      card.dataset.smartShow = show ? '1' : '0';
      if (show) visible++;
    });
    regions.forEach(function (region) {
      region.style.display = region.querySelector('[data-smart-show="1"]') ? '' : 'none';
    });

    // Keep unfiltered recommendations separate from search results.
    if (best) best.style.display = filtered ? 'none' : '';
    if (bestMonth) bestMonth.parentNode.style.display = filtered ? 'none' : '';
    var en = document.documentElement.lang === 'en';
    var result = en ? visible + (visible === 1 ? ' matching destination' : ' ' + labels.results)
                    : 'الوجهات المطابقة (' + visible + ')';
    if (!visible) result += en ? '. Change or clear the filters.' : '. غيّر خيارات البحث أو امسحها.';
    count.textContent = filtered ? result : (en ? 'All destinations: ' + visible : 'كل الوجهات: ' + visible + ' وجهة');
    summary.textContent = result;
  }

  search.addEventListener('input', apply);
  season.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-month], button[data-season]');
    if (!button) return;
    selectPeriod(button);
    apply();
  });
  ui.addEventListener('change', apply);
  ui.querySelector('[data-f-clear]').addEventListener('click', function () {
    ui.querySelectorAll('select').forEach(function (s) { s.selectedIndex = 0; });
    favourites.checked = false;
    selectPeriod(all);
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
  all.classList.add('light');
  selectPeriod(all);
  apply();
  return function onFavouriteChange() {
    if (favourites.checked) {
      apply();
      favourites.focus();
    }
  };
}

// --- v4: reveal animations, counters, sticky mobile CTA, nav polish ---
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
 var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

 // Mark contact nav link as CTA + highlight current page.
 var here = (location.pathname.split('/').pop() || 'index.html');
 document.querySelectorAll('nav.main a, .nav-actions a').forEach(function (a) {
 var href = (a.getAttribute('href') || '').split('/').pop();
 if (href === here && !a.classList.contains('lang-toggle')) {
  a.setAttribute('aria-current', 'page');
  var more = a.closest('.nav-more');
  if (more) more.querySelector('.nav-more-btn').classList.add('has-current');
 }
 });

 // Auto reveal: cards, bands, headings blocks.
 var targets = document.querySelectorAll(
 '.card, .cta-band, .trust-card, .searchbox, details, .note, .widget-placeholder, section .wrap > h2, section .wrap > .kicker');
 targets.forEach(function (el, i) {
 el.classList.add('reveal');
 if (el.classList.contains('card')) el.classList.add('d' + (i % 3));
 });
 if (reduced || !('IntersectionObserver' in window)) {
 targets.forEach(function (el) { el.classList.add('in'); });
 } else {
 var io = new IntersectionObserver(function (entries) {
 entries.forEach(function (en) {
 if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
 });
 }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
 targets.forEach(function (el) { io.observe(el); });
 }

 // Animated counters (real site facts only, set via data-count).
 var counters = document.querySelectorAll('.count[data-count]');
 function runCounter(el) {
 var end = parseInt(el.getAttribute('data-count'), 10) || 0;
 if (reduced) { el.textContent = end; return; }
 var start = null;
 function tick(ts) {
 if (!start) start = ts;
 var p = Math.min((ts - start) / 1300, 1);
 el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
 if (p < 1) requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
 }
 if ('IntersectionObserver' in window && !reduced) {
 var cio = new IntersectionObserver(function (entries) {
 entries.forEach(function (en) {
 if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
 });
 }, { threshold: 0.5 });
 counters.forEach(function (el) { cio.observe(el); });
 } else {
 counters.forEach(runCounter);
 }

 // iOS-style mobile bottom tab bar (frosted glass, SVG icons).
 if (!document.querySelector('.mobile-tabbar')) {
 var ico = {
 home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
 pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
 bag: '<svg viewBox="0 0 24 24"><rect x="3" y="7.5" width="18" height="13" rx="3"/><path d="M8.5 7.5V6a3.5 3.5 0 0 1 7 0v1.5"/><path d="M3 13h18"/></svg>',
 tag: '<svg viewBox="0 0 24 24"><path d="M3.5 12.5v-9h9L21 12l-8.5 8.5z"/><circle cx="8" cy="8" r="1.6"/></svg>',
 mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="m4 7 8 6 8-6"/></svg>'
 };
 var tabs = [
 ['./', ico.home, 'الرئيسية', 'Home'],
 ['destinations.html', ico.pin, 'الوجهات', 'Places'],
 ['packages.html', ico.bag, 'الباقات', 'Packages'],
 ['deals.html', ico.tag, 'العروض', 'Deals'],
 ['contact.html', ico.mail, 'تواصل', 'Contact']
 ];
 var bar = document.createElement('nav');
 bar.className = 'mobile-tabbar';
 bar.setAttribute('aria-label', 'Mobile');
 bar.innerHTML = tabs.map(function (t) {
 var active = (t[0] === './' ? here === 'index.html' : here === t[0]) ? ' class="active"' : '';
 return '<a href="' + t[0] + '"' + active + '>' + t[1] +
 '<span data-tab-ar="' + t[2] + '" data-tab-en="' + t[3] + '">' + t[2] + '</span></a>';
 }).join('');
 document.body.appendChild(bar);
 }

 // Destination quick-pick chips in hero search: fill destination + focus dates.
 document.querySelectorAll('[data-dest-pick]').forEach(function (chip) {
 chip.addEventListener('click', function () {
 var dest = document.getElementById('search-dest');
 if (dest) {
 dest.value = chip.getAttribute('data-dest-pick');
 dest.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
 var date = document.getElementById('search-date');
 setTimeout(function () { (date || dest).focus({ preventScroll: true }); }, reduced ? 0 : 550);
 }
 });
 });
});

// --- v5: bilingual AR/EN toggle (data-i18n dictionary) ---
var SAFRA_I18N = {"k1": {"ar": "تخطي إلى المحتوى", "en": "Skip to content"}, "k2": {"ar": "الرئيسية", "en": "Home"}, "k3": {"ar": "الوجهات", "en": "Destinations"}, "k4": {"ar": "باقات الرحلات", "en": "Trip packages"}, "k5": {"ar": "العروض", "en": "Deals"}, "k6": {"ar": "دليل التأشيرات", "en": "Visa guide"}, "k7": {"ar": "المدونة", "en": "Blog"}, "k8": {"ar": "الأسئلة الشائعة", "en": "FAQ"}, "k9": {"ar": "عن سَفرة", "en": "About SAFRA"}, "k10": {"ar": "اتصل بنا", "en": "Contact us"}, "k11": {"ar": "جورجيا", "en": "Georgia"}, "k12": {"ar": "المالديف", "en": "Maldives"}, "k13": {"ar": "مصر", "en": "Egypt"}, "k14": {"ar": "دليلك للسفر حول العالم بالعربية والإنجليزية — عشان تخطط رحلتك بثقة ومن غير لخبطة، من أي مكان في العالم.", "en": "Your guide to travelling the world, in Arabic and English — plan your trip with confidence, from anywhere."}, "k15": {"ar": "وجهات", "en": "Destinations"}, "k16": {"ar": "كل الوجهات (270+)", "en": "All destinations (270+)"}, "k17": {"ar": "أذربيجان", "en": "Azerbaijan"}, "k18": {"ar": "بالي", "en": "Bali"}, "k19": {"ar": "تايلاند", "en": "Thailand"}, "k20": {"ar": "تركيا", "en": "Turkey"}, "k21": {"ar": "دبي", "en": "Dubai"}, "k22": {"ar": "خطط رحلتك", "en": "Plan your trip"}, "k23": {"ar": "العروض والمواسم", "en": "Deals & seasons"}, "k24": {"ar": "عن الموقع", "en": "About the site"}, "k25": {"ar": "الإفصاح عن روابط التسويق", "en": "Affiliate disclosure"}, "k26": {"ar": "سياسة الخصوصية", "en": "Privacy policy"}, "k27": {"ar": "الشروط والأحكام", "en": "Terms & conditions"}, "k28": {"ar": "إفصاح:", "en": "Disclosure:"}, "k29": {"ar": "صفحة الإفصاح", "en": "disclosure page"}, "k30": {"ar": "© 2026 سَفرة SAFRA — safrabookings.com. كل الحقوق محفوظة.", "en": "© 2026 SAFRA — safrabookings.com. All rights reserved."}, "k31": {"ar": "موقع صغير بهدف واضح: نساعد المسافرين حول العالم يخططوا إجازاتهم بثقة، بالعربية أو الإنجليزية.", "en": "A small site with a clear goal: help travellers worldwide plan holidays with confidence, in Arabic or English."}, "k32": {"ar": "أهلًا بيك في سَفرة", "en": "Welcome to SAFRA"}, "k33": {"ar": "سَفرة (SAFRA) موقع محتوى سفر دولي بالعربية والإنجليزية، للمسافرين من أي مكان في العالم اللي بيخططوا إجازاتهم حوالين المواسم والأعياد وإجازات المدارس.", "en": "SAFRA is an international travel-content site in Arabic and English, for travellers anywhere in the world planning holidays around seasons, festivals and school breaks."}, "k34": {"ar": "مين فريق سَفرة؟", "en": "Who is Team SAFRA?"}, "k35": {"ar": "إحنا فريق سَفرة — فريق صغير متخصص في عمليات السفر، مقيم في دبي وبنخدم مسافرين حول العالم. شفنا بنفسنا قد إيه التخطيط لرحلة ممكن يبقى ملخبط: تأشيرات بتتغير، أسعار بتقفز، ومعلومات متناقضة. سَفرة محاولتنا نقدم الصورة ببساطة وصدق — نموذج تسويقي شفاف بالعمولة، من غير أسعار وهمية ولا تقييمات مخترعة.", "en": "We're Team SAFRA — a small travel-operations team based in Dubai, serving travellers worldwide. We've seen first-hand how messy trip planning can get: visas change, prices jump, information contradicts itself. SAFRA is our attempt to present the picture simply and honestly — a transparent affiliate model, with no fake prices and no invented reviews."}, "k36": {"ar": "نموذجنا باختصار", "en": "Our model in short"}, "k37": {"ar": "صفحة الإفصاح عن روابط التسويق", "en": "affiliate disclosure page"}, "k38": {"ar": "وعدنا ليك", "en": "Our promise to you"}, "k39": {"ar": "مفيش أسعار وهمية: أي رقم عندنا استرشادي ومكتوب إنه كده.", "en": "No fake prices: every figure here is indicative and labelled as such."}, "k40": {"ar": "مفيش تقييمات مخترعة ولا حجوزات وهمية.", "en": "No invented reviews and no fake bookings."}, "k41": {"ar": "معلومات التأشيرات بنقدمها كصورة عامة مع تنبيه دائم لمراجعة المصدر الرسمي.", "en": "Visa information is the general picture, always with a reminder to check official sources for your nationality."}, "k42": {"ar": "لو وجهة مش مناسبة لميزانيتك أو توقيتك، هنقولك كده.", "en": "If a destination doesn't fit your budget or timing, we'll say so."}, "k43": {"ar": "كلمنا", "en": "Talk to us"}, "k44": {"ar": "التأشيرة: الأساسيات حسب جنسيتك", "en": "Visa basics — depends on your nationality"}, "k45": {"ar": "تنبيه مهم:", "en": "Important:"}, "k46": {"ar": "أفضل وقت للزيارة", "en": "Best time to visit"}, "k47": {"ar": "فين تسكن؟", "en": "Where to stay?"}, "k48": {"ar": "خيارات إقامة إضافية", "en": "More stay options"}, "k49": {"ar": "اعرف أكتر", "en": "Learn more"}, "k50": {"ar": "أهم الحاجات اللي تعملها", "en": "Top things to do"}, "k51": {"ar": "احجز أنشطة وتجارب", "en": "Book activities & experiences"}, "k52": {"ar": "جولات منظمة", "en": "Organised tours"}, "k53": {"ar": "تذاكر وأنشطة", "en": "Tickets & activities"}, "k54": {"ar": "ميزانية استرشادية", "en": "Indicative budget"}, "k55": {"ar": "ازاي توفر؟", "en": "How to save?"}, "k56": {"ar": " شوف وجهات تانية", "en": " See other destinations"}, "k57": {"ar": "اسألنا عن رحلتك", "en": "Ask us about your trip"}, "k58": {"ar": "قارن مطارات دبي والشارقة وأبوظبي", "en": "Compare departure airports and dates"}, "k59": {"ar": "قارن الفنادق", "en": "Compare hotels"}, "k60": {"ar": "الأنشطة والتجارب", "en": "Activities & experiences"}, "k61": {"ar": "نشرة سَفرة بالإيميل", "en": "The SAFRA email newsletter"}, "k62": {"ar": "أفكار رحلات وتنبيهات مواسم للمسافرين حول العالم — رسائل قليلة ومفيدة، والاشتراك ببساطة بالإيميل.", "en": "Trip ideas and season alerts for travellers worldwide — few, useful emails, subscribe simply by email."}, "k63": {"ar": "اشترك في النشرة", "en": "Subscribe"}, "k64": {"ar": "الزر بيفتح برنامج الإيميل عندك برسالة جاهزة — مفيش بيانات بتتخزن على الموقع، وتقدر تلغي في أي وقت برد بسيط.", "en": "The button opens your email app with a ready message — no data is stored on this site, and you can unsubscribe anytime with a simple reply."}, "k65": {"ar": "سؤال عن رحلة، اقتراح وجهة، أو شراكة؟ ابعت لنا وهنرد عليك.", "en": "A trip question, destination suggestion, or partnership? Send it over and we'll reply."}, "k66": {"ar": "نموذج استفسار رحلة", "en": "Trip enquiry form"}, "k67": {"ar": "املأ التفاصيل والزر هيجهز إيميل جاهز للإرسال من برنامج الإيميل عندك — مفيش بيانات بتتخزن على الموقع.", "en": "Fill in the details and the button prepares a ready-to-send email in your email app — no data is stored on this site."}, "k68": {"ar": "وجهة تانية / مش متأكد", "en": "Another destination / not sure"}, "k69": {"ar": "جهز الإيميل وابعت", "en": "Prepare & send email"}, "k70": {"ar": "عشان نرد عليك أسرع", "en": "So we can reply faster"}, "k71": {"ar": "لو سؤالك عن رحلة، اكتب في رسالتك:", "en": "If your question is about a trip, include:"}, "k72": {"ar": "الوجهة اللي بتفكر فيها", "en": "The destination you're considering"}, "k73": {"ar": "المواعيد التقريبية وعدد الليالي", "en": "Rough dates and number of nights"}, "k74": {"ar": "عدد المسافرين (كبار وأطفال)", "en": "Travellers (adults and children)"}, "k75": {"ar": "الميزانية التقريبية بالدرهم", "en": "Rough budget"}, "k76": {"ar": "وقت الرد", "en": "Response time"}, "k77": {"ar": "يومي عمل", "en": "two business days"}, "k78": {"ar": "ملحوظة:", "en": "Note:"}, "k79": {"ar": "مثال: إجازة العيد، 5 ليالٍ", "en": "e.g. Eid holiday, 5 nights"}, "k80": {"ar": "مثال: 2 كبار + طفل", "en": "e.g. 2 adults + 1 child"}, "k81": {"ar": "شهر عسل؟ عيلة؟ أي طلبات خاصة؟", "en": "Honeymoon? Family? Any special requests?"}, "k82": {"ar": "العروض الحقيقية بتتلقط بالتوقيت، مش بالحظ", "en": "Real deals are caught by timing, not luck"}, "k83": {"ar": "مفيش عندنا أسعار وهمية ولا عدّادات ضغط. دي الطريقة اللي بنفكر بيها في صيد سعر كويس من دبي والإمارات.", "en": "No fake prices or pressure countdowns here. This is how we think about hunting a good price, wherever you fly from."}, "k84": {"ar": "تقويم المواسم من الإمارات", "en": "Season calendar"}, "k85": {"ar": "الفترة", "en": "Period"}, "k86": {"ar": "الطلب والأسعار", "en": "Demand & prices"}, "k87": {"ar": "نصيحتنا", "en": "Our advice"}, "k88": {"ar": "عيد الفطر وعيد الأضحى", "en": "Eid al-Fitr & Eid al-Adha"}, "k89": {"ar": "ذروة: الأسعار بتطلع بدري جدًا", "en": "Peak: prices rise very early"}, "k90": {"ar": "احجز قبلها بـ 2–3 شهور، واختار إلغاء مجاني", "en": "Book 2–3 months ahead, choose free cancellation"}, "k91": {"ar": "الصيف (يونيو–أغسطس)", "en": "Summer (June–August)"}, "k92": {"ar": "هروب من الحر: جورجيا وبالي مطلوبة", "en": "Heat escape: Georgia & Bali in demand"}, "k93": {"ar": "اليوم الوطني الإماراتي (أوائل ديسمبر)", "en": "UAE National Day (early December)"}, "k94": {"ar": "ويك إند طويل وطلب عالي", "en": "Long weekend, high demand"}, "k95": {"ar": "ستايكيشن دبي أو وجهة قريبة لو حجزت بدري", "en": "Dubai staycation or a nearby destination if booked early"}, "k96": {"ar": "يناير–فبراير (بعد رأس السنة)", "en": "January–February (after New Year)"}, "k97": {"ar": "أهدى وأرخص غالبًا", "en": "Calmer and usually cheaper"}, "k98": {"ar": "أحلى وقت لعروض الفنادق والأنشطة", "en": "Best time for hotel & activity deals"}, "k99": {"ar": "رمضان", "en": "Ramadan"}, "k100": {"ar": "طلب أقل على وجهات كتير", "en": "Lower demand for many destinations"}, "k101": {"ar": "أسعار حلوة لو مواعيدك مرنة، راعِ أوقات الصيام", "en": "Good prices if your dates are flexible; respect fasting hours"}, "k102": {"ar": "قواعد صيد العروض", "en": "Deal-hunting rules"}, "k103": {"ar": "المرونة بتكسب:", "en": "Flexibility wins:"}, "k104": {"ar": "قارن الإجمالي مش الليلة:", "en": "Compare the total, not the nightly rate:"}, "k105": {"ar": "الإلغاء المجاني تأمين رخيص:", "en": "Free cancellation is cheap insurance:"}, "k106": {"ar": "احجز الأنشطة بدري في الذروة:", "en": "Book activities early in peak season:"}, "k107": {"ar": "خلي بالك من \"خصم 70%\":", "en": "Beware “70% off”:"}, "k108": {"ar": "قارن عروض الفنادق", "en": "Compare hotel deals"}, "k109": {"ar": "عروض الأنشطة", "en": "Activity deals"}, "k110": {"ar": "خيارات إقامة", "en": "Stay options"}, "k111": {"ar": "أرخص الأسعار: ازاي بنوصلك ليها بصراحة؟", "en": "Cheapest prices: how we honestly get you there"}, "k112": {"ar": "مفيش موقع يقدر يضمن \"أرخص سعر في العالم\" طول الوقت — أسعار الطيران والفنادق بتتغير كل ساعة حسب الطلب والموسم وعدد الكراسي والغرف الباقية. اللي نقدر نعمله بجد: نوصلك بمنصات مقارنة وحجز معروفة تعرض الأسعار الحية وقت البحث، ونعلمك التوقيت والحيل اللي بتفرق فعلًا في السعر.", "en": "No site can guarantee “the cheapest price in the world” at all times — flight and hotel prices change hourly with demand, season and remaining seats and rooms. What we can genuinely do: connect you to well-known comparison and booking platforms showing live prices when you search, and teach you the timing and tricks that actually move the price."}, "k113": {"ar": "الأسعار الحية عند الشريك:", "en": "Live prices at the partner:"}, "k114": {"ar": "قارن أكتر من منصة:", "en": "Compare more than one platform:"}, "k115": {"ar": "احجز بدري في الذروة:", "en": "Book early for peak season:"}, "k116": {"ar": " أداة مقارنة الأسعار الحية — قيد التفعيل", "en": " Live price comparison tool — being activated"}, "k117": {"ar": "بحث الصفحة الرئيسية", "en": "homepage search"}, "k118": {"ar": "تنبيهات أسعار بالإيميل", "en": "Price alerts by email"}, "k119": {"ar": "بنبعت تنبيهات بسيطة لما نلاقي موسم حلو أو فكرة رحلة تستاهل — من غير إزعاج ومن غير بيع بياناتك. الاشتراك بالإيميل:", "en": "We send simple alerts when we spot a good season or a trip idea worth it — no spam, no selling your data. Subscribe by email:"}, "k120": {"ar": "اشترك بالتنبيهات", "en": "Subscribe to alerts"}, "k121": {"ar": "الضغط على الزر بيفتح برنامج الإيميل عندك برسالة جاهزة لينا — مفيش بيانات بتتخزن على الموقع.", "en": "The button opens your email app with a ready message to us — no data is stored on this site."}, "k122": {"ar": "مثال: جورجيا، المالديف", "en": "e.g. Georgia, Maldives"}, "k123": {"ar": "276 وجهة… رحلتك الجاية واحدة منهم ", "en": "276 destinations… your next trip is one of them "}, "k124": {"ar": "وجهات محبوبة حول العالم في مكان واحد: أدلة كاملة لأهمها، ووسوم تأشيرة استرشادية، وروابط بحث وحجز للباقي. اختر، اقرأ، واحجز عبر شركائنا بأسعارهم الرسمية.", "en": "Loved destinations worldwide in one place: full guides for the top ones, indicative visa tags, and search & booking links for the rest. Pick, read, and book through our partners at their official prices."}, "k125": {"ar": "وسوم التأشيرة استرشادية:", "en": "Visa tags are indicative:"}, "k126": {"ar": "الخليج والشرق الأوسط", "en": "Gulf & Middle East"}, "k127": {"ar": "ستايكيشن وفنادق وأنشطة في مدينتك", "en": "Staycations, hotels and city activities"}, "k128": {"ar": "التأشيرة: سهلة غالبًا", "en": "Visa: usually easy"}, "k129": {"ar": "اقرأ الدليل ", "en": "Read the guide "}, "k130": {"ar": "جزيرة ياس واللوفر وجامع الشيخ زايد", "en": "Yas Island, the Louvre and Sheikh Zayed Mosque"}, "k131": {"ar": "الدليل الكامل قريبًا — ابحث واحجز دلوقتي:", "en": "Full guide coming soon — search & book now:"}, "k132": {"ar": "أنشطة", "en": "Activities"}, "k133": {"ar": "العلا والدرعية وجدة ومكة والمدينة", "en": "AlUla, Diriyah, Jeddah, Makkah and Madinah"}, "k134": {"ar": "التأشيرة: إلكترونية", "en": "Visa: eVisa"}, "k135": {"ar": "الدوحة وسوق واقف ومتاحف عالمية", "en": "Doha, Souq Waqif and world-class museums"}, "k136": {"ar": "مسقط والوديان وصلالة الخضرا", "en": "Muscat, wadis and green Salalah"}, "k137": {"ar": "أبراج الكويت وسوق المباركية", "en": "Kuwait Towers and Souq Al-Mubarakiya"}, "k138": {"ar": "المنامة وسوقها وقلعة البحرين", "en": "Manama, its souq and Bahrain Fort"}, "k139": {"ar": "البترا ووادي رم والبحر الميت", "en": "Petra, Wadi Rum and the Dead Sea"}, "k140": {"ar": "بيروت وجبيل وجبال الأرز", "en": "Beirut, Byblos and the Cedars mountains"}, "k141": {"ar": "التأشيرة: تحتاج تأشيرة مسبقة", "en": "Visa: in advance"}, "k142": {"ar": "إسطنبول وأنطاليا وكابادوكيا", "en": "Istanbul, Antalya and Cappadocia"}, "k143": {"ar": "أهرامات ونيل وبحر أحمر", "en": "Pyramids, Nile & Red Sea"}, "k144": {"ar": "آسيا", "en": "Asia"}, "k145": {"ar": "تبليسي وجبال القوقاز وكازبيغي", "en": "Tbilisi, the Caucasus and Kazbegi"}, "k146": {"ar": "باكو وقابالا وشاكي", "en": "Baku, Gabala and Sheki"}, "k147": {"ar": "بانكوك وبوكيت وجزر وأكل شارع", "en": "Bangkok, Phuket, islands and street food"}, "k148": {"ar": "كوالالمبور ولانكاوي وأكل حلال", "en": "Kuala Lumpur, Langkawi and halal food"}, "k149": {"ar": "مدينة المستقبل وسنتوسا", "en": "City of the future and Sentosa"}, "k150": {"ar": "معابد وشلالات وحقول أرز", "en": "Temples, waterfalls and rice fields"}, "k151": {"ar": "هانوي وخليج ها لونغ وهوي آن", "en": "Hanoi, Ha Long Bay and Hoi An"}, "k152": {"ar": "بوراكاي وبالاوان وجزر لا تنتهي", "en": "Boracay, Palawan and endless islands"}, "k153": {"ar": "دلهي وتاج محل وكيرالا الخضرا", "en": "Delhi, the Taj Mahal and green Kerala"}, "k154": {"ar": "شاي وجبال وشواطئ وسفاري", "en": "Tea country, mountains, beaches and safari"}, "k155": {"ar": "طوكيو وكيوتو وجبل فوجي", "en": "Tokyo, Kyoto and Mount Fuji"}, "k156": {"ar": "سيول وقصورها وأكلها الشهير", "en": "Seoul, its palaces and famous food"}, "k157": {"ar": "أوروبا", "en": "Europe"}, "k158": {"ar": "برشلونة ومدريد والأندلس", "en": "Barcelona, Madrid and Andalusia"}, "k159": {"ar": "روما وفلورنسا والبندقية", "en": "Rome, Florence and Venice"}, "k160": {"ar": "أثينا وسانتوريني والجزر", "en": "Athens, Santorini and the islands"}, "k161": {"ar": "لندن وإدنبرة ومانشستر", "en": "London, Edinburgh and Manchester"}, "k162": {"ar": "باريس والريفيرا الفرنسية", "en": "Paris and the French Riviera"}, "k163": {"ar": "برلين وميونخ وغابات بافاريا", "en": "Berlin, Munich and Bavarian forests"}, "k164": {"ar": "أمستردام وقنواتها وطواحينها", "en": "Amsterdam, its canals and windmills"}, "k165": {"ar": "جبال الألب وبحيرات وقطارات بانورامية", "en": "The Alps, lakes and panoramic trains"}, "k166": {"ar": "فيينا وسالزبورغ وهالشتات", "en": "Vienna, Salzburg and Hallstatt"}, "k167": {"ar": "لشبونة وبورتو وشواطئ الألغارف", "en": "Lisbon, Porto and Algarve beaches"}, "k168": {"ar": "أفريقيا", "en": "Africa"}, "k169": {"ar": "مراكش وفاس وشفشاون والصحراء", "en": "Marrakech, Fes, Chefchaouen and the desert"}, "k170": {"ar": "سفاري ماساي مارا ونيروبي", "en": "Maasai Mara safari and Nairobi"}, "k171": {"ar": "كيب تاون وسفاري كروغر", "en": "Cape Town and Kruger safari"}, "k172": {"ar": "تونس العاصمة وسيدي بوسعيد والحمامات", "en": "Tunis, Sidi Bou Said and Hammamet"}, "k173": {"ar": "شواطئ وبهارات ومدينة حجرية", "en": "Beaches, spices and Stone Town"}, "k174": {"ar": "جزر وشواطئ", "en": "Islands & beaches"}, "k175": {"ar": "فيلات فوق الميه وشهر عسل", "en": "Overwater villas and honeymoons"}, "k176": {"ar": "شواطئ وجبال وشلالات", "en": "Beaches, mountains and waterfalls"}, "k177": {"ar": "جزر جرانيت ومياه فيروزية", "en": "Granite islands and turquoise water"}, "k178": {"ar": "شواطئ متوسطية ومدن قديمة", "en": "Mediterranean beaches and old towns"}, "k179": {"ar": "فاليتا وجزر صغيرة وتاريخ فرسان", "en": "Valletta, small islands and Knights' history"}, "k180": {"ar": "شوف تقويم المواسم وقواعد صيد العروض ", "en": "See the season calendar and deal-hunting rules "}, "k181": {"ar": "مثال: جورجيا، Thailand، جزر، شنغن…", "en": "e.g. Georgia, Thailand, islands, Schengen…"}, "k182": {"ar": "كل اللي محتاج تعرفه عن طريقة شغل سَفرة قبل ما تحجز أي رحلة.", "en": "Everything you need to know about how SAFRA works before booking any trip."}, "k183": {"ar": "ازاي سَفرة بتكسب؟", "en": "How does SAFRA earn?"}, "k184": {"ar": "من عمولات تسويقية بيدفعها شركاء الحجز لما تحجز من روابطنا. إحنا موقع محتوى وروابط، مش وكالة سفر، والتفاصيل في صفحة الإفصاح.", "en": "From affiliate commissions paid by booking partners when you book through our links. We're a content-and-links site, not a travel agency — details on the disclosure page."}, "k185": {"ar": "هل الحجز من روابطكم أغلى؟", "en": "Is booking through your links more expensive?"}, "k186": {"ar": "لأ، السعر اللي بتدفعه هو سعر موقع الحجز نفسه، والعمولة بتتخصم من هامش الشريك مش من جيبك. دايمًا قارن السعر النهائي قبل الدفع.", "en": "No — you pay the booking site's own price, and the commission comes out of the partner's margin, not your pocket. Always compare the final price before paying."}, "k187": {"ar": "مين مسؤول عن الإلغاء والتعديل؟", "en": "Who handles cancellations and changes?"}, "k188": {"ar": "موقع الحجز اللي دفعت عنده هو المسؤول عن شروط الإلغاء والتعديل والاسترداد. احتفظ برقم الحجز وراجع سياسة الإلغاء قبل الدفع، خصوصًا في مواسم الذروة.", "en": "The booking site you paid is responsible for cancellation, change and refund terms. Keep your booking reference and check the cancellation policy before paying, especially in peak season."}, "k189": {"ar": "هل أقدر أطلب رحلة متفصلة؟", "en": "Can I request a tailored trip?"}, "k190": {"ar": "أيوه، ابعت استفسارك من صفحة اتصل بنا (الوجهة، المواعيد، عدد المسافرين، الميزانية) وهنرد بأفكار وروابط مقارنة. الحجز والدفع بيتموا عند الشركاء مباشرة.", "en": "Yes — send your enquiry from the contact page (destination, dates, travellers, budget) and we'll reply with ideas and comparison links. Booking and payment happen directly with partners."}, "k191": {"ar": "هل الدفع آمن؟", "en": "Is payment safe?"}, "k192": {"ar": "الدفع بيتم على موقع الشريك نفسه ببوابات دفع معروفة. سَفرة ما بتطلبش بيانات بطاقتك أبدًا، لا على الموقع ولا بالإيميل. لو حد طلبها باسم سَفرة، ده مش إحنا.", "en": "Payment happens on the partner's own site through well-known payment gateways. SAFRA never asks for your card details, on the site or by email. If anyone asks in SAFRA's name, it's not us."}, "k193": {"ar": "هل الأسعار اللي عندكم نهائية؟", "en": "Are your prices final?"}, "k194": {"ar": "لأ، كل الأرقام استرشادية للتخطيط وبتتغير حسب الموسم وتوقيت الحجز. السعر النهائي هو اللي بيظهر على موقع الشريك وقت الحجز.", "en": "No — all figures are indicative for planning and change with season and booking timing. The final price is the one on the partner's site when you book."}, "k195": {"ar": "أبدأ منين في التخطيط؟", "en": "Where do I start planning?"}, "k196": {"ar": "ابدأ بدليل التأشيرات عشان تتأكد من متطلبات وجهتك من مصدر رسمي، وبعدين اقرأ دليل الوجهة، وقارن الفنادق والأنشطة من الروابط.", "en": "Start with the visa guide to confirm your destination's requirements for your nationality from an official source, then read the destination guide, and compare hotels and activities through the links."}, "k197": {"ar": "هل بتشتغلوا مع شركات أو مجموعات؟", "en": "Do you work with companies or groups?"}, "k198": {"ar": "ابعت لنا بالإيميل تفاصيل احتياجك وهنرد خلال يومي عمل عادةً.", "en": "Email us your requirements and we usually reply within two business days."}, "k199": {"ar": "تواصل معانا", "en": "Contact us"}, "k200": {"ar": "جبال وقهوة وأسعار حنينة", "en": "Mountains, coffee, kind prices"}, "k201": {"ar": "شهر عسل ما يتنسيش", "en": "An unforgettable honeymoon"}, "k202": {"ar": "ويك إند طويل يكفي", "en": "A long weekend is enough"}, "k203": {"ar": "بلغتك، وبسعر الشريك الرسمي", "en": "in your language, at the partner's official price"}, "k204": {"ar": "سَفرة بيوصلك بأشهر وجهات الإجازات حول العالم: أدلة عملية بالعربية والإنجليزية، أساسيات تأشيرات موضحة، وباقات جاهزة بأفكار حقيقية — وتحجز عبر شركائنا بأسعارهم الرسمية، من غير أي زيادة عليك.", "en": "SAFRA connects you with the world's favourite holiday destinations: practical guides in Arabic and English, clear visa basics, and ready-made package ideas — and you book through our partners at their official prices, with no markup from us."}, "k205": {"ar": " ابحث واحجز دلوقتي", "en": " Search & book now"}, "k206": {"ar": "شوف الباقات الجاهزة", "en": "See ready-made packages"}, "k207": {"ar": " من غير أسعار وهمية &nbsp;·&nbsp; الحجز والدفع عند الشريك مباشرة &nbsp;·&nbsp; دعم بالإيميل بالعربية والإنجليزية", "en": " No fake prices &nbsp;·&nbsp; Book & pay directly with the partner &nbsp;·&nbsp; Email support in Arabic & English"}, "k208": {"ar": "من جورجيا للمالديف لأوروبا — وجهات محبوبة للمسافرين من كل مكان", "en": "From Georgia to the Maldives to Europe — loved by travellers everywhere"}, "k209": {"ar": "الصورة العامة لكل وجهة — والتفاصيل دايمًا حسب جنسيتك، فراجع المصدر الرسمي", "en": "The general picture for each destination — details always depend on your nationality, so check official sources"}, "k210": {"ar": "بتدفع نفس سعر موقع الحجز — عمولتنا من الشريك، مش من جيبك", "en": "You pay the booking site's own price — our commission comes from the partner, not your pocket"}, "k211": {"ar": "ابعت وجهتك ومواعيدك وهنرد بأفكار عملية وروابط مفيدة", "en": "Send your destination and dates and we'll reply with practical ideas and useful links"}, "k212": {"ar": "ابدأ من هنا ", "en": "Start here "}, "k213": {"ar": "واحجز في دقائق", "en": "book in minutes"}, "k214": {"ar": "بحث مباشر على مواقع حجز معروفة في تبويب جديد، وبأسعارهم الرسمية لحظة بلحظة. اختر وجهة جاهزة أو اكتب وجهتك:", "en": "Live search on well-known booking sites in a new tab, at their official real-time prices. Pick a destination or type your own:"}, "k215": {"ar": " تبليسي", "en": " Tbilisi"}, "k216": {"ar": " المالديف", "en": " Maldives"}, "k217": {"ar": " إسطنبول", "en": " Istanbul"}, "k218": {"ar": " بالي", "en": " Bali"}, "k219": {"ar": " بانكوك", "en": " Bangkok"}, "k220": {"ar": " القاهرة", "en": " Cairo"}, "k221": {"ar": " طيران", "en": " Flights"}, "k222": {"ar": " فنادق", "en": " Hotels"}, "k223": {"ar": " أنشطة", "en": " Activities"}, "k224": {"ar": "ابحث عن طيران", "en": "Search flights"}, "k225": {"ar": "البحث بيفتح موقع المزود (Google Flights للطيران، Booking.com للفنادق، Klook للأنشطة) من غير معاملات تسويقية حاليًا. الأسعار والتوفر النهائي عند المزود وقت الحجز — وقارن براحتك، إحنا ما بنزوّدش عليك حاجة.", "en": "Search opens the provider's site (Google Flights for flights, Booking.com for hotels, Klook for activities). Final prices and availability are the provider's at booking time — compare freely, we never add a markup."}, "k226": {"ar": "أو احجز عبر شركائنا (روابط قيد التفعيل):", "en": "Or book through our partners:"}, "k227": {"ar": "فنادق Agoda", "en": "Agoda hotels"}, "k228": {"ar": "أنشطة Klook", "en": "Klook activities"}, "k229": {"ar": "جولات Viator", "en": "Viator tours"}, "k230": {"ar": "محول عملات سريع", "en": "Quick currency converter"}, "k231": {"ar": "أسعار تقريبية استرشادية (ديسمبر 2026) للتخطيط بس — سعر الصرف الحقيقي عند البنك أو الصرافة وقت التحويل.", "en": "Indicative approximate rates (December 2026) for planning only — the real rate is your bank's or exchange office's at conversion time."}, "k232": {"ar": "درهم AED", "en": "UAE dirham AED"}, "k233": {"ar": "دولار USD", "en": "US dollar USD"}, "k234": {"ar": "جنيه EGP", "en": "Egyptian pound EGP"}, "k235": {"ar": "يورو EUR", "en": "Euro EUR"}, "k236": {"ar": "جنيه إسترليني GBP", "en": "British pound GBP"}, "k237": {"ar": "الأكثر طلبًا ", "en": "Most loved "}, "k238": {"ar": "وبنفهمها", "en": "and understand"}, "k239": {"ar": "اخترنا وجهات محبوبة عالميًا: مناسبة للعائلات والأزواج والمسافرين المنفردين، وقيمتها حقيقية مقابل فلوسها.", "en": "Globally loved destinations: great for families, couples and solo travellers, with real value for money."}, "k240": {"ar": "GEORGIA · قوقاز", "en": "GEORGIA · Caucasus"}, "k241": {"ar": "الأقرب والأسهل من دبي", "en": "Easy, green and great value"}, "k242": {"ar": "تبليسي وجبال القوقاز وكازبيغي — طبيعة خضرا وأسعار حنينة ورحلة قصيرة من دبي.", "en": "Tbilisi, the Caucasus mountains and Kazbegi — green nature and kind prices."}, "k243": {"ar": "AZERBAIJAN · بحر قزوين", "en": "AZERBAIJAN · Caspian Sea"}, "k244": {"ar": "باكو في ويك إند طويل", "en": "Baku in a long weekend"}, "k245": {"ar": "باكو مزيج غريب وجميل بين الشرق وأوروبا، وجبال قابالا وشاكي على بعد ساعات.", "en": "Baku blends East and Europe beautifully, with Gabala and Sheki mountains a few hours away."}, "k246": {"ar": "MALDIVES · محيط هندي", "en": "MALDIVES · Indian Ocean"}, "k247": {"ar": "شهر عسل وإجازة العمر", "en": "Honeymoon of a lifetime"}, "k248": {"ar": "مياه فيروزية وفيلات فوق الميه. غالية لو غلطت في الاختيارات، وذكية لو خططت صح.", "en": "Turquoise water and overwater villas. Pricey if you choose wrong, smart if you plan right."}, "k249": {"ar": "BALI · إندونيسيا", "en": "BALI · Indonesia"}, "k250": {"ar": "طبيعة وثقافة بميزانية ذكية", "en": "Nature & culture on a smart budget"}, "k251": {"ar": "معابد وحقول أرز وشلالات وشواطئ — وجهة غنية بالتجربة وقيمة ممتازة مقابل الفلوس.", "en": "Temples, rice fields, waterfalls and beaches — rich experiences, excellent value."}, "k252": {"ar": "EGYPT · النيل والبحر الأحمر", "en": "EGYPT · Nile & Red Sea"}, "k253": {"ar": "من القاهرة وإسكندرية لأسوان والبحر الأحمر: تاريخ عظيم وشواطئ عالمية وإجازات تستاهل تتعمل صح.", "en": "From Cairo and Alexandria to Aswan and the Red Sea: great history and world-class beaches."}, "k254": {"ar": "DUBAI · الإمارات", "en": "DUBAI · UAE"}, "k255": {"ar": "إجازة من غير ما تسافر", "en": "A holiday without flying"}, "k256": {"ar": "ستايكيشن وفنادق وأنشطة للعيلة والضيوف — اكتشف مدينتك بعين سائح.", "en": "Staycations, hotels and activities for family and guests — see the city through a visitor's eyes."}, "k257": {"ar": "شوف كل الوجهات (40+) ", "en": "See all destinations (40+) "}, "k258": {"ar": "٣ خطوات بس", "en": "Just 3 steps"}, "k259": {"ar": "بتشتغل؟", "en": "works"}, "k260": {"ar": "ببساطة وشفافية كاملة.", "en": "Simply, and with full transparency."}, "k261": {"ar": "اقرأ الدليل", "en": "Read the guide"}, "k262": {"ar": "كل وجهة ليها دليل عملي: التأشيرة، الموسم، مناطق السكن، والأنشطة اللي تستاهل.", "en": "Every destination has a practical guide: visa, season, where to stay, and what's worth doing."}, "k263": {"ar": "قارن واحجز", "en": "Compare & book"}, "k264": {"ar": "روابط الحجز بتوديك لمواقع شركاء معروفين زي منصات الفنادق والأنشطة، وهناك بتكمل حجزك بأمان وبشروطهم.", "en": "Booking links take you to well-known partner sites for hotels and activities, where you complete your booking safely under their terms."}, "k265": {"ar": "سافر وانت مطمن", "en": "Travel with peace of mind"}, "k266": {"ar": "لو حجزت من روابطنا ممكن ناخد عمولة صغيرة من الشريك — من غير أي زيادة عليك. كده بنقدر نطوّر المحتوى.", "en": "If you book through our links we may earn a small partner commission — at no extra cost to you. That's how we keep improving."}, "k267": {"ar": "ليه تحجز من هنا؟", "en": "Why book through us?"}, "k268": {"ar": "سَفرة؟", "en": "SAFRA?"}, "k269": {"ar": "لأن تخطيط رحلة دولية مليان أسئلة عن التأشيرات والمواسم والميزانيات — وإحنا بنجاوب عليها ببساطة وصدق.", "en": "Because planning an international trip raises endless questions about visas, seasons and budgets — and we answer them simply and honestly."}, "k270": {"ar": "كلام عملي مش إعلاني", "en": "Practical, not promotional"}, "k271": {"ar": "بنقولك إمتى الوجهة غالية، وإمتى التأشيرة محتاجة تجهيز بدري، وفين ممكن توفر بجد.", "en": "We tell you when a destination is expensive, when a visa needs early prep, and where you can genuinely save."}, "k272": {"ar": "بالعربية والإنجليزية", "en": "In Arabic & English"}, "k273": {"ar": "محتوى مكتوب للمسافرين حول العالم، بأمثلة عملية وميزانيات استرشادية واضحة.", "en": "Written for travellers worldwide, with practical examples and clear indicative budgets."}, "k274": {"ar": "شفافية في الربح", "en": "Transparent earnings"}, "k275": {"ar": "نموذجنا تسويقي بالعمولة ومعلن بوضوح. مفيش أسعار مخفية ولا حجوزات وهمية.", "en": "Our affiliate model is declared openly. No hidden prices, no fake bookings."}, "k276": {"ar": "⏰ توقيت الحجز بيفرق", "en": "⏰ Timing matters"}, "k277": {"ar": "واللي بيحجز بدري بيكسب", "en": "early bookers win"}, "k278": {"ar": "أعياد وإجازات مدارس ومواسم ذروة: كل ما قربت من الموسم، الأسعار والتوفر بيضيقوا. شوف تقويم المواسم واختار توقيتك بذكاء، أو فعّل تنبيهات الأسعار بالإيميل.", "en": "Holidays, school breaks and peak seasons: the closer to the season, the tighter prices and availability get. Check the season calendar and time it smartly, or get price alerts by email."}, "k279": {"ar": " شوف تقويم العروض والمواسم", "en": " See the deals & seasons calendar"}, "k280": {"ar": "باقات جاهزة بميزانيات استرشادية", "en": "Ready packages with indicative budgets"}, "k281": {"ar": "قبل ما تحجز", "en": "Before you book"}, "k282": {"ar": "بتتكرر", "en": "questions"}, "k283": {"ar": "صفحة الأسئلة الشائعة", "en": "FAQ page"}, "k284": {"ar": "تقويم العروض والمواسم", "en": "the deals & seasons calendar"}, "k285": {"ar": "هل سَفرة وكالة سفر؟", "en": "Is SAFRA a travel agency?"}, "k286": {"ar": "لأ. سَفرة موقع محتوى وروابط تسويقية: بنرشدك وبنوصلك بمنصات حجز معروفة، والحجز والدفع بيتموا عندهم مباشرة وبشروطهم.", "en": "No. SAFRA is a content and affiliate-links site: we guide you and connect you to well-known booking platforms, and booking and payment happen directly with them under their terms."}, "k287": {"ar": "هل الأسعار اللي في الأدلة نهائية؟", "en": "Are the prices in the guides final?"}, "k288": {"ar": "لأ، أي أرقام عندنا استرشادية للتخطيط وبتتغير حسب الموسم وتاريخ الحجز. السعر النهائي دايمًا هو اللي بيظهر على موقع الشريك وقت الحجز.", "en": "No — every figure here is indicative for planning and changes with season and booking date. The final price is always the one on the partner's site when you book."}, "k289": {"ar": "هل التأشيرات سهلة لجنسيتي؟", "en": "Are visas easy for my nationality?"}, "k290": {"ar": "بتختلف من وجهة للتانية وبتتحدث باستمرار. في كل دليل بنوضح الصورة العامة وبننصحك تراجع المتطلبات الرسمية الحالية قبل الحجز.", "en": "It varies by destination and nationality and changes often. Each guide explains the general picture, and we always advise checking the current official requirements for your passport before booking."}, "k291": {"ar": "ازاي بتكسبوا؟", "en": "How do you earn?"}, "k292": {"ar": "عندك رحلة في دماغك ومحتار؟ ", "en": "Got a trip in mind and feeling torn? "}, "k293": {"ar": "ابعت لنا وجهتك ومواعيدك التقريبية وعدد المسافرين، وهنرد عليك بأفكار عملية وروابط حجز مفيدة — بالعربية أو الإنجليزية، ومن غير أي التزام.", "en": "Send us your destination, rough dates and traveller count, and we'll reply with practical ideas and useful booking links — in Arabic or English, with no obligation."}, "k294": {"ar": " راسلنا دلوقتي", "en": " Email us now"}, "k295": {"ar": "صفحة التواصل", "en": "Contact page"}, "k296": {"ar": "باقات جاهزة… اختر واطلب، وإحنا نجهزلك التفاصيل ", "en": "Ready-made packages… pick one and we'll help with the details "}, "k297": {"ar": "دي نماذج رحلات بنرشحها كتير، بميزانيات استرشادية عشان تخطط. سَفرة مش وكالة حجز: بنساعدك ترتب الفكرة، والحجز نفسه بيتم عند شركاء معروفين وبشروطهم.", "en": "Trip ideas we recommend often, with indicative budgets for planning. SAFRA is not a booking agency: we help shape the idea, and booking itself happens with well-known partners under their terms."}, "k298": {"ar": "مهم:", "en": "Important:"}, "k299": {"ar": "استرشادية", "en": "indicative"}, "k300": {"ar": "5–7 ليالٍ · للعرسان", "en": "5–7 nights · honeymooners"}, "k301": {"ar": "شهر عسل في المالديف", "en": "Maldives honeymoon"}, "k302": {"ar": "فيلا فوق الميه أو منتجع جزيرة، إفطار وعشاء، نقل بالقارب أو الطائرة المائية، وسنوركلينج.", "en": "Overwater villa or island resort, breakfast and dinner, boat or seaplane transfer, and snorkelling."}, "k303": {"ar": "12,000 – 25,000 درهم", "en": "AED 12,000 – 25,000"}, "k304": {"ar": "لشخصين تقريبًا، أرقام استرشادية للتخطيط فقط — مش سعر نهائي ولا عرض حجز.", "en": "for two people approx. Indicative planning figures only — not a final price or booking offer."}, "k305": {"ar": "عادةً بتشمل:", "en": "Usually includes:"}, "k306": {"ar": "طيران من دبي لماليه", "en": "Flights to Malé"}, "k307": {"ar": "إقامة منتجع مع نصف إقامة", "en": "Resort stay with half board"}, "k308": {"ar": "النقل الداخلي للجزيرة", "en": "Island transfer"}, "k309": {"ar": "تجربة سنوركلينج أو عشاء خاص", "en": "Snorkelling trip or private dinner"}, "k310": {"ar": " اطلب الباقة", "en": " Request this package"}, "k311": {"ar": "اقرأ دليل المالديف", "en": "Read the Maldives guide"}, "k312": {"ar": "5–6 أيام · عائلات", "en": "5–6 days · families"}, "k313": {"ar": "جورجيا للعيلة", "en": "Georgia for the family"}, "k314": {"ar": "تبليسي وكازبيغي ووادي مارتفيلي بوتيرة هادية تناسب الأطفال وكبار السن.", "en": "Tbilisi, Kazbegi and Martvili Canyon at an easy pace for kids and grandparents."}, "k315": {"ar": "6,000 – 10,000 درهم", "en": "AED 6,000 – 10,000"}, "k316": {"ar": "طيران اقتصادي من دبي", "en": "Economy flights"}, "k317": {"ar": "فندق عائلي في تبليسي", "en": "Family hotel in Tbilisi"}, "k318": {"ar": "رحلات يومية منظمة", "en": "Organised day trips"}, "k319": {"ar": "تأمين سفر أساسي", "en": "Basic travel insurance"}, "k320": {"ar": "اقرأ دليل جورجيا", "en": "Read the Georgia guide"}, "k321": {"ar": "4 أيام · ويك إند طويل", "en": "4 days · long weekend"}, "k322": {"ar": "أذربيجان بميزانية ذكية", "en": "Azerbaijan on a smart budget"}, "k323": {"ar": "باكو وقابالا: مدينة أنيقة وطبيعة جبلية من غير ما تكسر الميزانية.", "en": "Baku and Gabala: an elegant city plus mountain nature without breaking the budget."}, "k324": {"ar": "3,500 – 6,000 درهم", "en": "AED 3,500 – 6,000"}, "k325": {"ar": "طيران من دبي أو الشارقة", "en": "Flights"}, "k326": {"ar": "فندق متوسط في باكو", "en": "Mid-range hotel in Baku"}, "k327": {"ar": "جولة مدينة + يوم جبلي", "en": "City tour + mountain day"}, "k328": {"ar": "شريحة اتصال محلية", "en": "Local SIM card"}, "k329": {"ar": "اقرأ دليل أذربيجان", "en": "Read the Azerbaijan guide"}, "k330": {"ar": "7–9 أيام · أزواج وصحاب", "en": "7–9 days · couples & friends"}, "k331": {"ar": "بالي: طبيعة وثقافة", "en": "Bali: nature & culture"}, "k332": {"ar": "أوبود للطبيعة والثقافة، وأولواتو أو نوسا دوا للبحر، مع يوم شلالات.", "en": "Ubud for nature and culture, Uluwatu or Nusa Dua for the sea, plus a waterfall day."}, "k333": {"ar": "7,000 – 12,000 درهم", "en": "AED 7,000 – 12,000"}, "k334": {"ar": "طيران مع ترانزيت", "en": "Flights (usually one stop)"}, "k335": {"ar": "إقامة مقسومة بين منطقتين", "en": "Stay split between two areas"}, "k336": {"ar": "سائق خاص لأيام الجولات", "en": "Private driver for tour days"}, "k337": {"ar": "أنشطة وتذاكر معابد", "en": "Activities & temple tickets"}, "k338": {"ar": "اقرأ دليل بالي", "en": "Read the Bali guide"}, "k339": {"ar": "أسبوع · زيارة + إجازة", "en": "One week · history + beach"}, "k340": {"ar": "مصر: تاريخ وبحر أحمر", "en": "Egypt: history & Red Sea"}, "k341": {"ar": "القاهرة وإسكندرية والأهرامات، وكم يوم بحر أحمر أو رحلة نيلية قصيرة.", "en": "Cairo, Alexandria and the Pyramids, plus a few Red Sea days or a short Nile cruise."}, "k342": {"ar": "4,000 – 8,000 درهم", "en": "AED 4,000 – 8,000"}, "k343": {"ar": "طيران للقاهرة/إسكندرية", "en": "Flights to Cairo/Alexandria"}, "k344": {"ar": "إقامة مرنة قابلة للإلغاء", "en": "Flexible, cancellable stay"}, "k345": {"ar": "تنقلات داخلية", "en": "Internal transfers"}, "k346": {"ar": "يومين منتجع بحر أحمر", "en": "Two days at a Red Sea resort"}, "k347": {"ar": "اقرأ دليل مصر", "en": "Read the Egypt guide"}, "k348": {"ar": "ليلتين–3 · من غير سفر", "en": "2–3 nights · no flying"}, "k349": {"ar": "ستايكيشن دبي", "en": "Dubai staycation"}, "k350": {"ar": "فندق على البحر أو وسط المدينة، أنشطة للعيلة أو الضيوف، وعشاء يستاهل.", "en": "Beach or city hotel, activities for family or guests, and a dinner worth dressing up for."}, "k351": {"ar": "1,500 – 4,000 درهم", "en": "AED 1,500 – 4,000"}, "k352": {"ar": "إقامة فندقية بإفطار", "en": "Hotel stay with breakfast"}, "k353": {"ar": "تذاكر أنشطة مختارة", "en": "Selected activity tickets"}, "k354": {"ar": "تجربة عشاء أو رحلة بحرية", "en": "Dinner experience or boat trip"}, "k355": {"ar": "دخول مبكر/خروج متأخر لو متاح", "en": "Early check-in/late checkout if available"}, "k356": {"ar": "اقرأ دليل دبي", "en": "Read the Dubai guide"}, "k357": {"ar": "عايز رحلة على مقاسك؟", "en": "Want a trip tailored to you?"}, "k358": {"ar": "ابعت وجهتك ومواعيدك وميزانيتك، وهنرد بأفكار عملية وروابط مقارنة.", "en": "Send your destination, dates and budget, and we'll reply with practical ideas and comparison links."}, "k359": {"ar": "املأ نموذج الاستفسار", "en": "Fill the enquiry form"}, "k360": {"ar": "الوجهة", "en": "Destination"}};
var SAFRA_TITLES = {"azerbaijan.html": {"ar": "السفر إلى أذربيجان وباكو من دبي | دليل سَفرة", "en": "Travel to Azerbaijan | SAFRA guide"}, "bali.html": {"ar": "السفر إلى بالي | دليل سَفرة SAFRA", "en": "Travel to Bali | SAFRA guide"}, "dubai.html": {"ar": "أفكار إجازة وستايكيشن في دبي | سَفرة", "en": "Travel to Dubai | SAFRA guide"}, "egypt.html": {"ar": "السفر إلى مصر من الإمارات: أفكار رحلات | سَفرة", "en": "Travel to Egypt | SAFRA guide"}, "georgia.html": {"ar": "السفر إلى جورجيا | دليل سَفرة SAFRA", "en": "Travel to Georgia | SAFRA guide"}, "greece.html": {"ar": "السفر إلى اليونان | دليل سَفرة SAFRA", "en": "Travel to Greece | SAFRA guide"}, "italy.html": {"ar": "السفر إلى إيطاليا | دليل سَفرة SAFRA", "en": "Travel to Italy | SAFRA guide"}, "malaysia.html": {"ar": "السفر إلى ماليزيا | دليل سَفرة SAFRA", "en": "Travel to Malaysia | SAFRA guide"}, "maldives.html": {"ar": "السفر إلى المالديف من دبي: دليل عملي | سَفرة", "en": "Travel to the Maldives | SAFRA guide"}, "morocco.html": {"ar": "السفر إلى المغرب | دليل سَفرة SAFRA", "en": "Travel to Morocco | SAFRA guide"}, "oman.html": {"ar": "السفر إلى عُمان | دليل سَفرة SAFRA", "en": "Travel to Oman | SAFRA guide"}, "qatar.html": {"ar": "السفر إلى قطر | دليل سَفرة SAFRA", "en": "Travel to Qatar | SAFRA guide"}, "saudi.html": {"ar": "السفر إلى السعودية | دليل سَفرة SAFRA", "en": "Travel to Saudi Arabia | SAFRA guide"}, "singapore.html": {"ar": "السفر إلى سنغافورة | دليل سَفرة SAFRA", "en": "Travel to Singapore | SAFRA guide"}, "spain.html": {"ar": "السفر إلى إسبانيا | دليل سَفرة SAFRA", "en": "Travel to Spain | SAFRA guide"}, "thailand.html": {"ar": "السفر إلى تايلاند | دليل سَفرة SAFRA", "en": "Travel to Thailand | SAFRA guide"}, "turkey.html": {"ar": "السفر إلى تركيا | دليل سَفرة SAFRA", "en": "Travel to Turkey | SAFRA guide"}, "uk.html": {"ar": "السفر إلى بريطانيا | دليل سَفرة SAFRA", "en": "Travel to the United Kingdom | SAFRA guide"}};
(function () {
 var saved = null;
 try { saved = localStorage.getItem('safra-lang'); } catch (e) {}
 var lang = (saved === 'en' || saved === 'ar') ? saved : 'ar';
 var __page = location.pathname.split('/').pop() || 'index.html';
 var __counterparts = ['404.html', 'about.html', 'affiliate-disclosure.html', 'azerbaijan.html', 'bali.html', 'blog-eid-trips-from-dubai.html', 'blog-georgia-visa.html', 'blog-maldives-budget.html', 'blog.html', 'contact.html', 'deals.html', 'destinations.html', 'dubai.html', 'egypt.html', 'faq.html', 'georgia.html', 'greece.html', 'index.html', 'italy.html', 'malaysia.html', 'maldives.html', 'morocco.html', 'oman.html', 'packages.html', 'privacy.html', 'qatar.html', 'saudi.html', 'singapore.html', 'spain.html', 'terms.html', 'thailand.html', 'turkey.html', 'uk.html', 'visa-guide.html'];
 if (location.pathname.indexOf('/en/') !== -1) lang = 'en';
 else if (__counterparts.indexOf(__page) !== -1) lang = 'ar';
 function apply(l) {
 lang = l;
 try { localStorage.setItem('safra-lang', l); } catch (e) {}
 document.documentElement.lang = l;
 document.documentElement.dir = l === 'en' ? 'ltr' : 'rtl';
 document.querySelectorAll('[data-i18n]').forEach(function (el) {
 var e = SAFRA_I18N[el.getAttribute('data-i18n')];
 if (e) el.innerHTML = e[l];
 });
 document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
 var e = SAFRA_I18N[el.getAttribute('data-i18n-ph')];
 if (e) el.setAttribute('placeholder', e[l]);
 });
 var page = location.pathname.split('/').pop() || 'index.html';
 if (SAFRA_TITLES[page]) document.title = SAFRA_TITLES[page][l];
 document.querySelectorAll('[data-lang-opt]').forEach(function (el) {
 el.classList.toggle('active', el.getAttribute('data-lang-opt') === l);
 });
 var btn = document.getElementById('search-btn');
 if (btn && !btn.dataset.touched) btn.textContent = l === 'en' ? 'Search flights' : 'ابحث عن طيران';
 if (window.__safraLangHook) window.__safraLangHook(l);
 }
 window.__safraApplyLang = apply;
 window.__safraLang = function () { return lang; };
 document.addEventListener('DOMContentLoaded', function () {
 var t = document.getElementById('lang-toggle');
 if (t) t.addEventListener('click', function () { apply(lang === 'en' ? 'ar' : 'en'); });
 apply(lang);
 });
 // Apply immediately too (script is at end of body) to avoid language flash.
 apply(lang);
})();

// v5: keep dynamic widgets in sync with language toggle.
window.__safraLangHook = function (l) {
 document.querySelectorAll('[data-i18n-cta="search"]').forEach(function (a) {
 a.textContent = l === 'en' ? ' Search now' : ' ابحث الآن';
 });
 document.querySelectorAll('[data-i18n-cta="mail"]').forEach(function (a) {
 a.textContent = l === 'en' ? ' Email us' : ' راسلنا';
 });
 document.querySelectorAll('[data-tab-ar]').forEach(function (s) {
 s.textContent = l === 'en' ? s.getAttribute('data-tab-en') : s.getAttribute('data-tab-ar');
 });
 var amt = document.getElementById('conv-amount');
 if (amt) amt.dispatchEvent(new Event('input'));
 var ds = document.getElementById('dest-search');
 if (ds) ds.dispatchEvent(new Event('input'));
};
if (window.__safraApplyLang) window.__safraApplyLang(window.__safraLang());

// v6 seasonality: best-right-now, where-this-month.
var SAFRA_DEST=[{"slug": "dubai", "en": "Dubai", "ar": "دبي", "peak": [11, 12, 1, 2, 3], "lo": 900, "hi": 2200}, {"slug": "abu-dhabi", "en": "Abu Dhabi", "ar": "أبوظبي", "peak": [11, 12, 1, 2, 3], "lo": 800, "hi": 2000}, {"slug": "saudi", "en": "Saudi Arabia", "ar": "السعودية", "peak": [11, 12, 1, 2, 3], "lo": 1800, "hi": 4000}, {"slug": "qatar", "en": "Qatar", "ar": "قطر", "peak": [11, 12, 1, 2, 3], "lo": 1500, "hi": 3500}, {"slug": "oman", "en": "Oman", "ar": "عُمان", "peak": [10, 11, 12, 1, 2, 3], "lo": 1500, "hi": 3500}, {"slug": "kuwait", "en": "Kuwait", "ar": "الكويت", "peak": [11, 12, 1, 2, 3], "lo": 1200, "hi": 3000}, {"slug": "bahrain", "en": "Bahrain", "ar": "البحرين", "peak": [11, 12, 1, 2, 3], "lo": 1200, "hi": 3000}, {"slug": "jordan", "en": "Jordan", "ar": "الأردن", "peak": [3, 4, 5, 9, 10, 11], "lo": 2000, "hi": 4000}, {"slug": "lebanon", "en": "Lebanon", "ar": "لبنان", "peak": [4, 5, 6, 9, 10], "lo": 2000, "hi": 4000}, {"slug": "turkey", "en": "Turkey", "ar": "تركيا", "peak": [4, 5, 6, 9, 10], "lo": 2500, "hi": 4500}, {"slug": "egypt", "en": "Egypt", "ar": "مصر", "peak": [10, 11, 12, 1, 2, 3, 4], "lo": 2000, "hi": 4000}, {"slug": "georgia", "en": "Georgia", "ar": "جورجيا", "peak": [5, 6, 7, 8, 9, 10], "lo": 2800, "hi": 4500}, {"slug": "azerbaijan", "en": "Azerbaijan", "ar": "أذربيجان", "peak": [4, 5, 6, 9, 10], "lo": 2200, "hi": 3800}, {"slug": "thailand", "en": "Thailand", "ar": "تايلاند", "peak": [11, 12, 1, 2], "lo": 3000, "hi": 5500}, {"slug": "malaysia", "en": "Malaysia", "ar": "ماليزيا", "peak": [12, 1, 2, 6, 7, 8], "lo": 2800, "hi": 5000}, {"slug": "singapore", "en": "Singapore", "ar": "سنغافورة", "peak": [2, 3, 4, 7, 8], "lo": 3500, "hi": 6500}, {"slug": "bali", "en": "Bali", "ar": "بالي", "peak": [4, 5, 6, 7, 8, 9, 10], "lo": 3500, "hi": 6000}, {"slug": "vietnam", "en": "Vietnam", "ar": "فيتنام", "peak": [11, 12, 1, 2, 3, 4], "lo": 2800, "hi": 5000}, {"slug": "philippines", "en": "Philippines", "ar": "الفلبين", "peak": [12, 1, 2, 3, 4], "lo": 3000, "hi": 5500}, {"slug": "india", "en": "India", "ar": "الهند", "peak": [11, 12, 1, 2, 3], "lo": 2000, "hi": 4500}, {"slug": "sri-lanka", "en": "Sri Lanka", "ar": "سريلانكا", "peak": [12, 1, 2, 3], "lo": 2500, "hi": 5000}, {"slug": "japan", "en": "Japan", "ar": "اليابان", "peak": [3, 4, 10, 11], "lo": 6000, "hi": 11000}, {"slug": "south-korea", "en": "South Korea", "ar": "كوريا الجنوبية", "peak": [4, 5, 9, 10], "lo": 4500, "hi": 8000}, {"slug": "spain", "en": "Spain", "ar": "إسبانيا", "peak": [5, 6, 9, 10], "lo": 4500, "hi": 8000}, {"slug": "italy", "en": "Italy", "ar": "إيطاليا", "peak": [5, 6, 9, 10], "lo": 4500, "hi": 8500}, {"slug": "greece", "en": "Greece", "ar": "اليونان", "peak": [5, 6, 9, 10], "lo": 4000, "hi": 7500}, {"slug": "uk", "en": "United Kingdom", "ar": "بريطانيا", "peak": [5, 6, 7, 8, 9], "lo": 5500, "hi": 10000}, {"slug": "france", "en": "France", "ar": "فرنسا", "peak": [5, 6, 9, 10], "lo": 5500, "hi": 10000}, {"slug": "germany", "en": "Germany", "ar": "ألمانيا", "peak": [5, 6, 9, 10, 12], "lo": 4500, "hi": 8500}, {"slug": "netherlands", "en": "Netherlands", "ar": "هولندا", "peak": [4, 5, 6, 9], "lo": 5000, "hi": 9000}, {"slug": "switzerland", "en": "Switzerland", "ar": "سويسرا", "peak": [6, 7, 8, 9, 12, 1, 2], "lo": 7000, "hi": 13000}, {"slug": "austria", "en": "Austria", "ar": "النمسا", "peak": [5, 6, 9, 12], "lo": 4500, "hi": 8500}, {"slug": "portugal", "en": "Portugal", "ar": "البرتغال", "peak": [5, 6, 9, 10], "lo": 4000, "hi": 7500}, {"slug": "morocco", "en": "Morocco", "ar": "المغرب", "peak": [3, 4, 5, 10, 11], "lo": 3500, "hi": 6500}, {"slug": "kenya", "en": "Kenya", "ar": "كينيا", "peak": [7, 8, 9, 10, 1, 2], "lo": 6000, "hi": 12000}, {"slug": "south-africa", "en": "South Africa", "ar": "جنوب أفريقيا", "peak": [11, 12, 1, 2, 3], "lo": 5500, "hi": 11000}, {"slug": "tunisia", "en": "Tunisia", "ar": "تونس", "peak": [5, 6, 9, 10], "lo": 3000, "hi": 5500}, {"slug": "zanzibar", "en": "Zanzibar", "ar": "زنجبار", "peak": [6, 7, 8, 9, 10, 12, 1, 2], "lo": 4500, "hi": 9000}, {"slug": "maldives", "en": "Maldives", "ar": "المالديف", "peak": [11, 12, 1, 2, 3, 4], "lo": 6000, "hi": 12500}, {"slug": "mauritius", "en": "Mauritius", "ar": "موريشيوس", "peak": [5, 6, 7, 8, 9, 10, 11], "lo": 5500, "hi": 11000}, {"slug": "seychelles", "en": "Seychelles", "ar": "سيشل", "peak": [4, 5, 10, 11], "lo": 6500, "hi": 13000}, {"slug": "cyprus", "en": "Cyprus", "ar": "قبرص", "peak": [5, 6, 9, 10], "lo": 3000, "hi": 6000}, {"slug": "malta", "en": "Malta", "ar": "مالطا", "peak": [5, 6, 9, 10], "lo": 3500, "hi": 6500}];
if(window.SAFRA_WORLD_DEST){var __seen={};SAFRA_DEST.forEach(function(d){__seen[d.slug]=1;});window.SAFRA_WORLD_DEST.forEach(function(d){if(!__seen[d.slug])SAFRA_DEST.push(d);});}
document.addEventListener('DOMContentLoaded',function(){
  var lang=document.documentElement.lang==='en'?'en':'ar';
  var now=new Date().getMonth()+1;
  var monthNames={ar:["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],en:["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]};
  document.querySelectorAll('[data-current-month]').forEach(function(el){el.textContent=monthNames[lang][now-1];});
  function cardHTML(d){
    var name=lang==='en'?d.en:d.ar;
    var guide=['georgia','azerbaijan','maldives','bali','egypt','dubai','turkey','thailand','malaysia','singapore','saudi','qatar','oman','morocco','spain','italy','greece','uk'].indexOf(d.slug)!==-1;
    var href=guide?d.slug+'.html':'destinations.html';
    return '<article class="card"><span class="tag">'+monthNames[lang][now-1]+'</span><h3>'+name+'</h3><p>'+(lang==='en'?'At its seasonal peak now. Indicative budget pp: AED ':'في ذروة موسمها الآن. ميزانية استرشادية للشخص: AED ')+d.lo.toLocaleString()+' – '+d.hi.toLocaleString()+'</p><div class="go"><a href="'+href+'">'+(lang==='en'?'Explore':'اكتشف')+'</a></div></article>';
  }
  var peakNow=SAFRA_DEST.filter(function(d){return d.peak.indexOf(now)!==-1;});
  document.querySelectorAll('[data-best-now]').forEach(function(el){el.innerHTML=peakNow.slice(0,6).map(cardHTML).join('');});
  document.querySelectorAll('[data-where-month]').forEach(function(el){el.innerHTML=peakNow.slice(0,6).map(cardHTML).join('');});
});

// v6 smart layer + tailor wizard. Pure JS, localStorage only, no backend.
var SAFRA_META={
dubai:['easy',['relaxation','shopping','family']],'abu-dhabi':['easy',['family','relaxation','culture']],saudi:['evisa',['culture','adventure']],qatar:['evisa',['shopping','relaxation']],oman:['evisa',['adventure','relaxation','culture']],kuwait:['evisa',['shopping','family']],bahrain:['evisa',['family','relaxation']],jordan:['easy',['culture','adventure']],lebanon:['hard',['culture','relaxation']],turkey:['evisa',['culture','shopping','honeymoon']],egypt:['easy',['culture','family','relaxation']],georgia:['easy',['adventure','family','relaxation']],azerbaijan:['evisa',['culture','relaxation','family']],thailand:['evisa',['relaxation','adventure','shopping','honeymoon']],malaysia:['evisa',['family','shopping','relaxation']],singapore:['evisa',['family','shopping']],bali:['evisa',['honeymoon','relaxation','adventure','culture']],vietnam:['evisa',['culture','adventure','relaxation']],philippines:['evisa',['relaxation','adventure','honeymoon']],india:['evisa',['culture','adventure']],'sri-lanka':['evisa',['relaxation','adventure','culture']],japan:['hard',['culture','shopping','family']],'south-korea':['hard',['shopping','culture']],spain:['hard',['culture','relaxation','honeymoon']],italy:['hard',['culture','honeymoon','relaxation']],greece:['hard',['honeymoon','relaxation','culture']],uk:['hard',['culture','shopping','family']],france:['hard',['culture','honeymoon','shopping']],germany:['hard',['culture','family']],netherlands:['hard',['culture','relaxation']],switzerland:['hard',['adventure','honeymoon','relaxation']],austria:['hard',['culture','relaxation']],portugal:['hard',['relaxation','culture','honeymoon']],morocco:['evisa',['culture','adventure']],kenya:['evisa',['adventure','family']],'south-africa':['hard',['adventure','relaxation']],tunisia:['easy',['relaxation','culture','family']],zanzibar:['evisa',['honeymoon','relaxation']],maldives:['easy',['honeymoon','relaxation']],mauritius:['easy',['honeymoon','relaxation','family']],seychelles:['easy',['honeymoon','relaxation']],cyprus:['hard',['relaxation','family']],malta:['hard',['culture','relaxation']]
};
var SAFRA_FLIGHT={dubai:0,'abu-dhabi':1,saudi:2,qatar:1,oman:1,kuwait:1.5,bahrain:1,jordan:3.5,lebanon:4,turkey:5,egypt:4,georgia:3.5,azerbaijan:3,thailand:6,malaysia:7,singapore:7,bali:9,vietnam:7,philippines:9,india:3.5,'sri-lanka':4.5,japan:10,'south-korea':9,spain:7.5,italy:6.5,greece:5.5,uk:7.5,france:7,germany:6.5,netherlands:7,switzerland:7,austria:6,portugal:8,morocco:8,kenya:5,'south-africa':8,tunisia:6,zanzibar:5.5,maldives:4,mauritius:6.5,seychelles:4.5,cyprus:4,malta:6};
var SAFRA_KLOOK={georgia:'https://klook.tpo.lu/uGjTlmxH',azerbaijan:'https://klook.tpo.lu/XbcVmLcx',maldives:'https://klook.tpo.lu/eqnKshg5',bali:'https://klook.tpo.lu/ihBORcZO',thailand:'https://klook.tpo.lu/P7mnzdT8',turkey:'https://klook.tpo.lu/SbBqlWdd',egypt:'https://klook.tpo.lu/iKaDGx3s'};
document.addEventListener('DOMContentLoaded',function(){
  var lang=document.documentElement.lang==='en'?'en':'ar';
  var L={
    ar:{fav:'المفضلة',compare:'قارن',recent:'شاهدت مؤخرًا',quiz:'مش عارف تروح فين؟',quizSub:'ثلاثة أسئلة. ثلاث وجهات تناسبك، مع السبب.',month:'شهر السفر',budget:'الميزانية للشخص',vibe:'المزاج',go:'رشّح لي',peak:'في ذروة موسمها',fits:'ضمن ميزانيتك',styleFit:'يناسب أسلوبك',clear:'امسح الكل',results:'وجهة مطابقة',maxFlight:'أقصى وقت طيران',visa:'التأشيرة',any:'الكل',easy:'سهلة',evisa:'إلكترونية',hard:'مسبقة',favOnly:'المفضلة فقط',compareTitle:'المقارنة',flight:'مدة الطيران من دبي',best:'أفضل الشهور',budgetPP:'ميزانية استرشادية للشخص',styles:{honeymoon:'شهر عسل',family:'عائلة',adventure:'مغامرة',culture:'ثقافة',relaxation:'استرخاء',shopping:'تسوق'}},
    en:{fav:'Favourite',compare:'Compare',recent:'Recently viewed',quiz:'Not sure where?',quizSub:'Three questions. Three destinations that fit, with reasons.',month:'Travel month',budget:'Budget per person',vibe:'Vibe',go:'Recommend',peak:'At seasonal peak',fits:'Within your budget',styleFit:'Matches your style',clear:'Clear all',results:'matching destinations',maxFlight:'Max flight time',visa:'Visa',any:'Any',easy:'Easy',evisa:'eVisa',hard:'In advance',favOnly:'Favourites only',compareTitle:'Compare',flight:'Flight time from Dubai',best:'Best months',budgetPP:'Indicative budget pp',styles:{honeymoon:'Honeymoon',family:'Family',adventure:'Adventure',culture:'Culture',relaxation:'Relaxation',shopping:'Shopping'}}
  }[lang];
  var monthNames=lang==='en'?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']:['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function read(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}}
  var favs=read('safra-favs',[]);
  // recently viewed: guide pages
  var page=location.pathname.split('/').pop().replace('.html','');
  if(SAFRA_DEST.some(function(d){return d.slug===page;})){
    var rec=read('safra-recent',[]).filter(function(s){return s!==page;}); rec.unshift(page); store('safra-recent',rec.slice(0,6));
  }
  // currency remembered
  ['conv-from','conv-to'].forEach(function(id){var el=document.getElementById(id);if(!el)return;var saved=read('safra-'+id,null);if(saved)el.value=saved;el.addEventListener('change',function(){store('safra-'+id,el.value);});});
  // autocomplete (keyboard navigable)
  function autocomplete(input){
    if(!input)return;
    var box=document.createElement('div');box.className='ac-box';box.setAttribute('role','listbox');box.hidden=true;
    input.parentNode.style.position='relative';input.parentNode.appendChild(box);
    input.setAttribute('autocomplete','off');input.setAttribute('aria-expanded','false');
    var items=[],active=-1;
    function close(){box.hidden=true;input.setAttribute('aria-expanded','false');active=-1;}
    function render(){
      var q=input.value.trim().toLowerCase(); if(q.length<1){close();return;}
      items=SAFRA_DEST.filter(function(d){return d.en.toLowerCase().indexOf(q)!==-1||d.ar.indexOf(q)!==-1;}).slice(0,7);
      if(!items.length){close();return;}
      box.innerHTML=items.map(function(d,i){return '<button type="button" role="option" data-i="'+i+'" class="'+(i===active?'active':'')+'">'+(lang==='en'?d.en:d.ar)+' <small>'+(lang==='en'?d.ar:d.en)+'</small></button>';}).join('');
      box.hidden=false;input.setAttribute('aria-expanded','true');
      box.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){pick(items[Number(b.getAttribute('data-i'))]);});});
    }
    function pick(d){input.value=lang==='en'?d.en:d.ar;close();input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();}
    input.addEventListener('input',function(){active=-1;render();});
    input.addEventListener('keydown',function(e){
      if(box.hidden)return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();active=(active+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;render();}
      else if(e.key==='Enter'&&active>=0){e.preventDefault();pick(items[active]);}
      else if(e.key==='Escape')close();
    });
    document.addEventListener('click',function(e){if(!box.contains(e.target)&&e.target!==input)close();});
  }
  autocomplete(document.getElementById('search-dest'));
  autocomplete(document.getElementById('dest-search'));
  // destinations: hearts, compare, smart filters
  var cards=Array.prototype.slice.call(document.querySelectorAll('.dir-card[data-slug]'));
  var onFavouriteChange;
  // The shortlist is independent of the cards currently shown by the filters.
  function bindComparison(host) {
    var selected = new Map();
    var limit = 3;
    var en = lang === 'en';
    var places = new Map();
    SAFRA_DEST.forEach(function (d) { places.set(d.slug, d); });

    function add(parent, tag, text) {
      var node = document.createElement(tag);
      if (text != null) node.textContent = text;
      parent.appendChild(node);
      return node;
    }

    var heading = add(host, 'div');
    heading.className = 'compare-heading';
    add(heading, 'h3', L.compareTitle);
    var status = add(heading, 'span');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    var list = add(host, 'div');
    var details = add(host, 'div');
    var help = document.createElement('button');
    help.type = 'button';
    help.className = 'compare-limit';
    help.textContent = en ? 'Limit of ' + limit + ' reached. Review selection'
                          : 'الحد الأقصى ' + limit + ' وجهات. راجع اختياراتك';
    help.addEventListener('click', function () { list.firstElementChild.focus(); });

    function announce(full) {
      var count = en ? selected.size + ' of ' + limit + ' selected' : 'تم اختيار ' + selected.size + ' من ' + limit;
      status.textContent = count + (full ? (en ? '. Remove one to add another.' : '. أزل وجهة لإضافة أخرى.') : '');
    }

    function render() {
      help.remove();
      announce(false);
      list.textContent = '';
      details.textContent = '';
      var destinations = Array.from(selected.keys()).map(function (slug) { return places.get(slug); });
      destinations.forEach(function (d) {
        var button = add(list, 'button', d[lang]);
        button.type = 'button';
        button.dataset.removeCompare = d.slug;
        button.setAttribute('aria-label', en ? 'Remove ' + d.en + ' from comparison' : 'إزالة ' + d.ar + ' من المقارنة');
        add(button, 'span', '×').setAttribute('aria-hidden', 'true');
      });
      if (destinations.length < 2) return;

      var scroll = add(details, 'div');
      scroll.className = 'table-scroll';
      var table = add(scroll, 'table');
      table.setAttribute('aria-label', L.compareTitle);
      var header = add(add(table, 'thead'), 'tr');
      add(header, 'td');
      destinations.forEach(function (d) { add(header, 'th', d[lang]).scope = 'col'; });
      var body = add(table, 'tbody');
      function row(label, value, numeric) {
        var tr = add(body, 'tr');
        add(tr, 'th', label).scope = 'row';
        destinations.forEach(function (d) {
          var cell = add(tr, 'td', value(d));
          if (numeric) cell.dir = 'ltr';
        });
      }
      row(L.flight, function (d) {
        var hours = SAFRA_FLIGHT[d.slug];
        if (hours == null) hours = d.flight;
        return Number.isFinite(hours) && hours >= 0 ? '≈' + hours + 'h' : '—';
      }, true);
      row(L.visa, function (d) { return L[(SAFRA_META[d.slug] || ['check'])[0]] || (en ? 'Check' : 'تحقق'); });
      row(L.best, function (d) { return d.peak.map(function (m) { return monthNames[m - 1]; }).join(', '); });
      row(L.budgetPP, function (d) { return 'AED ' + d.lo.toLocaleString() + ' – ' + d.hi.toLocaleString(); }, true);
    }

    list.addEventListener('click', function (event) {
      var button = event.target.closest('[data-remove-compare]');
      if (!button) return;
      var slug = button.dataset.removeCompare;
      var index = Array.from(selected.keys()).indexOf(slug);
      var input = selected.get(slug);
      input.checked = false;
      selected.delete(slug);
      render();
      var next = list.children[index] || list.lastElementChild;
      if (!next) next = input.getClientRects().length ? input : document.getElementById('dest-search');
      next.focus();
    });

    cards.forEach(function (card) {
      var slug = card.dataset.slug;
      var input = card.querySelector('[data-compare-slug]');
      var d = places.get(slug);
      if (!d) { input.disabled = true; return; }
      input.setAttribute('aria-label', L.compare + ' ' + d[lang]);
      input.addEventListener('change', function () {
        if (input.checked && !selected.has(slug) && selected.size >= limit) {
          input.checked = false;
          announce(true);
          card.appendChild(help);
          return;
        }
        if (input.checked) selected.set(slug, input);
        else selected.delete(slug);
        render();
      });
    });
    announce(false);
  }
  if(cards.length){
    cards.forEach(function(c){
      var slug=c.getAttribute('data-slug');
      var bar=document.createElement('div');bar.className='card-tools';
      bar.innerHTML='<button type="button" class="fav-btn'+(favs.indexOf(slug)!==-1?' on':'')+'" aria-label="'+L.fav+'" aria-pressed="'+(favs.indexOf(slug)!==-1)+'">♥</button>'+
        '<label class="compare-check"><input type="checkbox" data-compare-slug="'+slug+'"> '+L.compare+'</label>';
      c.appendChild(bar);
      bar.querySelector('.fav-btn').addEventListener('click',function(){
        var i=favs.indexOf(slug);
        if(i===-1)favs.push(slug);else favs.splice(i,1);
        store('safra-favs',favs);
        this.classList.toggle('on',i===-1);this.setAttribute('aria-pressed',i===-1);
        if (onFavouriteChange) onFavouriteChange();
      });
    });
    var season=document.querySelector('.season-filter');
    if(season){
      var ui=document.createElement('div');ui.className='smart-filters';
      ui.innerHTML=
      '<label>'+L.budget+' <select data-f="budget"><option value="0">'+L.any+'</option><option value="3000">≤ AED 3,000</option><option value="5000">≤ AED 5,000</option><option value="8000">≤ AED 8,000</option></select></label>'+
      '<label>'+L.maxFlight+' <select data-f="flight"><option value="99">'+L.any+'</option><option value="2">≤ 2h</option><option value="4">≤ 4h</option><option value="7">≤ 7h</option></select></label>'+
      '<label>'+L.visa+' <select data-f="visa"><option value="">'+L.any+'</option><option value="easy">'+L.easy+'</option><option value="evisa">'+L.evisa+'</option><option value="hard">'+L.hard+'</option></select></label>'+
      '<label>'+L.vibe+' <select data-f="style"><option value="">'+L.any+'</option>'+Object.keys(L.styles).map(function(s){return '<option value="'+s+'">'+L.styles[s]+'</option>';}).join('')+'</select></label>'+
      '<label class="compare-check"><input type="checkbox" data-f="fav"> '+L.favOnly+'</label>'+
      '<button type="button" class="btn light" data-f-clear>'+L.clear+'</button>'+
      '<span class="small" data-f-count></span><div data-compare style="max-width:100%"></div>';
      season.parentNode.insertBefore(ui,season.nextSibling);
      bindComparison(ui.querySelector('[data-compare]'));
      onFavouriteChange = bindSafraDirectory(cards, season, ui, favs, L);
    }
  }
  // recently viewed strip (home + destinations)
  var rec=read('safra-recent',[]);
  if(rec.length&&(document.getElementById('where-month')||cards.length)){
    var sec=document.createElement('section');sec.className='tight';
    sec.innerHTML='<div class="wrap"><span class="kicker">'+L.recent+'</span><div class="cta-row" style="margin-top:0">'+
      rec.map(function(s){var d=SAFRA_DEST.find(function(x){return x.slug===s;});return d?'<a class="btn light" href="'+s+'.html">'+(lang==='en'?d.en:d.ar)+'</a>':'';}).join('')+'</div></div>';
    var main=document.getElementById('main'); if(main)main.appendChild(sec);
  }
  // quiz (home + destinations)
  if(document.getElementById('where-month')||cards.length){
    var q=document.createElement('section');q.id='quiz';
    q.innerHTML='<div class="wrap"><span class="kicker">Quiz</span><h2>'+L.quiz+'</h2><p class="sub">'+L.quizSub+'</p>'+
    '<div class="form-grid"><label>'+L.month+' <select data-q="month">'+monthNames.map(function(m,i){return '<option value="'+(i+1)+'"'+(i===new Date().getMonth()?' selected':'')+'>'+m+'</option>';}).join('')+'</select></label>'+
    '<label>'+L.budget+' <select data-q="budget"><option value="3000">≤ AED 3,000</option><option value="5000" selected>≤ AED 5,000</option><option value="8000">≤ AED 8,000</option><option value="20000">AED 8,000+</option></select></label>'+
    '<label>'+L.vibe+' <select data-q="style">'+Object.keys(L.styles).map(function(s){return '<option value="'+s+'">'+L.styles[s]+'</option>';}).join('')+'</select></label>'+
    '<button type="button" class="btn" data-q-go>'+L.go+'</button></div><div class="grid g3" data-q-out style="margin-top:28px"></div></div>';
    var main2=document.getElementById('main'); if(main2)main2.appendChild(q);
    q.querySelector('[data-q-go]').addEventListener('click',function(){
      var month=Number(q.querySelector('[data-q="month"]').value);
      var budget=Number(q.querySelector('[data-q="budget"]').value);
      var style=q.querySelector('[data-q="style"]').value;
      var scored=SAFRA_DEST.map(function(d){
        var score=0,reasons=[];
        if(d.peak.indexOf(month)!==-1){score+=3;reasons.push(L.peak+' — '+monthNames[month-1]);}
        if(d.lo<=budget){score+=2;reasons.push(L.fits);}
        if((SAFRA_META[d.slug]||['check',[]])[1].indexOf(style)!==-1){score+=2;reasons.push(L.styleFit+': '+L.styles[style]);}
        return {d:d,score:score,reasons:reasons};
      }).sort(function(a,b){return b.score-a.score;}).slice(0,3);
      q.querySelector('[data-q-out]').innerHTML=scored.map(function(s){
        return '<article class="card"><h3>'+(lang==='en'?s.d.en:s.d.ar)+'</h3><p>'+s.reasons.join(' · ')+'</p><p class="small">AED '+s.d.lo.toLocaleString()+' – '+s.d.hi.toLocaleString()+'</p><div class="go"><a href="destinations.html">'+(lang==='en'?'Explore':'اكتشف')+'</a></div></article>';
      }).join('');
    });
  }
  // tailor wizard
  var form=document.getElementById('tailor-form');
  if(form){
    var destHost=form.querySelector('[data-tailor-dests]');
    destHost.innerHTML=SAFRA_DEST.map(function(d){return '<label class="check-item"><input type="checkbox" name="t-dest" value="'+d.slug+'"> '+(lang==='en'?d.en:d.ar)+'</label>';}).join('');
    var styleHost=form.querySelector('[data-tailor-styles]');
    styleHost.innerHTML=Object.keys(L.styles).map(function(s,i){return '<label class="check-item"><input type="radio" name="t-style" value="'+s+'"'+(i===4?' checked':'')+'> '+L.styles[s]+'</label>';}).join('');
    var interests=lang==='en'?['Beaches','Food','History','Nature','Shopping','Nightlife','Family activities','Wellness']:['شواطئ','أكل','تاريخ','طبيعة','تسوق','حياة ليلية','أنشطة عائلية','استجمام'];
    form.querySelector('[data-tailor-interests]').innerHTML=interests.map(function(s){return '<label class="check-item"><input type="checkbox" name="t-int" value="'+s+'"> '+s+'</label>';}).join('');
    var monthSel=document.getElementById('t-month');
    monthSel.innerHTML=monthNames.map(function(m,i){return '<option value="'+(i+1)+'"'+(i===new Date().getMonth()?' selected':'')+'>'+m+'</option>';}).join('');
    var budget=document.getElementById('t-budget'),out=document.getElementById('t-budget-out');
    budget.addEventListener('input',function(){out.textContent=Number(budget.value).toLocaleString();});
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var chosen=Array.prototype.slice.call(form.querySelectorAll('[name="t-dest"]:checked')).map(function(c){return SAFRA_DEST.find(function(d){return d.slug===c.value;});});
      if(!chosen.length){alert(lang==='en'?'Pick at least one destination.':'اختر وجهة واحدة على الأقل.');return;}
      var nights=Math.max(2,Number(document.getElementById('t-nights').value)||7);
      var adults=Number(document.getElementById('t-adults').value)||2;
      var kids=Number(document.getElementById('t-kids').value)||0;
      var month=Number(monthSel.value);
      var pp=Number(budget.value);
      var style=form.querySelector('[name="t-style"]:checked').value;
      var hotel=document.getElementById('t-hotel').value;
      var ints=Array.prototype.slice.call(form.querySelectorAll('[name="t-int"]:checked')).map(function(c){return c.value;});
      var name=document.getElementById('t-name').value.trim();
      var email=document.getElementById('t-email').value.trim();
      var per=Math.max(1,Math.floor(nights/chosen.length));
      var lines=[];
      if(lang==='en'){
        lines.push('SAFRA A-TO-Z TRIP PLAN','');
        lines.push('Route: '+chosen.map(function(d){return d.en;}).join(' → ')+' · '+nights+' nights · '+monthNames[month-1]);
        lines.push('Travellers: '+adults+' adults'+(kids?', '+kids+' children':'')+' · Style: '+L.styles[style]+' · Hotel: '+hotel+'-star');
        if(ints.length)lines.push('Interests: '+ints.join(', '));
        lines.push('','ROUTE SPLIT');
        chosen.forEach(function(d,i){lines.push('- '+d.en+': '+(i===chosen.length-1?nights-per*(chosen.length-1):per)+' nights');});
        lines.push('','DAY-BY-DAY SKELETON');
        var day=1;
        chosen.forEach(function(d,i){
          var n=i===chosen.length-1?nights-per*(chosen.length-1):per;
          for(var k=0;k<n;k++){lines.push('Day '+(day++)+': '+d.en+(k===0?' — arrive, check in, first walk':k===n-1?' — highlights, pack, move on':' — explore: '+(ints[0]||'top sights')));}
        });
        lines.push('','BUDGET (indicative)','Per person: AED '+pp.toLocaleString()+' · Estimated total: AED '+Math.round(pp*(adults+kids*0.6)*0.85).toLocaleString()+' – '+Math.round(pp*(adults+kids*0.6)*1.15).toLocaleString());
        lines.push('','SEASONALITY FIT');
        chosen.forEach(function(d){lines.push('- '+d.en+': '+(d.peak.indexOf(month)!==-1?'peak season in '+monthNames[month-1]:'off-peak in '+monthNames[month-1]+' (best: '+d.peak.map(function(m){return monthNames[m-1];}).join(', ')+')'));});
        lines.push('','VISA','Depends on your nationality — check the official source before any non-refundable booking.');
        lines.push('','CHECKLIST','[ ] Flights  [ ] Hotels  [ ] Transfers  [ ] Activities  [ ] Travel insurance  [ ] Visa');
        if(name||email)lines.push('','Contact: '+name+' '+email);
      }else{
        lines.push('خطة رحلة سَفرة من الألف إلى الياء','');
        lines.push('المسار: '+chosen.map(function(d){return d.ar;}).join(' ← ')+' · '+nights+' ليالٍ · '+monthNames[month-1]);
        lines.push('المسافرون: '+adults+' بالغون'+(kids?'، '+kids+' أطفال':'')+' · الأسلوب: '+L.styles[style]+' · الفندق: '+hotel+' نجوم');
        if(ints.length)lines.push('الاهتمامات: '+ints.join('، '));
        lines.push('','تقسيم المسار');
        chosen.forEach(function(d,i){lines.push('- '+d.ar+': '+(i===chosen.length-1?nights-per*(chosen.length-1):per)+' ليالٍ');});
        lines.push('','هيكل الأيام');
        var day2=1;
        chosen.forEach(function(d,i){
          var n=i===chosen.length-1?nights-per*(chosen.length-1):per;
          for(var k=0;k<n;k++){lines.push('اليوم '+(day2++)+': '+d.ar+(k===0?' — وصول وتسجيل دخول وجولة أولى':k===n-1?' — أهم المعالم ثم الانتقال':' — استكشاف: '+(ints[0]||'أهم المعالم')));}
        });
        lines.push('','الميزانية (استرشادية)','للشخص: AED '+pp.toLocaleString()+' · الإجمالي التقريبي: AED '+Math.round(pp*(adults+kids*0.6)*0.85).toLocaleString()+' – '+Math.round(pp*(adults+kids*0.6)*1.15).toLocaleString());
        lines.push('','ملاءمة الموسم');
        chosen.forEach(function(d){lines.push('- '+d.ar+': '+(d.peak.indexOf(month)!==-1?'ذروة الموسم في '+monthNames[month-1]:'خارج الذروة في '+monthNames[month-1]+' (الأفضل: '+d.peak.map(function(m){return monthNames[m-1];}).join('، ')+')'));});
        lines.push('','التأشيرة','حسب جنسيتك — تحقق من المصدر الرسمي قبل أي حجز غير قابل للاسترداد.');
        lines.push('','قائمة التحقق','[ ] طيران  [ ] فنادق  [ ] تنقلات  [ ] أنشطة  [ ] تأمين سفر  [ ] تأشيرة');
        if(name||email)lines.push('','التواصل: '+name+' '+email);
      }
      var summary=lines.join('\n');
      document.getElementById('tailor-summary').textContent=summary;
      var send=document.getElementById('tailor-send');
      send.href='mailto:hello@safrabookings.com?subject='+encodeURIComponent((lang==='en'?'Tailored trip — ':'رحلة مصممة — ')+chosen.map(function(d){return lang==='en'?d.en:d.ar;}).join(' + '))+'&body='+encodeURIComponent(summary);
      var klook=document.getElementById('tailor-klook');
      if(SAFRA_KLOOK[chosen[0].slug])klook.href=SAFRA_KLOOK[chosen[0].slug];
      var result=document.getElementById('tailor-result');
      result.hidden=false;
      result.scrollIntoView({behavior:'smooth'});
      document.getElementById('tailor-copy').onclick=function(){
        if(navigator.clipboard)navigator.clipboard.writeText(summary);
        this.textContent=lang==='en'?'Copied':'تم النسخ';
      };
    });
  }
});

// v6 signup lead capture: mailto only, nothing stored.
document.addEventListener('DOMContentLoaded',function(){
  var form=document.getElementById('signup-form');
  if(!form)return;
  var lang=document.documentElement.lang==='en'?'en':'ar';
  var monthNames=lang==='en'?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']:['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var monthSel=document.getElementById('s-month');
  monthSel.innerHTML=monthNames.map(function(m,i){return '<option value="'+m+'"'+(i===new Date().getMonth()?' selected':'')+'>'+m+'</option>';}).join('');
  var interests=lang==='en'?['Beaches','Honeymoon','Family','Adventure','Culture','Shopping','Relaxation','Food']:['شواطئ','شهر عسل','عائلة','مغامرة','ثقافة','تسوق','استرخاء','أكل'];
  form.querySelector('[data-signup-interests]').innerHTML=interests.map(function(s){return '<label class="check-item"><input type="checkbox" name="s-int" value="'+s+'"> '+s+'</label>';}).join('');
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=document.getElementById('s-name').value.trim();
    var email=document.getElementById('s-email').value.trim();
    var country=document.getElementById('s-country').value.trim();
    var month=monthSel.value;
    var alerts=document.getElementById('s-alerts').checked;
    var ints=Array.prototype.slice.call(form.querySelectorAll('[name="s-int"]:checked')).map(function(c){return c.value;});
    var subject=lang==='en'?'SAFRA signup — '+name:'تسجيل سَفرة — '+name;
    var body=(lang==='en'
      ? ['Hello Team SAFRA, I would like to sign up.','','Name: '+name,'Email: '+email,'Country: '+(country||'-'),'Preferred travel month: '+month,'Interests: '+(ints.join(', ')||'-'),'Price alerts: '+(alerts?'Yes':'No')]
      : ['مرحبًا فريق سَفرة، أريد التسجيل.','','الاسم: '+name,'البريد: '+email,'البلد: '+(country||'-'),'شهر السفر المفضل: '+month,'الاهتمامات: '+(ints.join('، ')||'-'),'تنبيهات الأسعار: '+(alerts?'نعم':'لا')]
    ).join('\n');
    window.location.href='mailto:hello@safrabookings.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    document.getElementById('signup-success').hidden=false;
    document.getElementById('signup-success').scrollIntoView({behavior:'smooth'});
  });
});
