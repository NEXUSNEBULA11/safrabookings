(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const en = document.documentElement.lang === 'en';
  const t = (english, arabic) => en ? english : arabic;
  const lang = $('.language');
  const syncLink = () => {
    const alternate = new URL(lang.href);
    alternate.search = location.search;
    alternate.hash = location.hash;
    lang.href = alternate.href;
  };
  syncLink();
  window.addEventListener('hashchange', syncLink);
  lang.addEventListener('click', () => {
    try { localStorage.setItem('safra-lang', lang.hreflang); } catch {}
  });

  if ($('#hours')) {
    // Local times are UTC+4 in both cities in January. Minutes from Friday midnight.
    const num = n => String(n).replace(/\d/g, d => en ? d : '٠١٢٣٤٥٦٧٨٩'[d]);
    const time = n => num(Math.floor(n / 60) + ':' + String(n % 60).padStart(2,'0'));
    const span = n => num(Math.floor(n / 60) + t('h ', ' س و') + n % 60 + t('m', ' د'));
    const calculate = () => {
      const transfer = Number($('#ride').value);
      const start = 12 * 60 + 10 + 60 + transfer;
      const end = 16 * 60 + 55 - 3 * 60 - transfer;
      const stay = 48 * 60 + end - start;
      $('#free').textContent = span(stay - 2 * 60 * Number($('#sleep').value));
      $('#range').textContent = t(
        'In town from Friday ' + time(start) + ' to Sunday ' + time(end) + '. That’s ' + span(stay) + ' before sleep.',
        'في المدينة من الجمعة ' + time(start) + ' حتى الأحد ' + time(end) + '. أي ' + span(stay) + ' قبل احتساب النوم.'
      );
    };
    $('.options').hidden = false;
    $('.options').addEventListener('change', calculate);
    calculate();
  }

  // Count matching nonstop legs only. A cache hit is never a bookable return quote.
  const status = $('#tracker .status');
  const now = Date.now();
  if (now >= Date.parse('2027-01-15T08:35:00+04:00')) {
    status.textContent = t('Archived itinerary. Choose new dates in trip search.', 'برنامج سابق. اختر تواريخ جديدة في البحث.');
    return;
  }
  fetch($('#tracker').dataset.feed, {cache:'no-cache'})
    .then(response => {
      if (!response.ok) throw new Error('No cache');
      return response.json();
    })
    .then(({flights, currency, updated}) => {
      if (!Array.isArray(flights) || !flights.length || currency !== 'AED' || !/^\d{4}-\d\d-\d\d$/.test(updated)) return;
      const day = new Date(updated + 'T00:00:00+04:00');
      const stamp = day.toLocaleDateString(t('en-GB','ar-AE'), {timeZone:'Asia/Dubai',dateStyle:'medium'});
      if (!Number.isFinite(day.getTime()) || now < day.getTime()) return;
      if (now - day.getTime() >= 2 * 86400000) {
        status.textContent = t('Last cache dated ' + stamp + '. Awaiting fresh data.', 'آخر بيانات بتاريخ ' + stamp + '. بانتظار تحديث الأسعار.');
        return;
      }
      const valid = flights.filter(f => f && Number.isFinite(f.price_aed) && f.price_aed > 0 &&
        f.origin_airport && f.destination_airport && typeof f.direct === 'boolean' && Number.isInteger(f.transfers) && f.date);
      if (!valid.length) return;
      const matches = [['DXB','TBS','2027-01-15'],['TBS','DXB','2027-01-17']].filter(([from,to,date]) =>
        valid.some(f => f.origin_airport === from && f.destination_airport === to && f.direct && f.transfers === 0 && f.date === date)
      ).length;
      status.textContent = stamp + ' · ' + t(
        [
          'No exact-date fares in this cache. This does not mean flights are unavailable. Check both legs in trip search.',
          'This cache shows a nonstop fare for one leg only. Check both legs in trip search.',
          'This cache shows a separate nonstop fare for each leg. It does not confirm a bookable round trip.'
        ][matches],
        [
          'لا تتضمن البيانات المخزّنة أسعارًا لهذين التاريخين تحديدًا. هذا لا يعني عدم توفر رحلات. تحقّق من الذهاب والعودة في البحث عن الرحلات.',
          'تتضمن البيانات المخزّنة سعرًا لرحلة مباشرة في اتجاه واحد فقط. تحقّق من الذهاب والعودة في البحث عن الرحلات.',
          'تتضمن البيانات المخزّنة سعرًا منفصلًا لرحلة مباشرة في كل اتجاه. هذا لا يؤكد إمكانية حجز رحلة ذهاب وعودة.'
        ][matches]
      );
    }).catch(() => { /* Keep the static fallback. */ });
})();