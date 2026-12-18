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
