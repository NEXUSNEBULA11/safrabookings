// v6: first-visit language entry. Homepage only; stored choice always wins;
// deep links are never redirected.
(function () {
  try {
    var savedLanguage = localStorage.getItem('safra-lang');
    var path = location.pathname;
    var isHome = path === '/';

    var nav = (navigator.language || '').toLowerCase();
    if (isHome && (savedLanguage === 'en' || (!savedLanguage && nav.indexOf('en') === 0))) { location.replace('en/index.html' + location.search + location.hash); return; }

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
 alert(document.documentElement.lang==='en' ? 'This booking link is currently unavailable. You can reach us via the contact page.' : 'رابط الحجز غير متاح حاليًا. يمكنك التواصل معنا عبر صفحة «اتصل بنا».');
 });
 });
});

  const homeAirports = [
    {"code":"DXB","en":"Dubai","ar":"دبي"},
    {"code":"SHJ","en":"Sharjah","ar":"الشارقة"},
    {"code":"AUH","en":"Abu Dhabi","ar":"أبوظبي"},
    {"code":"TBS","en":"Tbilisi","ar":"تبليسي"},
    {"code":"GYD","en":"Baku","ar":"باكو"},
    {"code":"BKK","en":"Bangkok","ar":"بانكوك"},
    {"code":"CAI","en":"Cairo","ar":"القاهرة"},
    {"code":"SAW","en":"Istanbul (Sabiha)","ar":"إسطنبول (صبيحة)"},
    {"code":"SPX","en":"Cairo (Sphinx)","ar":"القاهرة (سفنكس)"},
    {"code":"IST","en":"Istanbul","ar":"إسطنبول"},
    {"code":"MLE","en":"Malé","ar":"ماليه"},
    {"code":"DPS","en":"Bali (Denpasar)","ar":"بالي (دنباسار)"},
    {"code":"DMK","en":"Bangkok (Don Mueang)","ar":"بانكوك (دون موينغ)"}
  ].concat((window.SAFRA_WORLD_DEST||[]).filter(d=>d.code));
// --- v2: search tabs, currency converter, mailto forms ---
document.addEventListener('DOMContentLoaded', function () {
 // Home search. Keep all provider URLs in the submit handler below.
 const form = document.getElementById('search-form');
 if (form) {
   let mode = 'flights';
   const en = document.documentElement.lang === 'en';
   const tabs = document.querySelectorAll('.tab[data-tab]');
   const origin = form.querySelector('#search-from');
   const destination = form.querySelector('#search-dest');
   const swap = form.querySelector('button.swap');
   const departure = form.querySelector('#search-date');
   const back = form.querySelector('#search-return');
   const localDay = new Date();
   localDay.setMinutes(localDay.getMinutes()-localDay.getTimezoneOffset());
   departure.min = localDay.toISOString().slice(0,10);
   localDay.setDate(localDay.getDate()+364);
   departure.max = back.max = localDay.toISOString().slice(0,10);
   const modes = {
     flights: ['Aviasales', 'Search flights', 'ابحث عن رحلة', 'To', 'إلى'],
     hotels: ['Klook', 'Find hotels', 'ابحث عن فندق', 'Destination', 'الوجهة'],
     activities: ['Klook', 'Explore activities', 'استكشف الأنشطة', 'Destination or activity', 'وجهة أو نشاط']
   };

   const t = (english, arabic) => en ? english : arabic;
   const people = form.querySelector('.passengers');
   const cabin = form.querySelector('#cabin');
   const counts = { adults: 1, children: 0, infants: 0 };
   const steps = people.querySelectorAll('[data-count-for]');
   const legs = form.querySelector('#legs');
   const extra = form.querySelector('#extra-legs');
   const links = form.querySelector('#leg-links');
   const add = form.querySelector('.add-flight');
   const trip = () => form.elements.trip.value;
   let revision = 0;

   function renderPeople() {

     const total = counts.adults + counts.children + counts.infants;
     const limits = {
       adults: [Math.max(1,counts.infants), 9-counts.children-counts.infants],
       children: [0, 9-counts.adults-counts.infants],
       infants: [0, Math.min(counts.adults,9-counts.adults-counts.children)],
     };
     steps.forEach(row => {
       const key = row.dataset.countFor;

       row.querySelector('output').textContent = counts[key];
       row.querySelector('[data-step="-1"]').disabled = counts[key] <= limits[key][0];
       row.querySelector('[data-step="1"]').disabled = counts[key] >= limits[key][1];
     });
     people.querySelector('summary span').textContent = t(total+' traveller'+(total===1?'':'s'),total===1?'مسافر واحد':total===2?'مسافران':total+' مسافرين');
   }
   function done() {
     people.open = false;
     people.querySelector('summary').focus();
   }
   people.addEventListener('click', event => {
     const step = event.target.closest('[data-step]');
     if (!step) return;
     counts[step.parentElement.dataset.countFor] += Number(step.dataset.step);
     revision++;
     links.hidden = true;
     renderPeople();
   });
   people.querySelector('[data-done]').addEventListener('click',done);
   document.addEventListener('keydown',e => { if (e.key==='Escape' && people.open) done(); });
   ['click','focusin'].forEach(type => document.addEventListener(type,e => {
     if (!people.contains(e.target)) people.open = false;
   }));

   function refreshLegs() {
     revision++;
     let min = departure.value || departure.min;
     [...extra.children].forEach((row,i) => {
       row.querySelector('strong').textContent = t('Flight ','رحلة ') + (i+2);
       row.querySelector('button').hidden = extra.children.length===1;
       const date = row.querySelector('input[type=date]');
       date.min = min;
       date.max = departure.max;
       min = date.value || min;
     });
     add.disabled = extra.children.length >= 4;
     links.hidden = true;
   }
   function appendLeg() {
     if (extra.children.length>=4) return;
     const row = document.createElement('div');
     row.className = 'leg';
     row.innerHTML = '<strong></strong><label>'+t('From','من')+'<input dir="auto" required></label>'+
       '<label>'+t('To','إلى')+'<input dir="auto" required></label>'+
       '<label>'+t('Depart','الذهاب')+'<input type="date" required></label>'+
       '<button type="button" aria-label="'+t('Remove flight','حذف الرحلة')+'">×</button>';
     const [from,to] = row.querySelectorAll('input');
     from.pattern = to.pattern = destination.pattern;
     from.value = extra.lastElementChild ? extra.lastElementChild.querySelectorAll('input')[1].value : destination.value;
     row.querySelector('button').addEventListener('click', () => {
       row.remove();
       refreshLegs();
       add.focus();
     });
     extra.appendChild(row);
     extra.dispatchEvent(new Event('legadded'));
     refreshLegs();
   }
   add.addEventListener('click', () => {
     appendLeg();
     extra.lastElementChild.querySelector('input').focus();
   });
   function syncNextLeg() {
     refreshLegs();
     const next = extra.querySelector('input');
     if (next && !next.dataset.manual) next.value = destination.value;
   }
   form.addEventListener('input', e => {
     if (e.target===destination) syncNextLeg();
     else refreshLegs();
     if (extra.contains(e.target)) e.target.dataset.manual = 'true';
   });
   form.addEventListener('change',refreshLegs);
   function adjustTrip() {
     const flights = mode === 'flights';
     const multi = flights && trip()==='multi';
     form.dataset.trip = flights ? trip() : '';
     form.querySelector('.preferences').hidden = !flights;
     form.querySelector('.klook-note').hidden = flights;
     form.querySelectorAll('.journey-type,.cabin').forEach(el => {el.hidden = !flights;});
     back.disabled = back.parentElement.hidden = !flights || trip()!=='round';
     legs.disabled = legs.hidden = !multi;
     if (multi && !extra.children.length) appendLeg();
     const button = form.querySelector('#search-btn');
     if (flights) button.querySelector('span').textContent = t('Search flights','ابحث عن رحلة');
     departure.required = flights && trip()!=='one';
     back.required = flights && trip()==='round';
     if (multi) legs.appendChild(button);
     else form.querySelector('.route-fields').appendChild(button);
     refreshLegs();
     renderPeople();
   }
   form.querySelector('.journey-type').addEventListener('change',adjustTrip);

   // Keep the v7 provider destinations and tracking. Encode the route using
   // the Aviasales DDMM, cabin and passenger format on the existing search URL.
   const ddmm = d => d.slice(8,10)+d.slice(5,7);
   function flightURL(rows) {
     let path = '';
     let previous;
     rows.forEach(([from,to,date],i) => {
       if (!i) path = from;
       else if (previous!==from) path += '-' + from;
       path += ddmm(date);
       if (i===0 || i!==rows.length-1 || to!==rows[0][0]) path += to;
       previous = to;
     });
     const cabinCode = {Economy:'','Premium economy':'w',Business:'c',First:'f'};
     path += cabinCode[cabin.value] + counts.adults;
     if (counts.children || counts.infants) path += counts.children;
     if (counts.infants) path += counts.infants;
     return 'https://www.aviasales.com/search/' + path + '?marker=743296.Zze62fdd80fa6043d88efd8c6-743296';
   }
   function matchesPlace(v,d) {
     return v===d.en.toLowerCase() || v===d.ar || v===d.code?.toLowerCase();
   }
   async function resolveCode(field) {
     const v = field.value.trim().toLowerCase();
     const known = homeAirports.find(d=>matchesPlace(v,d));
     if (known) return known.code;
     return window.SAFRA_RESOLVE_CODE ? window.SAFRA_RESOLVE_CODE(field) : '';
   }
   function openPartner(url) {
     const win = window.open('about:blank','_blank');
     if (win) { win.opener = null; win.location = url; }
     else window.open(url,'_blank','noopener');
     links.replaceChildren();
     const link=document.createElement('a');
     link.href=url;
     link.rel='sponsored noopener';
     link.target='_blank';
     link.textContent=t('Open results again','افتح النتائج مجددًا');
     links.append(link);
     links.hidden=false;
   }
   function klookURL() {
     const dest = destination.value.toLowerCase().trim();
     const place = dest.replace(/\s*\([a-z]{3}\)$/, '');
     const known = (window.SAFRA_WORLD_DEST||[]).concat(SAFRA_DEST,homeAirports).find(d=>matchesPlace(place,d));
     const text = dest + (known?' '+known.en.toLowerCase():'');
     const options = mode==='hotels' ? window.SAFRA_KLOOK_HOTELS : window.SAFRA_KLOOK_ACT;
     const key = Object.keys(options||{}).find(k=>text.includes(k));
     return key ? options[key] : (window.SAFRA_KLOOK_GENERIC||'https://klook.tpo.lu/uxYAWJmm');
   }
   function setMode(next) {
     revision++;
     mode = form.dataset.mode = next;
     const [provider, action, actionAR, label, labelAR] = modes[mode];
     const flights = mode === 'flights';
     tabs.forEach(tab => {
       const selected = tab.dataset.tab === mode;
       tab.classList.toggle('active', selected);
       tab.setAttribute('aria-pressed', String(selected));
     });
     document.querySelector('.handoff bdi').textContent = provider;
     form.querySelector('#search-btn span').textContent = en ? action : actionAR;
     form.querySelector('.field-dest label span').textContent = en ? label : labelAR;
     destination.placeholder = mode === 'activities'
       ? (en ? 'City or experience' : 'مدينة أو تجربة')
       : flights ? (en ? 'City or airport' : 'مدينة أو مطار')
       : (en ? 'City or country' : 'مدينة أو دولة');
     swap.hidden = origin.disabled = origin.parentElement.hidden = !flights;
     const dates = en
       ? ['Depart','Return']
       : ['الذهاب','العودة'];
     [departure,back].forEach((field,i) => {
       field.disabled = field.parentElement.hidden = !flights;
       field.parentElement.querySelector('label span').textContent = dates[i];
     });
     adjustTrip();
   }
   tabs.forEach(tab => tab.addEventListener('click', () => setMode(tab.dataset.tab)));
   setMode(mode);
   swap.addEventListener('click', () => {
     [origin.value,destination.value] = [destination.value,origin.value];
     syncNextLeg();
     if (!origin.value) origin.focus();
   });
   [origin,destination].forEach(field => {
     field.pattern = '.*\\S.*';
     field.addEventListener('blur', () => { field.value = field.value.trim(); });
   });
   function updateDates() {
     back.min = departure.value || departure.min;
     [departure,back].forEach(field => {
       field.parentElement.classList.toggle('has-value', !!field.value);
     });
   }
   [departure,back].forEach(field => {
     field.addEventListener('input', updateDates);
     field.addEventListener('change', updateDates);
   });
   window.addEventListener('pageshow', updateDates);
   updateDates();
   form.addEventListener('input',()=>{ revision++; });
   form.addEventListener('submit', async event => {
     event.preventDefault();
     if (mode!=='flights') { openPartner(klookURL()); return; }
     const legsToBook = [[origin,destination,departure], ...(!legs.disabled ?
       [...extra.children].map(row=>[...row.querySelectorAll('input')]) : [])];
     const fields = legsToBook.flatMap(([from,to])=>[from,to]);
     const current = ++revision;
     const search = form.querySelector('#search-btn');
     search.disabled = true;
     search.setAttribute('aria-busy','true');
     try {
       const codes = await Promise.all(fields.map(resolveCode));
       if (current!==revision || mode!=='flights') return;
       const missing = codes.findIndex(code=>!code || !/^[A-Z]{3}$/.test(code));
       const same = codes.findIndex((code,i)=>i%2 && code===codes[i-1]);
       if (missing!==-1 || same!==-1) {
         links.textContent = missing!==-1 ? t('Choose a city from the suggestions or enter its three-letter airport code.',
            'اختر مدينة من الاقتراحات أو أدخل رمز المطار المكوّن من ثلاثة أحرف.')
            : t('Choose a different arrival airport.','اختر مطار وصول مختلفًا.');
         links.hidden = false;
         fields[missing!==-1 ? missing : same].focus();
         return;
       }
       const rows = legsToBook.map((leg,i)=>[codes[2*i],codes[2*i+1],leg[2].value]);
       if (!back.disabled && back.value) rows.push([codes[1], codes[0],back.value]);
       openPartner(flightURL(rows));
     } catch {
       links.textContent=t('Could not look up the route. Try airport codes.','تعذّر العثور على المسار. جرّب رموز المطارات.');
       links.hidden=false;
     } finally {
       search.disabled=false;
       search.removeAttribute('aria-busy');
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
 ? (document.documentElement.lang==='en' ? ('Found ' + visible + ' matching destinations') : ('لقينا ' + visible + ' وجهة مطابقة لبحثك'))
 : (document.documentElement.lang==='en' ? ('All destinations: ' + cards.length) : ('كل الوجهات: ' + cards.length + ' وجهة'));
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
 ['index.html', ico.home, 'الرئيسية', 'Home'],
 ['destinations.html', ico.pin, 'الوجهات', 'Places'],
 ['packages.html', ico.bag, 'الباقات', 'Packages'],
 ['deals.html', ico.tag, 'العروض', 'Deals'],
 ['contact.html', ico.mail, 'تواصل', 'Contact']
 ];
 var bar = document.createElement('nav');
 bar.className = 'mobile-tabbar';
 bar.setAttribute('aria-label', 'Mobile');
 bar.innerHTML = tabs.map(function (t) {
 var active = here === t[0] ? ' class="active"' : '';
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
var SAFRA_I18N = {"k1": {"ar": "تخطي إلى المحتوى", "en": "Skip to content"}, "k2": {"ar": "الرئيسية", "en": "Home"}, "k3": {"ar": "الوجهات", "en": "Destinations"}, "k4": {"ar": "باقات الرحلات", "en": "Trip packages"}, "k5": {"ar": "العروض", "en": "Deals"}, "k6": {"ar": "دليل التأشيرات", "en": "Visa guide"}, "k7": {"ar": "المدونة", "en": "Blog"}, "k8": {"ar": "الأسئلة الشائعة", "en": "FAQ"}, "k9": {"ar": "عن سَفرة", "en": "About SAFRA"}, "k10": {"ar": "اتصل بنا", "en": "Contact us"}, "k11": {"ar": "جورجيا", "en": "Georgia"}, "k12": {"ar": "المالديف", "en": "Maldives"}, "k13": {"ar": "مصر", "en": "Egypt"}, "k14": {"ar": "دليلك للسفر حول العالم بالعربية والإنجليزية — عشان تخطط رحلتك بثقة ومن غير لخبطة، من أي مكان في العالم.", "en": "Your guide to travelling the world, in Arabic and English — plan your trip with confidence, from anywhere."}, "k15": {"ar": "وجهات", "en": "Destinations"}, "k16": {"ar": "كل الوجهات (270+)", "en": "All destinations (270+)"}, "k17": {"ar": "أذربيجان", "en": "Azerbaijan"}, "k18": {"ar": "بالي", "en": "Bali"}, "k19": {"ar": "تايلاند", "en": "Thailand"}, "k20": {"ar": "تركيا", "en": "Turkey"}, "k21": {"ar": "دبي", "en": "Dubai"}, "k22": {"ar": "خطط رحلتك", "en": "Plan your trip"}, "k23": {"ar": "العروض والمواسم", "en": "Deals & seasons"}, "k24": {"ar": "عن الموقع", "en": "About the site"}, "k25": {"ar": "الإفصاح عن روابط التسويق", "en": "Affiliate disclosure"}, "k26": {"ar": "سياسة الخصوصية", "en": "Privacy policy"}, "k27": {"ar": "الشروط والأحكام", "en": "Terms & conditions"}, "k28": {"ar": "إفصاح:", "en": "Disclosure:"}, "k29": {"ar": "صفحة الإفصاح", "en": "disclosure page"}, "k30": {"ar": "© 2026 سَفرة SAFRA — safrabookings.com. كل الحقوق محفوظة.", "en": "© 2026 SAFRA — safrabookings.com. All rights reserved."}, "k31": {"ar": "موقع صغير بهدف واضح: نساعد المسافرين حول العالم يخططوا إجازاتهم بثقة، بالعربية أو الإنجليزية.", "en": "A small site with a clear goal: help travellers worldwide plan holidays with confidence, in Arabic or English."}, "k32": {"ar": "أهلًا بيك في سَفرة", "en": "Welcome to SAFRA"}, "k33": {"ar": "سَفرة (SAFRA) موقع محتوى سفر دولي بالعربية والإنجليزية، للمسافرين من أي مكان في العالم اللي بيخططوا إجازاتهم حوالين المواسم والأعياد وإجازات المدارس.", "en": "SAFRA is an international travel-content site in Arabic and English, for travellers anywhere in the world planning holidays around seasons, festivals and school breaks."}, "k34": {"ar": "مين فريق سَفرة؟", "en": "Who is Team SAFRA?"}, "k35": {"ar": "إحنا فريق سَفرة — فريق صغير متخصص في عمليات السفر، مقيم في دبي وبنخدم مسافرين حول العالم. شفنا بنفسنا قد إيه التخطيط لرحلة ممكن يبقى ملخبط: تأشيرات بتتغير، أسعار بتقفز، ومعلومات متناقضة. سَفرة محاولتنا نقدم الصورة ببساطة وصدق — نموذج تسويقي شفاف بالعمولة، من غير أسعار وهمية ولا تقييمات مخترعة.", "en": "We're Team SAFRA — a small travel-operations team based in Dubai, serving travellers worldwide. We've seen first-hand how messy trip planning can get: visas change, prices jump, information contradicts itself. SAFRA is our attempt to present the picture simply and honestly — a transparent affiliate model, with no fake prices and no invented reviews."}, "k36": {"ar": "نموذجنا باختصار", "en": "Our model in short"}, "k37": {"ar": "صفحة الإفصاح عن روابط التسويق", "en": "affiliate disclosure page"}, "k38": {"ar": "وعدنا ليك", "en": "Our promise to you"}, "k39": {"ar": "مفيش أسعار وهمية: أي رقم عندنا استرشادي ومكتوب إنه كده.", "en": "No fake prices: every figure here is indicative and labelled as such."}, "k40": {"ar": "مفيش تقييمات مخترعة ولا حجوزات وهمية.", "en": "No invented reviews and no fake bookings."}, "k41": {"ar": "معلومات التأشيرات بنقدمها كصورة عامة مع تنبيه دائم لمراجعة المصدر الرسمي.", "en": "Visa information is the general picture, always with a reminder to check official sources for your nationality."}, "k42": {"ar": "لو وجهة مش مناسبة لميزانيتك أو توقيتك، هنقولك كده.", "en": "If a destination doesn't fit your budget or timing, we'll say so."}, "k43": {"ar": "كلمنا", "en": "Talk to us"}, "k44": {"ar": "التأشيرة: الأساسيات حسب جنسيتك", "en": "Visa basics — depends on your nationality"}, "k45": {"ar": "تنبيه مهم:", "en": "Important:"}, "k46": {"ar": "أفضل وقت للزيارة", "en": "Best time to visit"}, "k47": {"ar": "فين تسكن؟", "en": "Where to stay?"}, "k48": {"ar": "خيارات إقامة إضافية", "en": "More stay options"}, "k49": {"ar": "اعرف أكتر", "en": "Learn more"}, "k50": {"ar": "أهم الحاجات اللي تعملها", "en": "Top things to do"}, "k51": {"ar": "احجز أنشطة وتجارب", "en": "Book activities & experiences"}, "k52": {"ar": "جولات منظمة", "en": "Organised tours"}, "k53": {"ar": "تذاكر وأنشطة", "en": "Tickets & activities"}, "k54": {"ar": "ميزانية استرشادية", "en": "Indicative budget"}, "k55": {"ar": "ازاي توفر؟", "en": "How to save?"}, "k56": {"ar": " شوف وجهات تانية", "en": " See other destinations"}, "k57": {"ar": "اسألنا عن رحلتك", "en": "Ask us about your trip"}, "k58": {"ar": "قارن مطارات دبي والشارقة وأبوظبي", "en": "Compare departure airports and dates"}, "k59": {"ar": "قارن الفنادق", "en": "Compare hotels"}, "k60": {"ar": "الأنشطة والتجارب", "en": "Activities & experiences"}, "k61": {"ar": "نشرة سَفرة بالإيميل", "en": "The SAFRA email newsletter"}, "k62": {"ar": "أفكار رحلات وتنبيهات مواسم للمسافرين حول العالم — رسائل قليلة ومفيدة، والاشتراك ببساطة بالإيميل.", "en": "Trip ideas and season alerts for travellers worldwide — few, useful emails, subscribe simply by email."}, "k63": {"ar": "اشترك في النشرة", "en": "Subscribe"}, "k64": {"ar": "الزر بيفتح برنامج الإيميل عندك برسالة جاهزة — مفيش بيانات بتتخزن على الموقع، وتقدر تلغي في أي وقت برد بسيط.", "en": "The button opens your email app with a ready message — no data is stored on this site, and you can unsubscribe anytime with a simple reply."}, "k65": {"ar": "سؤال عن رحلة، اقتراح وجهة، أو شراكة؟ ابعت لنا وهنرد عليك.", "en": "A trip question, destination suggestion, or partnership? Send it over and we'll reply."}, "k66": {"ar": "نموذج استفسار رحلة", "en": "Trip enquiry form"}, "k67": {"ar": "املأ التفاصيل والزر هيجهز إيميل جاهز للإرسال من برنامج الإيميل عندك — مفيش بيانات بتتخزن على الموقع.", "en": "Fill in the details and the button prepares a ready-to-send email in your email app — no data is stored on this site."}, "k68": {"ar": "وجهة تانية / مش متأكد", "en": "Another destination / not sure"}, "k69": {"ar": "جهز الإيميل وابعت", "en": "Prepare & send email"}, "k70": {"ar": "عشان نرد عليك أسرع", "en": "So we can reply faster"}, "k71": {"ar": "لو سؤالك عن رحلة، اكتب في رسالتك:", "en": "If your question is about a trip, include:"}, "k72": {"ar": "الوجهة اللي بتفكر فيها", "en": "The destination you're considering"}, "k73": {"ar": "المواعيد التقريبية وعدد الليالي", "en": "Rough dates and number of nights"}, "k74": {"ar": "عدد المسافرين (كبار وأطفال)", "en": "Travellers (adults and children)"}, "k75": {"ar": "الميزانية التقريبية بالدرهم", "en": "Rough budget"}, "k76": {"ar": "وقت الرد", "en": "Response time"}, "k77": {"ar": "يومي عمل", "en": "two business days"}, "k78": {"ar": "ملحوظة:", "en": "Note:"}, "k79": {"ar": "مثال: إجازة العيد، 5 ليالٍ", "en": "e.g. Eid holiday, 5 nights"}, "k80": {"ar": "مثال: 2 كبار + طفل", "en": "e.g. 2 adults + 1 child"}, "k81": {"ar": "شهر عسل؟ عيلة؟ أي طلبات خاصة؟", "en": "Honeymoon? Family? Any special requests?"}, "k82": {"ar":"متى تحجز رحلتك؟","en":"When to book your trip"}, "k83": {"ar":"قارن مواسم السفر وتعرّف على أثر العطلات والطلب في أسعار الرحلات.","en":"Compare travel seasons and see how holidays and demand can affect fares."}, "k84": {"ar": "تقويم المواسم من الإمارات", "en": "Season calendar"}, "k85": {"ar": "الفترة", "en": "Period"}, "k86": {"ar": "الطلب والأسعار", "en": "Demand & prices"}, "k87": {"ar": "نصيحتنا", "en": "Our advice"}, "k88": {"ar": "عيد الفطر وعيد الأضحى", "en": "Eid al-Fitr & Eid al-Adha"}, "k89": {"ar": "ذروة: الأسعار بتطلع بدري جدًا", "en": "Peak: prices rise very early"}, "k90": {"ar": "احجز قبلها بـ 2–3 شهور، واختار إلغاء مجاني", "en": "Book 2–3 months ahead, choose free cancellation"}, "k91": {"ar": "الصيف (يونيو–أغسطس)", "en": "Summer (June–August)"}, "k92": {"ar": "هروب من الحر: جورجيا وبالي مطلوبة", "en": "Heat escape: Georgia & Bali in demand"}, "k93": {"ar": "اليوم الوطني الإماراتي (أوائل ديسمبر)", "en": "UAE National Day (early December)"}, "k94": {"ar": "ويك إند طويل وطلب عالي", "en": "Long weekend, high demand"}, "k95": {"ar": "ستايكيشن دبي أو وجهة قريبة لو حجزت بدري", "en": "Dubai staycation or a nearby destination if booked early"}, "k96": {"ar": "يناير–فبراير (بعد رأس السنة)", "en": "January–February (after New Year)"}, "k97": {"ar": "أهدى وأرخص غالبًا", "en": "Calmer and usually cheaper"}, "k98": {"ar": "أحلى وقت لعروض الفنادق والأنشطة", "en": "Best time for hotel & activity deals"}, "k99": {"ar": "رمضان", "en": "Ramadan"}, "k100": {"ar": "طلب أقل على وجهات كتير", "en": "Lower demand for many destinations"}, "k101": {"ar": "أسعار حلوة لو مواعيدك مرنة، راعِ أوقات الصيام", "en": "Good prices if your dates are flexible; respect fasting hours"}, "k102": {"ar": "قواعد صيد العروض", "en": "Deal-hunting rules"}, "k103": {"ar": "المرونة بتكسب:", "en": "Flexibility wins:"}, "k104": {"ar": "قارن الإجمالي مش الليلة:", "en": "Compare the total, not the nightly rate:"}, "k105": {"ar": "الإلغاء المجاني تأمين رخيص:", "en": "Free cancellation is cheap insurance:"}, "k106": {"ar": "احجز الأنشطة بدري في الذروة:", "en": "Book activities early in peak season:"}, "k107": {"ar": "خلي بالك من \"خصم 70%\":", "en": "Beware “70% off”:"}, "k108": {"ar": "قارن عروض الفنادق", "en": "Compare hotel deals"}, "k109": {"ar": "عروض الأنشطة", "en": "Activity deals"}, "k110": {"ar": "خيارات إقامة", "en": "Stay options"}, "k111": {"ar": "أرخص الأسعار: ازاي بنوصلك ليها بصراحة؟", "en": "Cheapest prices: how we honestly get you there"}, "k112": {"ar": "مفيش موقع يقدر يضمن \"أرخص سعر في العالم\" طول الوقت — أسعار الطيران والفنادق بتتغير كل ساعة حسب الطلب والموسم وعدد الكراسي والغرف الباقية. اللي نقدر نعمله بجد: نوصلك بمنصات مقارنة وحجز معروفة تعرض الأسعار الحية وقت البحث، ونعلمك التوقيت والحيل اللي بتفرق فعلًا في السعر.", "en": "No site can guarantee “the cheapest price in the world” at all times — flight and hotel prices change hourly with demand, season and remaining seats and rooms. What we can genuinely do: connect you to well-known comparison and booking platforms showing live prices when you search, and teach you the timing and tricks that actually move the price."}, "k113": {"ar": "الأسعار الحية عند الشريك:", "en": "Live prices at the partner:"}, "k114": {"ar": "قارن أكتر من منصة:", "en": "Compare more than one platform:"}, "k115": {"ar": "احجز بدري في الذروة:", "en": "Book early for peak season:"}, "k116": {"ar": " أداة مقارنة الأسعار الحية — قيد التفعيل", "en": " Live price comparison tool — being activated"}, "k117": {"ar": "بحث الصفحة الرئيسية", "en": "homepage search"}, "k118": {"ar": "تنبيهات أسعار بالإيميل", "en": "Price alerts by email"}, "k119": {"ar": "بنبعت تنبيهات بسيطة لما نلاقي موسم حلو أو فكرة رحلة تستاهل — من غير إزعاج ومن غير بيع بياناتك. الاشتراك بالإيميل:", "en": "We send simple alerts when we spot a good season or a trip idea worth it — no spam, no selling your data. Subscribe by email:"}, "k120": {"ar": "اشترك بالتنبيهات", "en": "Subscribe to alerts"}, "k121": {"ar": "الضغط على الزر بيفتح برنامج الإيميل عندك برسالة جاهزة لينا — مفيش بيانات بتتخزن على الموقع.", "en": "The button opens your email app with a ready message to us — no data is stored on this site."}, "k122": {"ar": "مثال: جورجيا، المالديف", "en": "e.g. Georgia, Maldives"}, "k123": {"ar":"اكتشف ٢٧٦ وجهة","en":"Explore 276 destinations"}, "k124": {"ar":"ابحث عن وجهة، وقارن مواسم السفر والتأشيرات والميزانية قبل الحجز.","en":"Search by place, then compare seasons, visa guidance and estimated budgets."}, "k125": {"ar": "وسوم التأشيرة استرشادية:", "en": "Visa tags are indicative:"}, "k126": {"ar": "الخليج والشرق الأوسط", "en": "Gulf & Middle East"}, "k127": {"ar": "ستايكيشن وفنادق وأنشطة في مدينتك", "en": "Staycations, hotels and city activities"}, "k128": {"ar": "التأشيرة: سهلة غالبًا", "en": "Visa: usually easy"}, "k129": {"ar": "اقرأ الدليل ", "en": "Read the guide "}, "k130": {"ar": "جزيرة ياس واللوفر وجامع الشيخ زايد", "en": "Yas Island, the Louvre and Sheikh Zayed Mosque"}, "k131": {"ar": "الدليل الكامل قريبًا — ابحث واحجز دلوقتي:", "en": "Full guide coming soon — search & book now:"}, "k132": {"ar": "أنشطة", "en": "Activities"}, "k133": {"ar": "العلا والدرعية وجدة ومكة والمدينة", "en": "AlUla, Diriyah, Jeddah, Makkah and Madinah"}, "k134": {"ar": "التأشيرة: إلكترونية", "en": "Visa: eVisa"}, "k135": {"ar": "الدوحة وسوق واقف ومتاحف عالمية", "en": "Doha, Souq Waqif and world-class museums"}, "k136": {"ar": "مسقط والوديان وصلالة الخضرا", "en": "Muscat, wadis and green Salalah"}, "k137": {"ar": "أبراج الكويت وسوق المباركية", "en": "Kuwait Towers and Souq Al-Mubarakiya"}, "k138": {"ar": "المنامة وسوقها وقلعة البحرين", "en": "Manama, its souq and Bahrain Fort"}, "k139": {"ar": "البترا ووادي رم والبحر الميت", "en": "Petra, Wadi Rum and the Dead Sea"}, "k140": {"ar": "بيروت وجبيل وجبال الأرز", "en": "Beirut, Byblos and the Cedars mountains"}, "k141": {"ar": "التأشيرة: تحتاج تأشيرة مسبقة", "en": "Visa: in advance"}, "k142": {"ar": "إسطنبول وأنطاليا وكابادوكيا", "en": "Istanbul, Antalya and Cappadocia"}, "k143": {"ar": "أهرامات ونيل وبحر أحمر", "en": "Pyramids, Nile & Red Sea"}, "k144": {"ar": "آسيا", "en": "Asia"}, "k145": {"ar": "تبليسي وجبال القوقاز وكازبيغي", "en": "Tbilisi, the Caucasus and Kazbegi"}, "k146": {"ar": "باكو وقابالا وشاكي", "en": "Baku, Gabala and Sheki"}, "k147": {"ar": "بانكوك وبوكيت وجزر وأكل شارع", "en": "Bangkok, Phuket, islands and street food"}, "k148": {"ar": "كوالالمبور ولانكاوي وأكل حلال", "en": "Kuala Lumpur, Langkawi and halal food"}, "k149": {"ar": "مدينة المستقبل وسنتوسا", "en": "City of the future and Sentosa"}, "k150": {"ar": "معابد وشلالات وحقول أرز", "en": "Temples, waterfalls and rice fields"}, "k151": {"ar": "هانوي وخليج ها لونغ وهوي آن", "en": "Hanoi, Ha Long Bay and Hoi An"}, "k152": {"ar": "بوراكاي وبالاوان وجزر لا تنتهي", "en": "Boracay, Palawan and endless islands"}, "k153": {"ar": "دلهي وتاج محل وكيرالا الخضرا", "en": "Delhi, the Taj Mahal and green Kerala"}, "k154": {"ar": "شاي وجبال وشواطئ وسفاري", "en": "Tea country, mountains, beaches and safari"}, "k155": {"ar": "طوكيو وكيوتو وجبل فوجي", "en": "Tokyo, Kyoto and Mount Fuji"}, "k156": {"ar": "سيول وقصورها وأكلها الشهير", "en": "Seoul, its palaces and famous food"}, "k157": {"ar": "أوروبا", "en": "Europe"}, "k158": {"ar": "برشلونة ومدريد والأندلس", "en": "Barcelona, Madrid and Andalusia"}, "k159": {"ar": "روما وفلورنسا والبندقية", "en": "Rome, Florence and Venice"}, "k160": {"ar": "أثينا وسانتوريني والجزر", "en": "Athens, Santorini and the islands"}, "k161": {"ar": "لندن وإدنبرة ومانشستر", "en": "London, Edinburgh and Manchester"}, "k162": {"ar": "باريس والريفيرا الفرنسية", "en": "Paris and the French Riviera"}, "k163": {"ar": "برلين وميونخ وغابات بافاريا", "en": "Berlin, Munich and Bavarian forests"}, "k164": {"ar": "أمستردام وقنواتها وطواحينها", "en": "Amsterdam, its canals and windmills"}, "k165": {"ar": "جبال الألب وبحيرات وقطارات بانورامية", "en": "The Alps, lakes and panoramic trains"}, "k166": {"ar": "فيينا وسالزبورغ وهالشتات", "en": "Vienna, Salzburg and Hallstatt"}, "k167": {"ar": "لشبونة وبورتو وشواطئ الألغارف", "en": "Lisbon, Porto and Algarve beaches"}, "k168": {"ar": "أفريقيا", "en": "Africa"}, "k169": {"ar": "مراكش وفاس وشفشاون والصحراء", "en": "Marrakech, Fes, Chefchaouen and the desert"}, "k170": {"ar": "سفاري ماساي مارا ونيروبي", "en": "Maasai Mara safari and Nairobi"}, "k171": {"ar": "كيب تاون وسفاري كروغر", "en": "Cape Town and Kruger safari"}, "k172": {"ar": "تونس العاصمة وسيدي بوسعيد والحمامات", "en": "Tunis, Sidi Bou Said and Hammamet"}, "k173": {"ar": "شواطئ وبهارات ومدينة حجرية", "en": "Beaches, spices and Stone Town"}, "k174": {"ar": "جزر وشواطئ", "en": "Islands & beaches"}, "k175": {"ar": "فيلات فوق الميه وشهر عسل", "en": "Overwater villas and honeymoons"}, "k176": {"ar": "شواطئ وجبال وشلالات", "en": "Beaches, mountains and waterfalls"}, "k177": {"ar": "جزر جرانيت ومياه فيروزية", "en": "Granite islands and turquoise water"}, "k178": {"ar": "شواطئ متوسطية ومدن قديمة", "en": "Mediterranean beaches and old towns"}, "k179": {"ar": "فاليتا وجزر صغيرة وتاريخ فرسان", "en": "Valletta, small islands and Knights' history"}, "k180": {"ar": "شوف تقويم المواسم وقواعد صيد العروض ", "en": "See the season calendar and deal-hunting rules "}, "k181": {"ar": "مثال: جورجيا، Thailand، جزر، شنغن…", "en": "e.g. Georgia, Thailand, islands, Schengen…"}, "k182": {"ar": "كل اللي محتاج تعرفه عن طريقة شغل سَفرة قبل ما تحجز أي رحلة.", "en": "Everything you need to know about how SAFRA works before booking any trip."}, "k183": {"ar": "ازاي سَفرة بتكسب؟", "en": "How does SAFRA earn?"}, "k184": {"ar": "من عمولات تسويقية بيدفعها شركاء الحجز لما تحجز من روابطنا. إحنا موقع محتوى وروابط، مش وكالة سفر، والتفاصيل في صفحة الإفصاح.", "en": "From affiliate commissions paid by booking partners when you book through our links. We're a content-and-links site, not a travel agency — details on the disclosure page."}, "k185": {"ar": "هل الحجز من روابطكم أغلى؟", "en": "Is booking through your links more expensive?"}, "k186": {"ar": "لأ، السعر اللي بتدفعه هو سعر موقع الحجز نفسه، والعمولة بتتخصم من هامش الشريك مش من جيبك. دايمًا قارن السعر النهائي قبل الدفع.", "en": "No — you pay the booking site's own price, and the commission comes out of the partner's margin, not your pocket. Always compare the final price before paying."}, "k187": {"ar": "مين مسؤول عن الإلغاء والتعديل؟", "en": "Who handles cancellations and changes?"}, "k188": {"ar": "موقع الحجز اللي دفعت عنده هو المسؤول عن شروط الإلغاء والتعديل والاسترداد. احتفظ برقم الحجز وراجع سياسة الإلغاء قبل الدفع، خصوصًا في مواسم الذروة.", "en": "The booking site you paid is responsible for cancellation, change and refund terms. Keep your booking reference and check the cancellation policy before paying, especially in peak season."}, "k189": {"ar": "هل أقدر أطلب رحلة متفصلة؟", "en": "Can I request a tailored trip?"}, "k190": {"ar": "أيوه، ابعت استفسارك من صفحة اتصل بنا (الوجهة، المواعيد، عدد المسافرين، الميزانية) وهنرد بأفكار وروابط مقارنة. الحجز والدفع بيتموا عند الشركاء مباشرة.", "en": "Yes — send your enquiry from the contact page (destination, dates, travellers, budget) and we'll reply with ideas and comparison links. Booking and payment happen directly with partners."}, "k191": {"ar": "هل الدفع آمن؟", "en": "Is payment safe?"}, "k192": {"ar": "الدفع بيتم على موقع الشريك نفسه ببوابات دفع معروفة. سَفرة ما بتطلبش بيانات بطاقتك أبدًا، لا على الموقع ولا بالإيميل. لو حد طلبها باسم سَفرة، ده مش إحنا.", "en": "Payment happens on the partner's own site through well-known payment gateways. SAFRA never asks for your card details, on the site or by email. If anyone asks in SAFRA's name, it's not us."}, "k193": {"ar": "هل الأسعار اللي عندكم نهائية؟", "en": "Are your prices final?"}, "k194": {"ar": "لأ، كل الأرقام استرشادية للتخطيط وبتتغير حسب الموسم وتوقيت الحجز. السعر النهائي هو اللي بيظهر على موقع الشريك وقت الحجز.", "en": "No — all figures are indicative for planning and change with season and booking timing. The final price is the one on the partner's site when you book."}, "k195": {"ar": "أبدأ منين في التخطيط؟", "en": "Where do I start planning?"}, "k196": {"ar": "ابدأ بدليل التأشيرات عشان تتأكد من متطلبات وجهتك من مصدر رسمي، وبعدين اقرأ دليل الوجهة، وقارن الفنادق والأنشطة من الروابط.", "en": "Start with the visa guide to confirm your destination's requirements for your nationality from an official source, then read the destination guide, and compare hotels and activities through the links."}, "k197": {"ar": "هل بتشتغلوا مع شركات أو مجموعات؟", "en": "Do you work with companies or groups?"}, "k198": {"ar": "ابعت لنا بالإيميل تفاصيل احتياجك وهنرد خلال يومي عمل عادةً.", "en": "Email us your requirements and we usually reply within two business days."}, "k199": {"ar": "تواصل معانا", "en": "Contact us"}, "k200": {"ar": "جبال وقهوة وأسعار حنينة", "en": "Mountains, coffee, kind prices"}, "k201": {"ar": "شهر عسل ما يتنسيش", "en": "An unforgettable honeymoon"}, "k202": {"ar": "ويك إند طويل يكفي", "en": "A long weekend is enough"}, "k203": {"ar": "بلغتك، وبسعر الشريك الرسمي", "en": "in your language, at the partner's official price"}, "k204": {"ar": "سَفرة بيوصلك بأشهر وجهات الإجازات حول العالم: أدلة عملية بالعربية والإنجليزية، أساسيات تأشيرات موضحة، وباقات جاهزة بأفكار حقيقية — وتحجز عبر شركائنا بأسعارهم الرسمية، من غير أي زيادة عليك.", "en": "SAFRA connects you with the world's favourite holiday destinations: practical guides in Arabic and English, clear visa basics, and ready-made package ideas — and you book through our partners at their official prices, with no markup from us."}, "k205": {"ar": " ابحث واحجز دلوقتي", "en": " Search & book now"}, "k206": {"ar": "شوف الباقات الجاهزة", "en": "See ready-made packages"}, "k207": {"ar": " من غير أسعار وهمية &nbsp;·&nbsp; الحجز والدفع عند الشريك مباشرة &nbsp;·&nbsp; دعم بالإيميل بالعربية والإنجليزية", "en": " No fake prices &nbsp;·&nbsp; Book & pay directly with the partner &nbsp;·&nbsp; Email support in Arabic & English"}, "k208": {"ar": "من جورجيا للمالديف لأوروبا — وجهات محبوبة للمسافرين من كل مكان", "en": "From Georgia to the Maldives to Europe — loved by travellers everywhere"}, "k209": {"ar": "الصورة العامة لكل وجهة — والتفاصيل دايمًا حسب جنسيتك، فراجع المصدر الرسمي", "en": "The general picture for each destination — details always depend on your nationality, so check official sources"}, "k210": {"ar": "بتدفع نفس سعر موقع الحجز — عمولتنا من الشريك، مش من جيبك", "en": "You pay the booking site's own price — our commission comes from the partner, not your pocket"}, "k211": {"ar": "ابعت وجهتك ومواعيدك وهنرد بأفكار عملية وروابط مفيدة", "en": "Send your destination and dates and we'll reply with practical ideas and useful links"}, "k212": {"ar": "ابدأ من هنا ", "en": "Start here "}, "k213": {"ar": "واحجز في دقائق", "en": "book in minutes"}, "k214": {"ar": "بحث مباشر على مواقع حجز معروفة في تبويب جديد، وبأسعارهم الرسمية لحظة بلحظة. اختر وجهة جاهزة أو اكتب وجهتك:", "en": "Live search on well-known booking sites in a new tab, at their official real-time prices. Pick a destination or type your own:"}, "k215": {"ar": " تبليسي", "en": " Tbilisi"}, "k216": {"ar": " المالديف", "en": " Maldives"}, "k217": {"ar": " إسطنبول", "en": " Istanbul"}, "k218": {"ar": " بالي", "en": " Bali"}, "k219": {"ar": " بانكوك", "en": " Bangkok"}, "k220": {"ar": " القاهرة", "en": " Cairo"}, "k221": {"ar": " طيران", "en": " Flights"}, "k222": {"ar": " فنادق", "en": " Hotels"}, "k223": {"ar": " أنشطة", "en": " Activities"}, "k224": {"ar": "ابحث عن طيران", "en": "Search flights"}, "k225": {"ar": "البحث بيفتح موقع المزود (Google Flights للطيران، Booking.com للفنادق، Klook للأنشطة) من غير معاملات تسويقية حاليًا. الأسعار والتوفر النهائي عند المزود وقت الحجز — وقارن براحتك، إحنا ما بنزوّدش عليك حاجة.", "en": "Search opens the provider's site (Google Flights for flights, Booking.com for hotels, Klook for activities). Final prices and availability are the provider's at booking time — compare freely, we never add a markup."}, "k226": {"ar": "أو احجز عبر شركائنا (روابط قيد التفعيل):", "en": "Or book through our partners:"}, "k227": {"ar": "فنادق Agoda", "en": "Agoda hotels"}, "k228": {"ar": "أنشطة Klook", "en": "Klook activities"}, "k229": {"ar": "جولات Viator", "en": "Viator tours"}, "k230": {"ar": "محول عملات سريع", "en": "Quick currency converter"}, "k231": {"ar": "أسعار تقريبية استرشادية (ديسمبر 2026) للتخطيط بس — سعر الصرف الحقيقي عند البنك أو الصرافة وقت التحويل.", "en": "Indicative approximate rates (December 2026) for planning only — the real rate is your bank's or exchange office's at conversion time."}, "k232": {"ar": "درهم AED", "en": "UAE dirham AED"}, "k233": {"ar": "دولار USD", "en": "US dollar USD"}, "k234": {"ar": "جنيه EGP", "en": "Egyptian pound EGP"}, "k235": {"ar": "يورو EUR", "en": "Euro EUR"}, "k236": {"ar": "جنيه إسترليني GBP", "en": "British pound GBP"}, "k237": {"ar": "الأكثر طلبًا ", "en": "Most loved "}, "k238": {"ar": "وبنفهمها", "en": "and understand"}, "k239": {"ar": "اخترنا وجهات محبوبة عالميًا: مناسبة للعائلات والأزواج والمسافرين المنفردين، وقيمتها حقيقية مقابل فلوسها.", "en": "Globally loved destinations: great for families, couples and solo travellers, with real value for money."}, "k240": {"ar": "GEORGIA · قوقاز", "en": "GEORGIA · Caucasus"}, "k241": {"ar": "الأقرب والأسهل من دبي", "en": "Easy, green and great value"}, "k242": {"ar": "تبليسي وجبال القوقاز وكازبيغي — طبيعة خضرا وأسعار حنينة ورحلة قصيرة من دبي.", "en": "Tbilisi, the Caucasus mountains and Kazbegi — green nature and kind prices."}, "k243": {"ar": "AZERBAIJAN · بحر قزوين", "en": "AZERBAIJAN · Caspian Sea"}, "k244": {"ar": "باكو في ويك إند طويل", "en": "Baku in a long weekend"}, "k245": {"ar": "باكو مزيج غريب وجميل بين الشرق وأوروبا، وجبال قابالا وشاكي على بعد ساعات.", "en": "Baku blends East and Europe beautifully, with Gabala and Sheki mountains a few hours away."}, "k246": {"ar": "MALDIVES · محيط هندي", "en": "MALDIVES · Indian Ocean"}, "k247": {"ar": "شهر عسل وإجازة العمر", "en": "Honeymoon of a lifetime"}, "k248": {"ar": "مياه فيروزية وفيلات فوق الميه. غالية لو غلطت في الاختيارات، وذكية لو خططت صح.", "en": "Turquoise water and overwater villas. Pricey if you choose wrong, smart if you plan right."}, "k249": {"ar": "BALI · إندونيسيا", "en": "BALI · Indonesia"}, "k250": {"ar": "طبيعة وثقافة بميزانية ذكية", "en": "Nature & culture on a smart budget"}, "k251": {"ar": "معابد وحقول أرز وشلالات وشواطئ — وجهة غنية بالتجربة وقيمة ممتازة مقابل الفلوس.", "en": "Temples, rice fields, waterfalls and beaches — rich experiences, excellent value."}, "k252": {"ar": "EGYPT · النيل والبحر الأحمر", "en": "EGYPT · Nile & Red Sea"}, "k253": {"ar": "من القاهرة وإسكندرية لأسوان والبحر الأحمر: تاريخ عظيم وشواطئ عالمية وإجازات تستاهل تتعمل صح.", "en": "From Cairo and Alexandria to Aswan and the Red Sea: great history and world-class beaches."}, "k254": {"ar": "DUBAI · الإمارات", "en": "DUBAI · UAE"}, "k255": {"ar": "إجازة من غير ما تسافر", "en": "A holiday without flying"}, "k256": {"ar": "ستايكيشن وفنادق وأنشطة للعيلة والضيوف — اكتشف مدينتك بعين سائح.", "en": "Staycations, hotels and activities for family and guests — see the city through a visitor's eyes."}, "k257": {"ar": "شوف كل الوجهات (40+) ", "en": "See all destinations (40+) "}, "k258": {"ar": "٣ خطوات بس", "en": "Just 3 steps"}, "k259": {"ar": "بتشتغل؟", "en": "works"}, "k260": {"ar": "ببساطة وشفافية كاملة.", "en": "Simply, and with full transparency."}, "k261": {"ar": "اقرأ الدليل", "en": "Read the guide"}, "k262": {"ar": "كل وجهة ليها دليل عملي: التأشيرة، الموسم، مناطق السكن، والأنشطة اللي تستاهل.", "en": "Every destination has a practical guide: visa, season, where to stay, and what's worth doing."}, "k263": {"ar": "قارن واحجز", "en": "Compare & book"}, "k264": {"ar": "روابط الحجز بتوديك لمواقع شركاء معروفين زي منصات الفنادق والأنشطة، وهناك بتكمل حجزك بأمان وبشروطهم.", "en": "Booking links take you to well-known partner sites for hotels and activities, where you complete your booking safely under their terms."}, "k265": {"ar": "سافر وانت مطمن", "en": "Travel with peace of mind"}, "k266": {"ar": "لو حجزت من روابطنا ممكن ناخد عمولة صغيرة من الشريك — من غير أي زيادة عليك. كده بنقدر نطوّر المحتوى.", "en": "If you book through our links we may earn a small partner commission — at no extra cost to you. That's how we keep improving."}, "k267": {"ar": "ليه تحجز من هنا؟", "en": "Why book through us?"}, "k268": {"ar": "سَفرة؟", "en": "SAFRA?"}, "k269": {"ar": "لأن تخطيط رحلة دولية مليان أسئلة عن التأشيرات والمواسم والميزانيات — وإحنا بنجاوب عليها ببساطة وصدق.", "en": "Because planning an international trip raises endless questions about visas, seasons and budgets — and we answer them simply and honestly."}, "k270": {"ar": "كلام عملي مش إعلاني", "en": "Practical, not promotional"}, "k271": {"ar": "بنقولك إمتى الوجهة غالية، وإمتى التأشيرة محتاجة تجهيز بدري، وفين ممكن توفر بجد.", "en": "We tell you when a destination is expensive, when a visa needs early prep, and where you can genuinely save."}, "k272": {"ar": "بالعربية والإنجليزية", "en": "In Arabic & English"}, "k273": {"ar": "محتوى مكتوب للمسافرين حول العالم، بأمثلة عملية وميزانيات استرشادية واضحة.", "en": "Written for travellers worldwide, with practical examples and clear indicative budgets."}, "k274": {"ar": "شفافية في الربح", "en": "Transparent earnings"}, "k275": {"ar": "نموذجنا تسويقي بالعمولة ومعلن بوضوح. مفيش أسعار مخفية ولا حجوزات وهمية.", "en": "Our affiliate model is declared openly. No hidden prices, no fake bookings."}, "k276": {"ar": "⏰ توقيت الحجز بيفرق", "en": "⏰ Timing matters"}, "k277": {"ar": "واللي بيحجز بدري بيكسب", "en": "early bookers win"}, "k278": {"ar": "أعياد وإجازات مدارس ومواسم ذروة: كل ما قربت من الموسم، الأسعار والتوفر بيضيقوا. شوف تقويم المواسم واختار توقيتك بذكاء، أو فعّل تنبيهات الأسعار بالإيميل.", "en": "Holidays, school breaks and peak seasons: the closer to the season, the tighter prices and availability get. Check the season calendar and time it smartly, or get price alerts by email."}, "k279": {"ar": " شوف تقويم العروض والمواسم", "en": " See the deals & seasons calendar"}, "k280": {"ar": "باقات جاهزة بميزانيات استرشادية", "en": "Ready packages with indicative budgets"}, "k281": {"ar": "قبل ما تحجز", "en": "Before you book"}, "k282": {"ar": "بتتكرر", "en": "questions"}, "k283": {"ar": "صفحة الأسئلة الشائعة", "en": "FAQ page"}, "k284": {"ar": "تقويم العروض والمواسم", "en": "the deals & seasons calendar"}, "k285": {"ar": "هل سَفرة وكالة سفر؟", "en": "Is SAFRA a travel agency?"}, "k286": {"ar": "لأ. سَفرة موقع محتوى وروابط تسويقية: بنرشدك وبنوصلك بمنصات حجز معروفة، والحجز والدفع بيتموا عندهم مباشرة وبشروطهم.", "en": "No. SAFRA is a content and affiliate-links site: we guide you and connect you to well-known booking platforms, and booking and payment happen directly with them under their terms."}, "k287": {"ar": "هل الأسعار اللي في الأدلة نهائية؟", "en": "Are the prices in the guides final?"}, "k288": {"ar": "لأ، أي أرقام عندنا استرشادية للتخطيط وبتتغير حسب الموسم وتاريخ الحجز. السعر النهائي دايمًا هو اللي بيظهر على موقع الشريك وقت الحجز.", "en": "No — every figure here is indicative for planning and changes with season and booking date. The final price is always the one on the partner's site when you book."}, "k289": {"ar": "هل التأشيرات سهلة لجنسيتي؟", "en": "Are visas easy for my nationality?"}, "k290": {"ar": "بتختلف من وجهة للتانية وبتتحدث باستمرار. في كل دليل بنوضح الصورة العامة وبننصحك تراجع المتطلبات الرسمية الحالية قبل الحجز.", "en": "It varies by destination and nationality and changes often. Each guide explains the general picture, and we always advise checking the current official requirements for your passport before booking."}, "k291": {"ar": "ازاي بتكسبوا؟", "en": "How do you earn?"}, "k292": {"ar": "عندك رحلة في دماغك ومحتار؟ ", "en": "Got a trip in mind and feeling torn? "}, "k293": {"ar": "ابعت لنا وجهتك ومواعيدك التقريبية وعدد المسافرين، وهنرد عليك بأفكار عملية وروابط حجز مفيدة — بالعربية أو الإنجليزية، ومن غير أي التزام.", "en": "Send us your destination, rough dates and traveller count, and we'll reply with practical ideas and useful booking links — in Arabic or English, with no obligation."}, "k294": {"ar": " راسلنا دلوقتي", "en": " Email us now"}, "k295": {"ar": "صفحة التواصل", "en": "Contact page"}, "k296": {"ar": "باقات جاهزة… اختر واطلب، وإحنا نجهزلك التفاصيل ", "en": "Ready-made packages… pick one and we'll help with the details "}, "k297": {"ar": "دي نماذج رحلات بنرشحها كتير، بميزانيات استرشادية عشان تخطط. سَفرة مش وكالة حجز: بنساعدك ترتب الفكرة، والحجز نفسه بيتم عند شركاء معروفين وبشروطهم.", "en": "Trip ideas we recommend often, with indicative budgets for planning. SAFRA is not a booking agency: we help shape the idea, and booking itself happens with well-known partners under their terms."}, "k298": {"ar": "مهم:", "en": "Important:"}, "k299": {"ar": "استرشادية", "en": "indicative"}, "k300": {"ar": "5–7 ليالٍ · للعرسان", "en": "5–7 nights · honeymooners"}, "k301": {"ar": "شهر عسل في المالديف", "en": "Maldives honeymoon"}, "k302": {"ar": "فيلا فوق الميه أو منتجع جزيرة، إفطار وعشاء، نقل بالقارب أو الطائرة المائية، وسنوركلينج.", "en": "Overwater villa or island resort, breakfast and dinner, boat or seaplane transfer, and snorkelling."}, "k303": {"ar": "12,000 – 25,000 درهم", "en": "AED 12,000 – 25,000"}, "k304": {"ar": "لشخصين تقريبًا، أرقام استرشادية للتخطيط فقط — مش سعر نهائي ولا عرض حجز.", "en": "for two people approx. Indicative planning figures only — not a final price or booking offer."}, "k305": {"ar": "عادةً بتشمل:", "en": "Usually includes:"}, "k306": {"ar": "طيران من دبي لماليه", "en": "Flights to Malé"}, "k307": {"ar": "إقامة منتجع مع نصف إقامة", "en": "Resort stay with half board"}, "k308": {"ar": "النقل الداخلي للجزيرة", "en": "Island transfer"}, "k309": {"ar": "تجربة سنوركلينج أو عشاء خاص", "en": "Snorkelling trip or private dinner"}, "k310": {"ar": " اطلب الباقة", "en": " Request this package"}, "k311": {"ar": "اقرأ دليل المالديف", "en": "Read the Maldives guide"}, "k312": {"ar": "5–6 أيام · عائلات", "en": "5–6 days · families"}, "k313": {"ar": "جورجيا للعيلة", "en": "Georgia for the family"}, "k314": {"ar": "تبليسي وكازبيغي ووادي مارتفيلي بوتيرة هادية تناسب الأطفال وكبار السن.", "en": "Tbilisi, Kazbegi and Martvili Canyon at an easy pace for kids and grandparents."}, "k315": {"ar": "6,000 – 10,000 درهم", "en": "AED 6,000 – 10,000"}, "k316": {"ar": "طيران اقتصادي من دبي", "en": "Economy flights"}, "k317": {"ar": "فندق عائلي في تبليسي", "en": "Family hotel in Tbilisi"}, "k318": {"ar": "رحلات يومية منظمة", "en": "Organised day trips"}, "k319": {"ar": "تأمين سفر أساسي", "en": "Basic travel insurance"}, "k320": {"ar": "اقرأ دليل جورجيا", "en": "Read the Georgia guide"}, "k321": {"ar": "4 أيام · ويك إند طويل", "en": "4 days · long weekend"}, "k322": {"ar": "أذربيجان بميزانية ذكية", "en": "Azerbaijan on a smart budget"}, "k323": {"ar": "باكو وقابالا: مدينة أنيقة وطبيعة جبلية من غير ما تكسر الميزانية.", "en": "Baku and Gabala: an elegant city plus mountain nature without breaking the budget."}, "k324": {"ar": "3,500 – 6,000 درهم", "en": "AED 3,500 – 6,000"}, "k325": {"ar": "طيران من دبي أو الشارقة", "en": "Flights"}, "k326": {"ar": "فندق متوسط في باكو", "en": "Mid-range hotel in Baku"}, "k327": {"ar": "جولة مدينة + يوم جبلي", "en": "City tour + mountain day"}, "k328": {"ar": "شريحة اتصال محلية", "en": "Local SIM card"}, "k329": {"ar": "اقرأ دليل أذربيجان", "en": "Read the Azerbaijan guide"}, "k330": {"ar": "7–9 أيام · أزواج وصحاب", "en": "7–9 days · couples & friends"}, "k331": {"ar": "بالي: طبيعة وثقافة", "en": "Bali: nature & culture"}, "k332": {"ar": "أوبود للطبيعة والثقافة، وأولواتو أو نوسا دوا للبحر، مع يوم شلالات.", "en": "Ubud for nature and culture, Uluwatu or Nusa Dua for the sea, plus a waterfall day."}, "k333": {"ar": "7,000 – 12,000 درهم", "en": "AED 7,000 – 12,000"}, "k334": {"ar": "طيران مع ترانزيت", "en": "Flights (usually one stop)"}, "k335": {"ar": "إقامة مقسومة بين منطقتين", "en": "Stay split between two areas"}, "k336": {"ar": "سائق خاص لأيام الجولات", "en": "Private driver for tour days"}, "k337": {"ar": "أنشطة وتذاكر معابد", "en": "Activities & temple tickets"}, "k338": {"ar": "اقرأ دليل بالي", "en": "Read the Bali guide"}, "k339": {"ar": "أسبوع · زيارة + إجازة", "en": "One week · history + beach"}, "k340": {"ar": "مصر: تاريخ وبحر أحمر", "en": "Egypt: history & Red Sea"}, "k341": {"ar": "القاهرة وإسكندرية والأهرامات، وكم يوم بحر أحمر أو رحلة نيلية قصيرة.", "en": "Cairo, Alexandria and the Pyramids, plus a few Red Sea days or a short Nile cruise."}, "k342": {"ar": "4,000 – 8,000 درهم", "en": "AED 4,000 – 8,000"}, "k343": {"ar": "طيران للقاهرة/إسكندرية", "en": "Flights to Cairo/Alexandria"}, "k344": {"ar": "إقامة مرنة قابلة للإلغاء", "en": "Flexible, cancellable stay"}, "k345": {"ar": "تنقلات داخلية", "en": "Internal transfers"}, "k346": {"ar": "يومين منتجع بحر أحمر", "en": "Two days at a Red Sea resort"}, "k347": {"ar": "اقرأ دليل مصر", "en": "Read the Egypt guide"}, "k348": {"ar": "ليلتين–3 · من غير سفر", "en": "2–3 nights · no flying"}, "k349": {"ar": "ستايكيشن دبي", "en": "Dubai staycation"}, "k350": {"ar": "فندق على البحر أو وسط المدينة، أنشطة للعيلة أو الضيوف، وعشاء يستاهل.", "en": "Beach or city hotel, activities for family or guests, and a dinner worth dressing up for."}, "k351": {"ar": "1,500 – 4,000 درهم", "en": "AED 1,500 – 4,000"}, "k352": {"ar": "إقامة فندقية بإفطار", "en": "Hotel stay with breakfast"}, "k353": {"ar": "تذاكر أنشطة مختارة", "en": "Selected activity tickets"}, "k354": {"ar": "تجربة عشاء أو رحلة بحرية", "en": "Dinner experience or boat trip"}, "k355": {"ar": "دخول مبكر/خروج متأخر لو متاح", "en": "Early check-in/late checkout if available"}, "k356": {"ar": "اقرأ دليل دبي", "en": "Read the Dubai guide"}, "k357": {"ar": "عايز رحلة على مقاسك؟", "en": "Want a trip tailored to you?"}, "k358": {"ar": "ابعت وجهتك ومواعيدك وميزانيتك، وهنرد بأفكار عملية وروابط مقارنة.", "en": "Send your destination, dates and budget, and we'll reply with practical ideas and comparison links."}, "k359": {"ar": "املأ نموذج الاستفسار", "en": "Fill the enquiry form"}, "k360": {"ar": "الوجهة", "en": "Destination"}};
var SAFRA_TITLES = {"azerbaijan.html": {"ar": "السفر إلى أذربيجان وباكو من دبي | دليل سَفرة", "en": "Travel to Azerbaijan | SAFRA guide"}, "bali.html": {"ar": "السفر إلى بالي | دليل سَفرة SAFRA", "en": "Travel to Bali | SAFRA guide"}, "dubai.html": {"ar": "أفكار إجازة وستايكيشن في دبي | سَفرة", "en": "Travel to Dubai | SAFRA guide"}, "egypt.html": {"ar": "السفر إلى مصر من الإمارات: أفكار رحلات | سَفرة", "en": "Travel to Egypt | SAFRA guide"}, "georgia.html": {"ar": "السفر إلى جورجيا | دليل سَفرة SAFRA", "en": "Travel to Georgia | SAFRA guide"}, "greece.html": {"ar": "السفر إلى اليونان | دليل سَفرة SAFRA", "en": "Travel to Greece | SAFRA guide"}, "italy.html": {"ar": "السفر إلى إيطاليا | دليل سَفرة SAFRA", "en": "Travel to Italy | SAFRA guide"}, "malaysia.html": {"ar": "السفر إلى ماليزيا | دليل سَفرة SAFRA", "en": "Travel to Malaysia | SAFRA guide"}, "maldives.html": {"ar": "السفر إلى المالديف من دبي: دليل عملي | سَفرة", "en": "Travel to the Maldives | SAFRA guide"}, "morocco.html": {"ar": "السفر إلى المغرب | دليل سَفرة SAFRA", "en": "Travel to Morocco | SAFRA guide"}, "oman.html": {"ar": "السفر إلى عُمان | دليل سَفرة SAFRA", "en": "Travel to Oman | SAFRA guide"}, "qatar.html": {"ar": "السفر إلى قطر | دليل سَفرة SAFRA", "en": "Travel to Qatar | SAFRA guide"}, "saudi.html": {"ar": "السفر إلى السعودية | دليل سَفرة SAFRA", "en": "Travel to Saudi Arabia | SAFRA guide"}, "singapore.html": {"ar": "السفر إلى سنغافورة | دليل سَفرة SAFRA", "en": "Travel to Singapore | SAFRA guide"}, "spain.html": {"ar": "السفر إلى إسبانيا | دليل سَفرة SAFRA", "en": "Travel to Spain | SAFRA guide"}, "thailand.html": {"ar": "السفر إلى تايلاند | دليل سَفرة SAFRA", "en": "Travel to Thailand | SAFRA guide"}, "turkey.html": {"ar": "السفر إلى تركيا | دليل سَفرة SAFRA", "en": "Travel to Turkey | SAFRA guide"}, "uk.html": {"ar": "السفر إلى بريطانيا | دليل سَفرة SAFRA", "en": "Travel to the United Kingdom | SAFRA guide"}};
(function () {
 var lang = document.documentElement.lang==='en'?'en':'ar';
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

// v6 seasonality: month filter, best-right-now, where-this-month.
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
  var filter=document.querySelector('.season-filter');
  if(filter){
    var cards=Array.prototype.slice.call(document.querySelectorAll('.dir-card[data-peak]'));
    var regions=Array.prototype.slice.call(document.querySelectorAll('[data-region]'));
    filter.addEventListener('click',function(e){
      var btn=e.target.closest('button'); if(!btn) return;
      filter.querySelectorAll('button').forEach(function(b){b.classList.remove('active');});
      btn.classList.add('active');
      var months=btn.getAttribute('data-season')?btn.getAttribute('data-season').split(',').map(Number):[Number(btn.getAttribute('data-month'))];
      cards.forEach(function(c){
        var peak=c.getAttribute('data-peak').split(',').map(Number);
        var show=months[0]===0||months.some(function(m){return peak.indexOf(m)!==-1;});
        c.style.display=show?'':'none';
      });
      regions.forEach(function(r){
        var any=Array.prototype.some.call(r.querySelectorAll('.dir-card'),function(c){return c.style.display!=='none';});
        r.style.display=any?'':'none';
      });
    });
  }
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
    ar:{fav:'المفضلة',compare:'قارن',recent:'شاهدت مؤخرًا',quiz:'مش عارف تروح فين؟',quizSub:'ثلاثة أسئلة. ثلاث وجهات تناسبك، مع السبب.',month:'شهر السفر',budget:'الميزانية للشخص',vibe:'المزاج',go:'رشّح لي',peak:'في ذروة موسمها',fits:'ضمن ميزانيتك',styleFit:'يناسب أسلوبك',clear:'امسح الكل',results:'وجهة مطابقة',maxFlight:'أقصى وقت طيران',visa:'التأشيرة',any:'الكل',easy:'سهلة',evisa:'إلكترونية',hard:'مسبقة',favOnly:'المفضلة فقط',compareTitle:'المقارنة',flight:'الطيران من دبي',best:'أفضل الشهور',budgetPP:'ميزانية استرشادية للشخص',styles:{honeymoon:'شهر عسل',family:'عائلة',adventure:'مغامرة',culture:'ثقافة',relaxation:'استرخاء',shopping:'تسوق'}},
    en:{fav:'Favourite',compare:'Compare',recent:'Recently viewed',quiz:'Not sure where?',quizSub:'Three questions. Three destinations that fit, with reasons.',month:'Travel month',budget:'Budget per person',vibe:'Vibe',go:'Recommend',peak:'At seasonal peak',fits:'Within your budget',styleFit:'Matches your style',clear:'Clear all',results:'matching destinations',maxFlight:'Max flight time',visa:'Visa',any:'Any',easy:'Easy',evisa:'eVisa',hard:'In advance',favOnly:'Favourites only',compareTitle:'Compare',flight:'Flight from Dubai',best:'Best months',budgetPP:'Indicative budget pp',styles:{honeymoon:'Honeymoon',family:'Family',adventure:'Adventure',culture:'Culture',relaxation:'Relaxation',shopping:'Shopping'}}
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
  // One list for the local catalogue and v7 Travelpayouts place suggestions.
  function autocomplete(input) {
    if (!input) return;
    const directory = input.id==='dest-search';
    const box = document.createElement('div');
    box.className = 'ac-box';
    box.id = input.id+'-options';
    box.setAttribute('role','listbox');
    box.hidden = true;
    input.parentNode.style.position = 'relative';
    input.parentNode.appendChild(box);
    input.setAttribute('autocomplete','off');
    input.setAttribute('role','combobox');
    input.setAttribute('aria-controls',box.id);
    input.setAttribute('aria-autocomplete','list');
    input.setAttribute('aria-expanded','false');
    let active=-1, timer, items=[], request=0;
    function close() {
      clearTimeout(timer);
      request++;
      box.hidden=true;
      input.removeAttribute('aria-activedescendant');
      input.setAttribute('aria-expanded','false');
      active=-1;
    }
    function pick(d) {
      input.value = d.name + (d.code && input.form?.dataset.mode==='flights'?' ('+d.code+')':'');
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.focus();
      close();
    }
    function render() {
      if (!items.length) return;
      box.replaceChildren();
      items.forEach((d,i)=>{
        const button = document.createElement('button');
        button.type = 'button';
        button.tabIndex = -1;
        button.id = box.id+i;
        button.setAttribute('role','option');
        button.textContent = d.name;
        const small = document.createElement('small');
        small.textContent = d.code || d.hint;
        button.append(small);
        button.addEventListener('mousedown',e=>e.preventDefault());
        button.addEventListener('click',()=>pick(d));
        box.append(button);
      });
      box.hidden=false;
      input.setAttribute('aria-expanded','true');
      highlight();
    }
    function highlight() {
      [...box.children].forEach((b,i)=>{
        b.classList.toggle('active',active===i);
        b.setAttribute('aria-selected',String(active===i));
      });
      if (active<0) return;
      input.setAttribute('aria-activedescendant',box.id+active);
      box.children[active].scrollIntoView({block:'nearest',behavior:'instant'});
    }
    input.addEventListener('blur',close);
    input.addEventListener('input',()=>{
      close();
      const term=input.value.trim().toLowerCase();
      if (!term) return;
      const flights=input.form?.dataset.mode==='flights';
      const source=flights?homeAirports:SAFRA_DEST;
      const included=new Set();
      items=[];
      for (const d of source) {
        const code=flights?d.code:'';
        const key=code||d.slug;
        if (included.has(key)) continue;
        if (d.en.toLowerCase().includes(term)||d.ar.includes(term)||code?.toLowerCase().startsWith(term)) {
          included.add(key);
          items.push({name:d[lang],code,hint:lang==='en'?d.ar:d.en});
          if (items.length>=7) break;
        }
      }
      render();
      if (directory || term.length<2 || !window.SAFRA_PLACES) return;
      const current=request;
      timer=setTimeout(async()=>{
        const suggestions=await window.SAFRA_PLACES(term);
        if (request!==current || !Array.isArray(suggestions) || active>=0) return;
        for (const p of suggestions) {
          if (!p.name || !/^[A-Z]{3}$/.test(p.code) || included.has(p.code)) continue;
          included.add(p.code);
          items.push({name:p.name,code:p.code,hint:p.country_name||''});
          if (items.length>=8) break;
        }
        render();
      },220);
    });
    input.addEventListener('keydown', e=>{
      if (box.hidden) return;
      if (e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        active=active<0 ? (e.key==='ArrowDown'?0:items.length-1) : (active+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
        highlight();
      } else if (e.key==='Enter'&&active>=0) {e.preventDefault();pick(items[active]);}
      else if (e.key==='Escape') close();
    });
  }
  autocomplete(document.getElementById('search-from'));
  autocomplete(document.getElementById('search-dest'));
  autocomplete(document.getElementById('dest-search'));
  const moreLegs=document.querySelector('#extra-legs');
  moreLegs?.addEventListener('legadded',()=>{
    moreLegs.lastElementChild.querySelectorAll('input:not([type=date])').forEach((field,i)=>{
      field.id='trip-'+(++fieldId);
      autocomplete(field);
    });
  });
  let fieldId=0;
  // destinations: hearts, compare, smart filters
  var cards=Array.prototype.slice.call(document.querySelectorAll('.dir-card[data-slug]'));
  var compare=[];
  function renderCompare(){
    var host=document.querySelector('[data-compare]');
    if(!host)return;
    if(compare.length<2){host.innerHTML='';return;}
    var rows=[[L.flight,function(d){return '≈'+(SAFRA_FLIGHT[d.slug]||d.flight||'—')+'h';}],[L.visa,function(d){return (L[(SAFRA_META[d.slug]||['check'])[0]]||(document.documentElement.lang==='en'?'Check':'تحقق'));}],[L.best,function(d){return d.peak.map(function(m){return monthNames[m-1];}).join(', ');}],[L.budgetPP,function(d){return 'AED '+d.lo.toLocaleString()+' – '+d.hi.toLocaleString();}]];
    host.innerHTML='<h3>'+L.compareTitle+'</h3><div class="table-scroll"><table><thead><tr><th></th>'+compare.map(function(s){var d=SAFRA_DEST.find(function(x){return x.slug===s;});return '<th>'+(lang==='en'?d.en:d.ar)+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr><th>'+r[0]+'</th>'+compare.map(function(s){var d=SAFRA_DEST.find(function(x){return x.slug===s;});return '<td>'+r[1](d)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>';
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
      });
      bar.querySelector('[data-compare-slug]').addEventListener('change',function(){
        if(this.checked){if(compare.length>=3){this.checked=false;return;}compare.push(slug);}
        else compare=compare.filter(function(s){return s!==slug;});
        renderCompare();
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
      '<span class="small" data-f-count aria-live="polite"></span><div data-compare></div>';
      season.parentNode.insertBefore(ui,season.nextSibling);
      function applyFilters(){
        var budget=Number(ui.querySelector('[data-f="budget"]').value);
        var flight=Number(ui.querySelector('[data-f="flight"]').value);
        var visa=ui.querySelector('[data-f="visa"]').value;
        var style=ui.querySelector('[data-f="style"]').value;
        var favOnly=ui.querySelector('[data-f="fav"]').checked;
        var visible=0;
        cards.forEach(function(c){
          var slug=c.getAttribute('data-slug');
          var d=SAFRA_DEST.find(function(x){return x.slug===slug;});
          var show=(!budget||d.lo<=budget)&&(SAFRA_FLIGHT[slug]||(d&&d.flight)||99)<=flight&&(!visa||(SAFRA_META[slug]||['check'])[0]===visa)&&(!style||(SAFRA_META[slug]||['check',[]])[1].indexOf(style)!==-1)&&(!favOnly||favs.indexOf(slug)!==-1);
          c.dataset.smartShow=show?'1':'0';
          if(show)visible++;
          c.style.display=show?'':'none';
        });
        document.querySelectorAll('[data-region]').forEach(function(r){
          var any=Array.prototype.some.call(r.querySelectorAll('.dir-card'),function(c){return c.style.display!=='none';});
          r.style.display=any?'':'none';
        });
        ui.querySelector('[data-f-count]').textContent=visible+' '+L.results;
      }
      ui.addEventListener('change',applyFilters);
      ui.querySelector('[data-f-clear]').addEventListener('click',function(){
        ui.querySelectorAll('select').forEach(function(s){s.selectedIndex=0;});
        ui.querySelector('[data-f="fav"]').checked=false;applyFilters();
      });
      applyFilters();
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
      result.scrollIntoView({behavior:'auto'});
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
    document.getElementById('signup-success').scrollIntoView({behavior:'auto'});
  });
});

// Keep the static links usable before enhancement and without JavaScript.
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('nav.main');
  if (!nav) return;
  const en = document.documentElement.lang === 'en';
  const burger = document.querySelector('.burger');
  let language = nav.querySelector('.lang-toggle');
  if (language?.matches('button')) {
    // Older guide and legal templates have a partial in-page translation.
    // Prefer the corresponding full page, retaining the current query and fragment.
    const next=document.createElement('a');
    next.className='lang-toggle';
    next.hreflang=en?'ar':'en';
    next.href=(en?'../':'en/')+(location.pathname.split('/').pop()||'index.html');
    next.setAttribute('aria-label', en?'النسخة العربية':'English version');
    language.replaceWith(next);
    language=next;
  }
  const logo = document.querySelector('header .logo');
  if (!logo || !language || !burger) return;
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  if (!logo.querySelector('.logo-mark')) logo.innerHTML = "<svg class=\"logo-mark\" viewBox=\"0 0 48 48\" aria-hidden=\"true\"><defs><linearGradient id=\"safra-g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#18b26b\"/><stop offset=\"1\" stop-color=\"#07856f\"/></linearGradient></defs><rect width=\"48\" height=\"48\" rx=\"13\" fill=\"url(#safra-g)\"/><path d=\"M13 34c9 0 3-8 10-10 6-1.7 9-3 9-9\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3.6\" stroke-linecap=\"round\" stroke-dasharray=\"0.1 6.2\"/><circle cx=\"13\" cy=\"34\" r=\"3.4\" fill=\"#fff\"/><path d=\"M32 7c4.4 0 7 2.8 7 6.2 0 4.6-7 10.8-7 10.8S25 17.8 25 13.2C25 9.8 27.6 7 32 7z\" fill=\"#fff\"/><circle cx=\"32\" cy=\"13.2\" r=\"2.7\" fill=\"#0a9a63\"/><path d=\"M15 18l9-5-3 5 4 1-7 4-1-4-4 2 2-3z\" fill=\"#d9f7e7\"/></svg><span class=\"logo-word\">safra<small>سَفرة · BOOKINGS</small></span>";
  logo.setAttribute('aria-label',en?'SAFRA home':'سَفرة، الصفحة الرئيسية');
  language.innerHTML = icon('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18q8-9 0-18') + (en ? 'العربية' : 'EN');
  language.href += location.search + location.hash;
  language.lang = en ? 'ar' : 'en';
  nav.after(language);
  nav.id = 'site-menu';
  burger.setAttribute('aria-controls',nav.id);
  burger.innerHTML = icon('M3 6h18M3 12h18M3 18h18');
  const more = document.createElement('details');
  more.className = 'more';
  more.innerHTML = '<summary>'+(en ? 'More' : 'المزيد') + icon('M6 9l6 6 6-6')+'</summary><div></div>';
  ['index','deals','visa-guide','blog','faq','about','contact','signup'].forEach(page => {
    const link = nav.querySelector('a[href$="'+page+'.html"]');
    if (link) more.lastChild.append(link);
  });
  const tailor = nav.querySelector('[href="tailor.html"]') || document.createElement('a');
  tailor.href = 'tailor.html';
  if (location.pathname.endsWith('/tailor.html')) tailor.setAttribute('aria-current', 'page');
  tailor.innerHTML = icon('M10 3C9 10 8 11 2 12c6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-9Zm9-1v6m-3-3h6') + (en ? 'Plan my trip' : 'صمّم رحلتي');
  ['airlines','hotels','activities','extras','packages','destinations'].forEach(page => {
    const link = nav.querySelector('a[href="'+page+'.html"]');
    if (link) nav.append(link);
  });
  const cluster = nav.querySelector('.header-cluster');
  if (cluster) more.lastChild.append(cluster);
  nav.append(more,tailor);
  const compact = window.matchMedia('(max-width:1020px)');
  function alignMenu() {
    closeMenu(false);
    if (compact.matches) burger.before(language);
    else nav.after(language);
  }
  alignMenu();
  compact.addEventListener('change', alignMenu);
  function closeMenu(restore) {
    if (more.open && restore) more.firstChild.focus();
    else if (restore && nav.classList.contains('open')) burger.focus();
    if (!more.open || !restore) {
      nav.classList.remove('open');
      burger.setAttribute('aria-expanded','false');
    }
    more.open = false;
  }
  document.addEventListener('keydown', e => { if (e.key==='Escape') closeMenu(true); });
  ['click','focusin'].forEach(type => document.addEventListener(type, e => {
    if (!nav.contains(e.target) && !burger.contains(e.target)) closeMenu(false);
    else if (!more.contains(e.target)) more.open=false;
  }));
  const paths = {
    flights:'M3 13l8-3V4a1.5 1.5 0 0 1 3 0v6l8 3v2l-8-1v5l3 2v1l-4.5-1L8 22v-1l3-2v-5l-8 1z',
    hotels:'M2 20V5M2 16h20v4M10 16V9h9q3 0 3 3v4M8 11a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    activities:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-3 5-5 3 3-5z'
  };
  document.querySelectorAll('.tab[data-tab]').forEach(tab => {
    tab.insertAdjacentHTML('afterbegin',icon(paths[tab.dataset.tab]));
  });
});

// Home disclosure and shared favourites.
document.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('.journey')) return;
  const partners = document.querySelector('.partners');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && partners.open) {
      partners.open = false;
      partners.querySelector('summary').focus();
    }
  });
  ['click','focusin'].forEach(type => document.addEventListener(type, event => {
    if (partners.open && !partners.contains(event.target)) partners.open = false;
  }));
  // Use the directory's existing favourites. Never show a saved state on failure.
  const storageKey = 'safra-favs';
  const buttons = document.querySelectorAll('.save-place');
  function updateSaved() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(saved)) throw new TypeError();
      buttons.forEach(button => {
        button.hidden = false;
        button.setAttribute('aria-pressed',String(saved.includes(button.dataset.place)));
      });
      return saved;
    } catch {
      buttons.forEach(button => { button.hidden = true; });
      return null;
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    const saved = updateSaved();
    if (!saved) return;
    const slug = button.dataset.place;
    const next = saved.includes(slug) ? saved.filter(item => item !== slug) : saved.concat(slug);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      updateSaved();
    } catch {
      button.hidden = true;
    }
  }));
  updateSaved();
  window.addEventListener('pageshow', updateSaved);
  window.addEventListener('storage', updateSaved);
});

// Reuse the same cached, dated fares as airlines.html. No additional provider requests.
document.addEventListener('DOMContentLoaded', async () => {
  const board = document.querySelector('[data-feed]');
  if (!board) return;
  const en = document.documentElement.lang === 'en';
  const t = (a,b) => en ? a : b;
  const list = board.querySelector('.routes');
  const options = board.querySelector('.board-options');
  const filters = options.querySelector('.airport-list');
  const nonstop = options.querySelector('input');
  const stamp = board.querySelector('.board-stamp');
  const images = {CAI:'egypt.jpg',SPX:'egypt.jpg',SAW:'istanbul.webp',IST:'istanbul.webp',
    GYD:'azerbaijan.jpg',BKK:'bangkok.webp',TBS:'georgia.jpg',DMK:'bangkok.webp',MLE:'maldives.jpg',DPS:'bali.jpg'};
  const root = en ? '../assets/img/' : 'assets/img/';
  const locale = en ? 'en-GB' : 'ar-AE';
  const dateLabel = str => new Date(str + 'T12:00:00Z').toLocaleDateString(locale,
    {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const element = (tag,content,cls) => {
    const el = document.createElement(tag);
    if (content) el.textContent = content;
    if (cls) el.className = cls;
    return el;
  };
  let cache;
  try {
    const response = await fetch(board.dataset.feed);
    if (!response.ok) return;
    cache = await response.json();
  } catch { return; } // The static link to the full flights page stays available.
  if (cache.currency !== 'AED' || !Array.isArray(cache.flights)) return;
  const today = new Date(Date.now()+4*3600000).toISOString().slice(0,10);
  if (!/^\d{4}-\d\d-\d\d$/.test(cache.updated) || !Number.isFinite(Date.parse(cache.updated)) ||
      Date.parse(today) - Date.parse(cache.updated) > 7*86400000) return;
  const rows = cache.flights.filter(Boolean).map(f=>({...f,
      origin:f.origin_airport||f.origin, destination:f.destination_airport||f.destination
    })).filter(f => /^\d{4}-\d\d-\d\d$/.test(f.date) && f.date>=today && Number.isFinite(f.price_aed) && f.price_aed>0 &&
    f.origin && f.destination && f.city_en && f.city_ar && /^https:\/\/(www\.)?aviasales\.com\/search\//.test(f.link))
    .sort((a,b) => a.price_aed-b.price_aed);
  if (!rows.length) return;
  let airport = '';
  function render() {
    filters.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed',String(button.dataset.airport===airport));
    });
    const cities = new Set();
    list.replaceChildren();
    for (const f of rows) {
      if (airport && airport!==f.origin || nonstop.checked && !f.direct) continue;
      const city = f.destination==='DMK'?'Bangkok':f.city_en.split(' (')[0];
      if (cities.has(city)) continue;
      cities.add(city);
      const card = element('a',null,'route-card');
      card.href = f.link;
      card.rel = 'sponsored noopener';
      card.target = '_blank';
      const photo = element('img');
      photo.alt = '';
      photo.src = root + (images[f.destination] || 'airport.jpg');
      const caption = element('div',null,'route-caption');
      const codes = element('bdi',f.origin+' → '+f.destination,'iata');
      codes.dir = 'ltr';
      const heading = element('h3',t(city,f.destination==='DMK'?'بانكوك':f.city_ar.split(' (')[0]));
      const tag = element('span',f.direct?t('Nonstop','بدون توقف'):t('With stops','مع توقف'),'stop-tag');
      const route = element('div',null,'route-name');
      route.append(heading,codes);
      const date = element('time',dateLabel(f.date));
      date.dateTime = f.date;
      const amount = element('div',null,'amount');
      amount.append(element('span',t('From','من')),element('bdi','AED '+f.price_aed.toLocaleString('en-US')));
      caption.append(route,date,amount,element('span',t('Check fare','تحقّق من السعر'),'fare-action'));
      card.append(photo,tag,caption);
      list.append(card);
      if (cities.size===4) break;
    }
    if (!cities.size) {
      list.append(element('p',t('No matching fares. Try a different airport or turn off Nonstop only.',
        'لا تتوفر أسعار لهذه الخيارات. اختر مطارًا آخر أو ألغِ خيار «بدون توقف».')));
    }
  }
  const origins = new Map([['',t('All airports','كل المطارات')]]);
  rows.forEach(f => origins.set(f.origin,t(f.origin_city_en,f.origin_city_ar)||f.origin));
  origins.forEach((name,code) => {
    const button = element('button',name);
    button.type = 'button';
    button.dataset.airport = code;
    button.addEventListener('click',()=>{airport=code; render();});
    filters.appendChild(button);
  });
  nonstop.addEventListener('change',render);
  stamp.textContent = t('One-way via Aviasales · Updated ','ذهاب فقط عبر Aviasales · آخر تحديث ')+
    dateLabel(cache.updated) + t(' · Prices may change. ',' · قد تتغيّر الأسعار. ');
  const disclosure = element('a', t('Affiliate disclosure','الإفصاح عن العمولات'));
  disclosure.href = 'affiliate-disclosure.html';
  stamp.append(disclosure);
  options.hidden = false;
  render();
});
