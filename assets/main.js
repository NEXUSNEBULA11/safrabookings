// SAFRA — small vanilla JS: mobile nav + placeholder affiliate link notice.
document.addEventListener('DOMContentLoaded', function () {
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('nav.main');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  // Placeholder affiliate links (href="#") are swapped for real tracked
  // links once each program is approved. Until then, explain instead of
  // jumping to the top of the page.
  document.querySelectorAll('a[data-affiliate][href="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      alert('رابط الحجز ده لسه بيتم تفعيله. قريبًا هتقدر تحجز من هنا مباشرة — وفي الوقت الحالي تقدر تتواصل معانا من صفحة اتصل بنا.');
    });
  });
});

// --- v2: search tabs, currency converter, mailto forms ---
document.addEventListener('DOMContentLoaded', function () {
  // Search tabs -> provider public search (no affiliate parameters yet).
  var tabs = document.querySelectorAll('.tab[data-tab]');
  var form = document.getElementById('search-form');
  var btn = document.getElementById('search-btn');
  var mode = 'flights';
  var labels = { flights: 'ابحث عن طيران', hotels: 'ابحث عن فنادق', activities: 'ابحث عن أنشطة' };
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      mode = t.getAttribute('data-tab');
      if (btn) btn.textContent = labels[mode];
      var from = document.getElementById('search-from');
      if (from) from.closest('label').style.display = mode === 'flights' ? '' : 'none';
    });
  });
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var dest = document.getElementById('search-dest').value.trim();
      var from = document.getElementById('search-from').value.trim() || 'Dubai';
      var date = document.getElementById('search-date').value;
      var ret = document.getElementById('search-return').value;
      var url;
      if (mode === 'flights') {
        var q = 'Flights from ' + from + ' to ' + dest + (date ? ' on ' + date : '') + (ret ? ' returning ' + ret : '');
        url = 'https://www.google.com/travel/flights?q=' + encodeURIComponent(q);
      } else if (mode === 'hotels') {
        url = 'https://www.booking.com/searchresults.html?ss=' + encodeURIComponent(dest) +
          (date ? '&checkin=' + date : '') + (ret ? '&checkout=' + ret : '');
      } else {
        url = 'https://www.klook.com/en-AE/search/?query=' + encodeURIComponent(dest);
      }
      window.open(url, '_blank', 'noopener');
    });
  }

  // Currency converter. EDITABLE indicative rates (Dec 2026, approximate):
  // value of 1 unit in AED. Update these constants as rates move.
  var RATES_TO_AED = { AED: 1, USD: 3.6725, EGP: 0.077 };
  var amount = document.getElementById('conv-amount');
  var fromSel = document.getElementById('conv-from');
  var toSel = document.getElementById('conv-to');
  var result = document.getElementById('conv-result');
  function convert() {
    if (!amount || !result) return;
    var v = parseFloat(amount.value) || 0;
    var out = v * RATES_TO_AED[fromSel.value] / RATES_TO_AED[toSel.value];
    result.textContent = v.toLocaleString('ar-EG') + ' ' + fromSel.value + ' ≈ ' +
      out.toLocaleString('ar-EG', { maximumFractionDigits: 2 }) + ' ' + toSel.value + ' (تقريبي)';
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
      window.location.href = 'mailto:a.khames@icloud.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    });
  });
});

// --- v3: destination directory search/filter ---
document.addEventListener('DOMContentLoaded', function () {
  var input = document.getElementById('dest-search');
  if (!input) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.dir-card'));
  var regions = Array.prototype.slice.call(document.querySelectorAll('[data-region]'));
  var count = document.getElementById('dest-count');
  function apply() {
    var q = input.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (c) {
      var show = !q || c.getAttribute('data-search').indexOf(q) !== -1;
      c.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    regions.forEach(function (r) {
      var any = Array.prototype.some.call(r.querySelectorAll('.dir-card'),
        function (c) { return c.style.display !== 'none'; });
      r.style.display = any ? '' : 'none';
    });
    if (count) count.textContent = q
      ? ('لقينا ' + visible + ' وجهة مطابقة لبحثك')
      : ('كل الوجهات: ' + cards.length + ' وجهة');
  }
  input.addEventListener('input', apply);
  apply();
});

// --- v4: reveal animations, counters, sticky mobile CTA, nav polish ---
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mark contact nav link as CTA + highlight current page.
  var here = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('nav.main a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === 'contact.html') a.classList.add('nav-cta');
    if (href === here) a.setAttribute('aria-current', 'page');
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

  // Sticky mobile CTA bar (search + email). Email only — no phone/WhatsApp.
  if (!document.querySelector('.mobile-cta')) {
    var bar = document.createElement('div');
    bar.className = 'mobile-cta';
    var searchHref = document.getElementById('search') ? '#search' : 'index.html#search';
    bar.innerHTML =
      '<a class="btn" href="' + searchHref + '">🔍 ابحث الآن</a>' +
      '<a class="btn alt" href="mailto:a.khames@icloud.com?subject=' +
      encodeURIComponent('استفسار عن رحلة من موقع سَفرة') + '">✉️ راسلنا</a>';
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
