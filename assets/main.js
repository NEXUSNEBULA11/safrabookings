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
      alert(document.documentElement.lang==='en' ? 'This booking link is still being activated. Soon you will be able to book right here — meanwhile, reach us via the contact page.' : 'رابط الحجز ده لسه بيتم تفعيله. قريبًا هتقدر تحجز من هنا مباشرة — وفي الوقت الحالي تقدر تتواصل معانا من صفحة اتصل بنا.');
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
var SAFRA_I18N = {"k1": {"ar": "تخطي إلى المحتوى", "en": "Skip to content"}, "k2": {"ar": "الرئيسية", "en": "Home"}, "k3": {"ar": "الوجهات", "en": "Destinations"}, "k4": {"ar": "باقات الرحلات", "en": "Trip packages"}, "k5": {"ar": "العروض", "en": "Deals"}, "k6": {"ar": "دليل التأشيرات", "en": "Visa guide"}, "k7": {"ar": "المدونة", "en": "Blog"}, "k8": {"ar": "الأسئلة الشائعة", "en": "FAQ"}, "k9": {"ar": "عن سَفرة", "en": "About SAFRA"}, "k10": {"ar": "اتصل بنا", "en": "Contact us"}, "k11": {"ar": "جورجيا", "en": "Georgia"}, "k12": {"ar": "المالديف", "en": "Maldives"}, "k13": {"ar": "مصر", "en": "Egypt"}, "k14": {"ar": "دليلك للسفر حول العالم بالعربية والإنجليزية — عشان تخطط رحلتك بثقة ومن غير لخبطة، من أي مكان في العالم.", "en": "Your guide to travelling the world, in Arabic and English — plan your trip with confidence, from anywhere."}, "k15": {"ar": "وجهات", "en": "Destinations"}, "k16": {"ar": "كل الوجهات (40+)", "en": "All destinations (40+)"}, "k17": {"ar": "أذربيجان", "en": "Azerbaijan"}, "k18": {"ar": "بالي", "en": "Bali"}, "k19": {"ar": "تايلاند", "en": "Thailand"}, "k20": {"ar": "تركيا", "en": "Turkey"}, "k21": {"ar": "دبي", "en": "Dubai"}, "k22": {"ar": "خطط رحلتك", "en": "Plan your trip"}, "k23": {"ar": "العروض والمواسم", "en": "Deals & seasons"}, "k24": {"ar": "عن الموقع", "en": "About the site"}, "k25": {"ar": "الإفصاح عن روابط التسويق", "en": "Affiliate disclosure"}, "k26": {"ar": "سياسة الخصوصية", "en": "Privacy policy"}, "k27": {"ar": "الشروط والأحكام", "en": "Terms & conditions"}, "k28": {"ar": "إفصاح:", "en": "Disclosure:"}, "k29": {"ar": "صفحة الإفصاح", "en": "disclosure page"}, "k30": {"ar": "© 2026 سَفرة SAFRA — safrabookings.com. كل الحقوق محفوظة.", "en": "© 2026 SAFRA — safrabookings.com. All rights reserved."}, "k31": {"ar": "موقع صغير بهدف واضح: نساعد المسافرين حول العالم يخططوا إجازاتهم بثقة، بالعربية أو الإنجليزية.", "en": "A small site with a clear goal: help travellers worldwide plan holidays with confidence, in Arabic or English."}, "k32": {"ar": "أهلًا بيك في سَفرة", "en": "Welcome to SAFRA"}, "k33": {"ar": "سَفرة (SAFRA) موقع محتوى سفر دولي بالعربية والإنجليزية، للمسافرين من أي مكان في العالم اللي بيخططوا إجازاتهم حوالين المواسم والأعياد وإجازات المدارس.", "en": "SAFRA is an international travel-content site in Arabic and English, for travellers anywhere in the world planning holidays around seasons, festivals and school breaks."}, "k34": {"ar": "مين فريق سَفرة؟", "en": "Who is Team SAFRA?"}, "k35": {"ar": "إحنا فريق سَفرة — فريق صغير متخصص في عمليات السفر، مقيم في دبي وبنخدم مسافرين حول العالم. شفنا بنفسنا قد إيه التخطيط لرحلة ممكن يبقى ملخبط: تأشيرات بتتغير، أسعار بتقفز، ومعلومات متناقضة. سَفرة محاولتنا نقدم الصورة ببساطة وصدق — نموذج تسويقي شفاف بالعمولة، من غير أسعار وهمية ولا تقييمات مخترعة.", "en": "We're Team SAFRA — a small travel-operations team based in Dubai, serving travellers worldwide. We've seen first-hand how messy trip planning can get: visas change, prices jump, information contradicts itself. SAFRA is our attempt to present the picture simply and honestly — a transparent affiliate model, with no fake prices and no invented reviews."}, "k36": {"ar": "نموذجنا باختصار", "en": "Our model in short"}, "k37": {"ar": "صفحة الإفصاح عن روابط التسويق", "en": "affiliate disclosure page"}, "k38": {"ar": "وعدنا ليك", "en": "Our promise to you"}, "k39": {"ar": "مفيش أسعار وهمية: أي رقم عندنا استرشادي ومكتوب إنه كده.", "en": "No fake prices: every figure here is indicative and labelled as such."}, "k40": {"ar": "مفيش تقييمات مخترعة ولا حجوزات وهمية.", "en": "No invented reviews and no fake bookings."}, "k41": {"ar": "معلومات التأشيرات بنقدمها كصورة عامة مع تنبيه دائم لمراجعة المصدر الرسمي.", "en": "Visa information is the general picture, always with a reminder to check official sources for your nationality."}, "k42": {"ar": "لو وجهة مش مناسبة لميزانيتك أو توقيتك، هنقولك كده.", "en": "If a destination doesn't fit your budget or timing, we'll say so."}, "k43": {"ar": "كلمنا", "en": "Talk to us"}, "k44": {"ar": "التأشيرة: الأساسيات حسب جنسيتك", "en": "Visa basics — depends on your nationality"}, "k45": {"ar": "تنبيه مهم:", "en": "Important:"}, "k46": {"ar": "أفضل وقت للزيارة", "en": "Best time to visit"}, "k47": {"ar": "فين تسكن؟", "en": "Where to stay?"}, "k48": {"ar": "خيارات إقامة إضافية", "en": "More stay options"}, "k49": {"ar": "اعرف أكتر", "en": "Learn more"}, "k50": {"ar": "أهم الحاجات اللي تعملها", "en": "Top things to do"}, "k51": {"ar": "احجز أنشطة وتجارب", "en": "Book activities & experiences"}, "k52": {"ar": "جولات منظمة", "en": "Organised tours"}, "k53": {"ar": "تذاكر وأنشطة", "en": "Tickets & activities"}, "k54": {"ar": "ميزانية استرشادية", "en": "Indicative budget"}, "k55": {"ar": "ازاي توفر؟", "en": "How to save?"}, "k56": {"ar": "← شوف وجهات تانية", "en": "→ See other destinations"}, "k57": {"ar": "اسألنا عن رحلتك", "en": "Ask us about your trip"}, "k58": {"ar": "قارن مطارات دبي والشارقة وأبوظبي", "en": "Compare departure airports and dates"}, "k59": {"ar": "قارن الفنادق", "en": "Compare hotels"}, "k60": {"ar": "الأنشطة والتجارب", "en": "Activities & experiences"}, "k61": {"ar": "نشرة سَفرة بالإيميل", "en": "The SAFRA email newsletter"}, "k62": {"ar": "أفكار رحلات وتنبيهات مواسم للمسافرين حول العالم — رسائل قليلة ومفيدة، والاشتراك ببساطة بالإيميل.", "en": "Trip ideas and season alerts for travellers worldwide — few, useful emails, subscribe simply by email."}, "k63": {"ar": "اشترك في النشرة", "en": "Subscribe"}, "k64": {"ar": "الزر بيفتح برنامج الإيميل عندك برسالة جاهزة — مفيش بيانات بتتخزن على الموقع، وتقدر تلغي في أي وقت برد بسيط.", "en": "The button opens your email app with a ready message — no data is stored on this site, and you can unsubscribe anytime with a simple reply."}, "k65": {"ar": "سؤال عن رحلة، اقتراح وجهة، أو شراكة؟ ابعت لنا وهنرد عليك.", "en": "A trip question, destination suggestion, or partnership? Send it over and we'll reply."}, "k66": {"ar": "نموذج استفسار رحلة", "en": "Trip enquiry form"}, "k67": {"ar": "املأ التفاصيل والزر هيجهز إيميل جاهز للإرسال من برنامج الإيميل عندك — مفيش بيانات بتتخزن على الموقع.", "en": "Fill in the details and the button prepares a ready-to-send email in your email app — no data is stored on this site."}, "k68": {"ar": "وجهة تانية / مش متأكد", "en": "Another destination / not sure"}, "k69": {"ar": "جهز الإيميل وابعت", "en": "Prepare & send email"}, "k70": {"ar": "عشان نرد عليك أسرع", "en": "So we can reply faster"}, "k71": {"ar": "لو سؤالك عن رحلة، اكتب في رسالتك:", "en": "If your question is about a trip, include:"}, "k72": {"ar": "الوجهة اللي بتفكر فيها", "en": "The destination you're considering"}, "k73": {"ar": "المواعيد التقريبية وعدد الليالي", "en": "Rough dates and number of nights"}, "k74": {"ar": "عدد المسافرين (كبار وأطفال)", "en": "Travellers (adults and children)"}, "k75": {"ar": "الميزانية التقريبية بالدرهم", "en": "Rough budget"}, "k76": {"ar": "وقت الرد", "en": "Response time"}, "k77": {"ar": "يومي عمل", "en": "two business days"}, "k78": {"ar": "ملحوظة:", "en": "Note:"}, "k79": {"ar": "مثال: إجازة العيد، 5 ليالٍ", "en": "e.g. Eid holiday, 5 nights"}, "k80": {"ar": "مثال: 2 كبار + طفل", "en": "e.g. 2 adults + 1 child"}, "k81": {"ar": "شهر عسل؟ عيلة؟ أي طلبات خاصة؟", "en": "Honeymoon? Family? Any special requests?"}, "k82": {"ar": "العروض الحقيقية بتتلقط بالتوقيت، مش بالحظ", "en": "Real deals are caught by timing, not luck"}, "k83": {"ar": "مفيش عندنا أسعار وهمية ولا عدّادات ضغط. دي الطريقة اللي بنفكر بيها في صيد سعر كويس من دبي والإمارات.", "en": "No fake prices or pressure countdowns here. This is how we think about hunting a good price, wherever you fly from."}, "k84": {"ar": "تقويم المواسم من الإمارات", "en": "Season calendar"}, "k85": {"ar": "الفترة", "en": "Period"}, "k86": {"ar": "الطلب والأسعار", "en": "Demand & prices"}, "k87": {"ar": "نصيحتنا", "en": "Our advice"}, "k88": {"ar": "عيد الفطر وعيد الأضحى", "en": "Eid al-Fitr & Eid al-Adha"}, "k89": {"ar": "ذروة: الأسعار بتطلع بدري جدًا", "en": "Peak: prices rise very early"}, "k90": {"ar": "احجز قبلها بـ 2–3 شهور، واختار إلغاء مجاني", "en": "Book 2–3 months ahead, choose free cancellation"}, "k91": {"ar": "الصيف (يونيو–أغسطس)", "en": "Summer (June–August)"}, "k92": {"ar": "هروب من الحر: جورجيا وبالي مطلوبة", "en": "Heat escape: Georgia & Bali in demand"}, "k93": {"ar": "اليوم الوطني الإماراتي (أوائل ديسمبر)", "en": "UAE National Day (early December)"}, "k94": {"ar": "ويك إند طويل وطلب عالي", "en": "Long weekend, high demand"}, "k95": {"ar": "ستايكيشن دبي أو وجهة قريبة لو حجزت بدري", "en": "Dubai staycation or a nearby destination if booked early"}, "k96": {"ar": "يناير–فبراير (بعد رأس السنة)", "en": "January–February (after New Year)"}, "k97": {"ar": "أهدى وأرخص غالبًا", "en": "Calmer and usually cheaper"}, "k98": {"ar": "أحلى وقت لعروض الفنادق والأنشطة", "en": "Best time for hotel & activity deals"}, "k99": {"ar": "رمضان", "en": "Ramadan"}, "k100": {"ar": "طلب أقل على وجهات كتير", "en": "Lower demand for many destinations"}, "k101": {"ar": "أسعار حلوة لو مواعيدك مرنة، راعِ أوقات الصيام", "en": "Good prices if your dates are flexible; respect fasting hours"}, "k102": {"ar": "قواعد صيد العروض", "en": "Deal-hunting rules"}, "k103": {"ar": "المرونة بتكسب:", "en": "Flexibility wins:"}, "k104": {"ar": "قارن الإجمالي مش الليلة:", "en": "Compare the total, not the nightly rate:"}, "k105": {"ar": "الإلغاء المجاني تأمين رخيص:", "en": "Free cancellation is cheap insurance:"}, "k106": {"ar": "احجز الأنشطة بدري في الذروة:", "en": "Book activities early in peak season:"}, "k107": {"ar": "خلي بالك من \"خصم 70%\":", "en": "Beware “70% off”:"}, "k108": {"ar": "قارن عروض الفنادق", "en": "Compare hotel deals"}, "k109": {"ar": "عروض الأنشطة", "en": "Activity deals"}, "k110": {"ar": "خيارات إقامة", "en": "Stay options"}, "k111": {"ar": "أرخص الأسعار: ازاي بنوصلك ليها بصراحة؟", "en": "Cheapest prices: how we honestly get you there"}, "k112": {"ar": "مفيش موقع يقدر يضمن \"أرخص سعر في العالم\" طول الوقت — أسعار الطيران والفنادق بتتغير كل ساعة حسب الطلب والموسم وعدد الكراسي والغرف الباقية. اللي نقدر نعمله بجد: نوصلك بمنصات مقارنة وحجز معروفة تعرض الأسعار الحية وقت البحث، ونعلمك التوقيت والحيل اللي بتفرق فعلًا في السعر.", "en": "No site can guarantee “the cheapest price in the world” at all times — flight and hotel prices change hourly with demand, season and remaining seats and rooms. What we can genuinely do: connect you to well-known comparison and booking platforms showing live prices when you search, and teach you the timing and tricks that actually move the price."}, "k113": {"ar": "الأسعار الحية عند الشريك:", "en": "Live prices at the partner:"}, "k114": {"ar": "قارن أكتر من منصة:", "en": "Compare more than one platform:"}, "k115": {"ar": "احجز بدري في الذروة:", "en": "Book early for peak season:"}, "k116": {"ar": "🔎 أداة مقارنة الأسعار الحية — قيد التفعيل", "en": "🔎 Live price comparison tool — being activated"}, "k117": {"ar": "بحث الصفحة الرئيسية", "en": "homepage search"}, "k118": {"ar": "تنبيهات أسعار بالإيميل", "en": "Price alerts by email"}, "k119": {"ar": "بنبعت تنبيهات بسيطة لما نلاقي موسم حلو أو فكرة رحلة تستاهل — من غير إزعاج ومن غير بيع بياناتك. الاشتراك بالإيميل:", "en": "We send simple alerts when we spot a good season or a trip idea worth it — no spam, no selling your data. Subscribe by email:"}, "k120": {"ar": "اشترك بالتنبيهات", "en": "Subscribe to alerts"}, "k121": {"ar": "الضغط على الزر بيفتح برنامج الإيميل عندك برسالة جاهزة لينا — مفيش بيانات بتتخزن على الموقع.", "en": "The button opens your email app with a ready message to us — no data is stored on this site."}, "k122": {"ar": "مثال: جورجيا، المالديف", "en": "e.g. Georgia, Maldives"}, "k123": {"ar": "43 وجهة… رحلتك الجاية واحدة منهم 🗺️", "en": "43 destinations… your next trip is one of them 🗺️"}, "k124": {"ar": "وجهات محبوبة حول العالم في مكان واحد: أدلة كاملة لأهمها، ووسوم تأشيرة استرشادية، وروابط بحث وحجز للباقي. اختر، اقرأ، واحجز عبر شركائنا بأسعارهم الرسمية.", "en": "Loved destinations worldwide in one place: full guides for the top ones, indicative visa tags, and search & booking links for the rest. Pick, read, and book through our partners at their official prices."}, "k125": {"ar": "وسوم التأشيرة استرشادية:", "en": "Visa tags are indicative:"}, "k126": {"ar": "الخليج والشرق الأوسط", "en": "Gulf & Middle East"}, "k127": {"ar": "ستايكيشن وفنادق وأنشطة في مدينتك", "en": "Staycations, hotels and city activities"}, "k128": {"ar": "التأشيرة: سهلة غالبًا", "en": "Visa: usually easy"}, "k129": {"ar": "اقرأ الدليل ←", "en": "Read the guide →"}, "k130": {"ar": "جزيرة ياس واللوفر وجامع الشيخ زايد", "en": "Yas Island, the Louvre and Sheikh Zayed Mosque"}, "k131": {"ar": "الدليل الكامل قريبًا — ابحث واحجز دلوقتي:", "en": "Full guide coming soon — search & book now:"}, "k132": {"ar": "أنشطة", "en": "Activities"}, "k133": {"ar": "العلا والدرعية وجدة ومكة والمدينة", "en": "AlUla, Diriyah, Jeddah, Makkah and Madinah"}, "k134": {"ar": "التأشيرة: إلكترونية", "en": "Visa: eVisa"}, "k135": {"ar": "الدوحة وسوق واقف ومتاحف عالمية", "en": "Doha, Souq Waqif and world-class museums"}, "k136": {"ar": "مسقط والوديان وصلالة الخضرا", "en": "Muscat, wadis and green Salalah"}, "k137": {"ar": "أبراج الكويت وسوق المباركية", "en": "Kuwait Towers and Souq Al-Mubarakiya"}, "k138": {"ar": "المنامة وسوقها وقلعة البحرين", "en": "Manama, its souq and Bahrain Fort"}, "k139": {"ar": "البترا ووادي رم والبحر الميت", "en": "Petra, Wadi Rum and the Dead Sea"}, "k140": {"ar": "بيروت وجبيل وجبال الأرز", "en": "Beirut, Byblos and the Cedars mountains"}, "k141": {"ar": "التأشيرة: تحتاج تأشيرة مسبقة", "en": "Visa: in advance"}, "k142": {"ar": "إسطنبول وأنطاليا وكابادوكيا", "en": "Istanbul, Antalya and Cappadocia"}, "k143": {"ar": "أهرامات ونيل وبحر أحمر", "en": "Pyramids, Nile & Red Sea"}, "k144": {"ar": "آسيا", "en": "Asia"}, "k145": {"ar": "تبليسي وجبال القوقاز وكازبيغي", "en": "Tbilisi, the Caucasus and Kazbegi"}, "k146": {"ar": "باكو وقابالا وشاكي", "en": "Baku, Gabala and Sheki"}, "k147": {"ar": "بانكوك وبوكيت وجزر وأكل شارع", "en": "Bangkok, Phuket, islands and street food"}, "k148": {"ar": "كوالالمبور ولانكاوي وأكل حلال", "en": "Kuala Lumpur, Langkawi and halal food"}, "k149": {"ar": "مدينة المستقبل وسنتوسا", "en": "City of the future and Sentosa"}, "k150": {"ar": "معابد وشلالات وحقول أرز", "en": "Temples, waterfalls and rice fields"}, "k151": {"ar": "هانوي وخليج ها لونغ وهوي آن", "en": "Hanoi, Ha Long Bay and Hoi An"}, "k152": {"ar": "بوراكاي وبالاوان وجزر لا تنتهي", "en": "Boracay, Palawan and endless islands"}, "k153": {"ar": "دلهي وتاج محل وكيرالا الخضرا", "en": "Delhi, the Taj Mahal and green Kerala"}, "k154": {"ar": "شاي وجبال وشواطئ وسفاري", "en": "Tea country, mountains, beaches and safari"}, "k155": {"ar": "طوكيو وكيوتو وجبل فوجي", "en": "Tokyo, Kyoto and Mount Fuji"}, "k156": {"ar": "سيول وقصورها وأكلها الشهير", "en": "Seoul, its palaces and famous food"}, "k157": {"ar": "أوروبا", "en": "Europe"}, "k158": {"ar": "برشلونة ومدريد والأندلس", "en": "Barcelona, Madrid and Andalusia"}, "k159": {"ar": "روما وفلورنسا والبندقية", "en": "Rome, Florence and Venice"}, "k160": {"ar": "أثينا وسانتوريني والجزر", "en": "Athens, Santorini and the islands"}, "k161": {"ar": "لندن وإدنبرة ومانشستر", "en": "London, Edinburgh and Manchester"}, "k162": {"ar": "باريس والريفيرا الفرنسية", "en": "Paris and the French Riviera"}, "k163": {"ar": "برلين وميونخ وغابات بافاريا", "en": "Berlin, Munich and Bavarian forests"}, "k164": {"ar": "أمستردام وقنواتها وطواحينها", "en": "Amsterdam, its canals and windmills"}, "k165": {"ar": "جبال الألب وبحيرات وقطارات بانورامية", "en": "The Alps, lakes and panoramic trains"}, "k166": {"ar": "فيينا وسالزبورغ وهالشتات", "en": "Vienna, Salzburg and Hallstatt"}, "k167": {"ar": "لشبونة وبورتو وشواطئ الألغارف", "en": "Lisbon, Porto and Algarve beaches"}, "k168": {"ar": "أفريقيا", "en": "Africa"}, "k169": {"ar": "مراكش وفاس وشفشاون والصحراء", "en": "Marrakech, Fes, Chefchaouen and the desert"}, "k170": {"ar": "سفاري ماساي مارا ونيروبي", "en": "Maasai Mara safari and Nairobi"}, "k171": {"ar": "كيب تاون وسفاري كروغر", "en": "Cape Town and Kruger safari"}, "k172": {"ar": "تونس العاصمة وسيدي بوسعيد والحمامات", "en": "Tunis, Sidi Bou Said and Hammamet"}, "k173": {"ar": "شواطئ وبهارات ومدينة حجرية", "en": "Beaches, spices and Stone Town"}, "k174": {"ar": "جزر وشواطئ", "en": "Islands & beaches"}, "k175": {"ar": "فيلات فوق الميه وشهر عسل", "en": "Overwater villas and honeymoons"}, "k176": {"ar": "شواطئ وجبال وشلالات", "en": "Beaches, mountains and waterfalls"}, "k177": {"ar": "جزر جرانيت ومياه فيروزية", "en": "Granite islands and turquoise water"}, "k178": {"ar": "شواطئ متوسطية ومدن قديمة", "en": "Mediterranean beaches and old towns"}, "k179": {"ar": "فاليتا وجزر صغيرة وتاريخ فرسان", "en": "Valletta, small islands and Knights' history"}, "k180": {"ar": "شوف تقويم المواسم وقواعد صيد العروض ←", "en": "See the season calendar and deal-hunting rules →"}, "k181": {"ar": "مثال: جورجيا، Thailand، جزر، شنغن…", "en": "e.g. Georgia, Thailand, islands, Schengen…"}, "k182": {"ar": "كل اللي محتاج تعرفه عن طريقة شغل سَفرة قبل ما تحجز أي رحلة.", "en": "Everything you need to know about how SAFRA works before booking any trip."}, "k183": {"ar": "ازاي سَفرة بتكسب؟", "en": "How does SAFRA earn?"}, "k184": {"ar": "من عمولات تسويقية بيدفعها شركاء الحجز لما تحجز من روابطنا. إحنا موقع محتوى وروابط، مش وكالة سفر، والتفاصيل في صفحة الإفصاح.", "en": "From affiliate commissions paid by booking partners when you book through our links. We're a content-and-links site, not a travel agency — details on the disclosure page."}, "k185": {"ar": "هل الحجز من روابطكم أغلى؟", "en": "Is booking through your links more expensive?"}, "k186": {"ar": "لأ، السعر اللي بتدفعه هو سعر موقع الحجز نفسه، والعمولة بتتخصم من هامش الشريك مش من جيبك. دايمًا قارن السعر النهائي قبل الدفع.", "en": "No — you pay the booking site's own price, and the commission comes out of the partner's margin, not your pocket. Always compare the final price before paying."}, "k187": {"ar": "مين مسؤول عن الإلغاء والتعديل؟", "en": "Who handles cancellations and changes?"}, "k188": {"ar": "موقع الحجز اللي دفعت عنده هو المسؤول عن شروط الإلغاء والتعديل والاسترداد. احتفظ برقم الحجز وراجع سياسة الإلغاء قبل الدفع، خصوصًا في مواسم الذروة.", "en": "The booking site you paid is responsible for cancellation, change and refund terms. Keep your booking reference and check the cancellation policy before paying, especially in peak season."}, "k189": {"ar": "هل أقدر أطلب رحلة متفصلة؟", "en": "Can I request a tailored trip?"}, "k190": {"ar": "أيوه، ابعت استفسارك من صفحة اتصل بنا (الوجهة، المواعيد، عدد المسافرين، الميزانية) وهنرد بأفكار وروابط مقارنة. الحجز والدفع بيتموا عند الشركاء مباشرة.", "en": "Yes — send your enquiry from the contact page (destination, dates, travellers, budget) and we'll reply with ideas and comparison links. Booking and payment happen directly with partners."}, "k191": {"ar": "هل الدفع آمن؟", "en": "Is payment safe?"}, "k192": {"ar": "الدفع بيتم على موقع الشريك نفسه ببوابات دفع معروفة. سَفرة ما بتطلبش بيانات بطاقتك أبدًا، لا على الموقع ولا بالإيميل. لو حد طلبها باسم سَفرة، ده مش إحنا.", "en": "Payment happens on the partner's own site through well-known payment gateways. SAFRA never asks for your card details, on the site or by email. If anyone asks in SAFRA's name, it's not us."}, "k193": {"ar": "هل الأسعار اللي عندكم نهائية؟", "en": "Are your prices final?"}, "k194": {"ar": "لأ، كل الأرقام استرشادية للتخطيط وبتتغير حسب الموسم وتوقيت الحجز. السعر النهائي هو اللي بيظهر على موقع الشريك وقت الحجز.", "en": "No — all figures are indicative for planning and change with season and booking timing. The final price is the one on the partner's site when you book."}, "k195": {"ar": "أبدأ منين في التخطيط؟", "en": "Where do I start planning?"}, "k196": {"ar": "ابدأ بدليل التأشيرات عشان تتأكد من متطلبات وجهتك من مصدر رسمي، وبعدين اقرأ دليل الوجهة، وقارن الفنادق والأنشطة من الروابط.", "en": "Start with the visa guide to confirm your destination's requirements for your nationality from an official source, then read the destination guide, and compare hotels and activities through the links."}, "k197": {"ar": "هل بتشتغلوا مع شركات أو مجموعات؟", "en": "Do you work with companies or groups?"}, "k198": {"ar": "ابعت لنا بالإيميل تفاصيل احتياجك وهنرد خلال يومي عمل عادةً.", "en": "Email us your requirements and we usually reply within two business days."}, "k199": {"ar": "تواصل معانا", "en": "Contact us"}, "k200": {"ar": "جبال وقهوة وأسعار حنينة", "en": "Mountains, coffee, kind prices"}, "k201": {"ar": "شهر عسل ما يتنسيش", "en": "An unforgettable honeymoon"}, "k202": {"ar": "ويك إند طويل يكفي", "en": "A long weekend is enough"}, "k203": {"ar": "بلغتك، وبسعر الشريك الرسمي", "en": "in your language, at the partner's official price"}, "k204": {"ar": "سَفرة بيوصلك بأشهر وجهات الإجازات حول العالم: أدلة عملية بالعربية والإنجليزية، أساسيات تأشيرات موضحة، وباقات جاهزة بأفكار حقيقية — وتحجز عبر شركائنا بأسعارهم الرسمية، من غير أي زيادة عليك.", "en": "SAFRA connects you with the world's favourite holiday destinations: practical guides in Arabic and English, clear visa basics, and ready-made package ideas — and you book through our partners at their official prices, with no markup from us."}, "k205": {"ar": "🔍 ابحث واحجز دلوقتي", "en": "🔍 Search & book now"}, "k206": {"ar": "شوف الباقات الجاهزة", "en": "See ready-made packages"}, "k207": {"ar": "✓ من غير أسعار وهمية &nbsp;·&nbsp; ✓ الحجز والدفع عند الشريك مباشرة &nbsp;·&nbsp; ✓ دعم بالإيميل بالعربية والإنجليزية", "en": "✓ No fake prices &nbsp;·&nbsp; ✓ Book & pay directly with the partner &nbsp;·&nbsp; ✓ Email support in Arabic & English"}, "k208": {"ar": "من جورجيا للمالديف لأوروبا — وجهات محبوبة للمسافرين من كل مكان", "en": "From Georgia to the Maldives to Europe — loved by travellers everywhere"}, "k209": {"ar": "الصورة العامة لكل وجهة — والتفاصيل دايمًا حسب جنسيتك، فراجع المصدر الرسمي", "en": "The general picture for each destination — details always depend on your nationality, so check official sources"}, "k210": {"ar": "بتدفع نفس سعر موقع الحجز — عمولتنا من الشريك، مش من جيبك", "en": "You pay the booking site's own price — our commission comes from the partner, not your pocket"}, "k211": {"ar": "ابعت وجهتك ومواعيدك وهنرد بأفكار عملية وروابط مفيدة", "en": "Send your destination and dates and we'll reply with practical ideas and useful links"}, "k212": {"ar": "ابدأ من هنا ✈️", "en": "Start here ✈️"}, "k213": {"ar": "واحجز في دقائق", "en": "book in minutes"}, "k214": {"ar": "بحث مباشر على مواقع حجز معروفة في تبويب جديد، وبأسعارهم الرسمية لحظة بلحظة. اختر وجهة جاهزة أو اكتب وجهتك:", "en": "Live search on well-known booking sites in a new tab, at their official real-time prices. Pick a destination or type your own:"}, "k215": {"ar": "🇬🇪 تبليسي", "en": "🇬🇪 Tbilisi"}, "k216": {"ar": "🏝️ المالديف", "en": "🏝️ Maldives"}, "k217": {"ar": "🇹🇷 إسطنبول", "en": "🇹🇷 Istanbul"}, "k218": {"ar": "🌴 بالي", "en": "🌴 Bali"}, "k219": {"ar": "🇹🇭 بانكوك", "en": "🇹🇭 Bangkok"}, "k220": {"ar": "🇪🇬 القاهرة", "en": "🇪🇬 Cairo"}, "k221": {"ar": "✈️ طيران", "en": "✈️ Flights"}, "k222": {"ar": "🏨 فنادق", "en": "🏨 Hotels"}, "k223": {"ar": "🎟️ أنشطة", "en": "🎟️ Activities"}, "k224": {"ar": "ابحث عن طيران", "en": "Search flights"}, "k225": {"ar": "البحث بيفتح موقع المزود (Google Flights للطيران، Booking.com للفنادق، Klook للأنشطة) من غير معاملات تسويقية حاليًا. الأسعار والتوفر النهائي عند المزود وقت الحجز — وقارن براحتك، إحنا ما بنزوّدش عليك حاجة.", "en": "Search opens the provider's site (Google Flights for flights, Booking.com for hotels, Klook for activities). Final prices and availability are the provider's at booking time — compare freely, we never add a markup."}, "k226": {"ar": "أو احجز عبر شركائنا (روابط قيد التفعيل):", "en": "Or book through our partners:"}, "k227": {"ar": "فنادق Agoda", "en": "Agoda hotels"}, "k228": {"ar": "أنشطة Klook", "en": "Klook activities"}, "k229": {"ar": "جولات Viator", "en": "Viator tours"}, "k230": {"ar": "محول عملات سريع", "en": "Quick currency converter"}, "k231": {"ar": "أسعار تقريبية استرشادية (ديسمبر 2026) للتخطيط بس — سعر الصرف الحقيقي عند البنك أو الصرافة وقت التحويل.", "en": "Indicative approximate rates (December 2026) for planning only — the real rate is your bank's or exchange office's at conversion time."}, "k232": {"ar": "درهم AED", "en": "UAE dirham AED"}, "k233": {"ar": "دولار USD", "en": "US dollar USD"}, "k234": {"ar": "جنيه EGP", "en": "Egyptian pound EGP"}, "k235": {"ar": "يورو EUR", "en": "Euro EUR"}, "k236": {"ar": "جنيه إسترليني GBP", "en": "British pound GBP"}, "k237": {"ar": "الأكثر طلبًا 🔥", "en": "Most loved 🔥"}, "k238": {"ar": "وبنفهمها", "en": "and understand"}, "k239": {"ar": "اخترنا وجهات محبوبة عالميًا: مناسبة للعائلات والأزواج والمسافرين المنفردين، وقيمتها حقيقية مقابل فلوسها.", "en": "Globally loved destinations: great for families, couples and solo travellers, with real value for money."}, "k240": {"ar": "GEORGIA · قوقاز", "en": "GEORGIA · Caucasus"}, "k241": {"ar": "الأقرب والأسهل من دبي", "en": "Easy, green and great value"}, "k242": {"ar": "تبليسي وجبال القوقاز وكازبيغي — طبيعة خضرا وأسعار حنينة ورحلة قصيرة من دبي.", "en": "Tbilisi, the Caucasus mountains and Kazbegi — green nature and kind prices."}, "k243": {"ar": "AZERBAIJAN · بحر قزوين", "en": "AZERBAIJAN · Caspian Sea"}, "k244": {"ar": "باكو في ويك إند طويل", "en": "Baku in a long weekend"}, "k245": {"ar": "باكو مزيج غريب وجميل بين الشرق وأوروبا، وجبال قابالا وشاكي على بعد ساعات.", "en": "Baku blends East and Europe beautifully, with Gabala and Sheki mountains a few hours away."}, "k246": {"ar": "MALDIVES · محيط هندي", "en": "MALDIVES · Indian Ocean"}, "k247": {"ar": "شهر عسل وإجازة العمر", "en": "Honeymoon of a lifetime"}, "k248": {"ar": "مياه فيروزية وفيلات فوق الميه. غالية لو غلطت في الاختيارات، وذكية لو خططت صح.", "en": "Turquoise water and overwater villas. Pricey if you choose wrong, smart if you plan right."}, "k249": {"ar": "BALI · إندونيسيا", "en": "BALI · Indonesia"}, "k250": {"ar": "طبيعة وثقافة بميزانية ذكية", "en": "Nature & culture on a smart budget"}, "k251": {"ar": "معابد وحقول أرز وشلالات وشواطئ — وجهة غنية بالتجربة وقيمة ممتازة مقابل الفلوس.", "en": "Temples, rice fields, waterfalls and beaches — rich experiences, excellent value."}, "k252": {"ar": "EGYPT · النيل والبحر الأحمر", "en": "EGYPT · Nile & Red Sea"}, "k253": {"ar": "من القاهرة وإسكندرية لأسوان والبحر الأحمر: تاريخ عظيم وشواطئ عالمية وإجازات تستاهل تتعمل صح.", "en": "From Cairo and Alexandria to Aswan and the Red Sea: great history and world-class beaches."}, "k254": {"ar": "DUBAI · الإمارات", "en": "DUBAI · UAE"}, "k255": {"ar": "إجازة من غير ما تسافر", "en": "A holiday without flying"}, "k256": {"ar": "ستايكيشن وفنادق وأنشطة للعيلة والضيوف — اكتشف مدينتك بعين سائح.", "en": "Staycations, hotels and activities for family and guests — see the city through a visitor's eyes."}, "k257": {"ar": "شوف كل الوجهات (40+) ←", "en": "See all destinations (40+) →"}, "k258": {"ar": "٣ خطوات بس", "en": "Just 3 steps"}, "k259": {"ar": "بتشتغل؟", "en": "works"}, "k260": {"ar": "ببساطة وشفافية كاملة.", "en": "Simply, and with full transparency."}, "k261": {"ar": "اقرأ الدليل", "en": "Read the guide"}, "k262": {"ar": "كل وجهة ليها دليل عملي: التأشيرة، الموسم، مناطق السكن، والأنشطة اللي تستاهل.", "en": "Every destination has a practical guide: visa, season, where to stay, and what's worth doing."}, "k263": {"ar": "قارن واحجز", "en": "Compare & book"}, "k264": {"ar": "روابط الحجز بتوديك لمواقع شركاء معروفين زي منصات الفنادق والأنشطة، وهناك بتكمل حجزك بأمان وبشروطهم.", "en": "Booking links take you to well-known partner sites for hotels and activities, where you complete your booking safely under their terms."}, "k265": {"ar": "سافر وانت مطمن", "en": "Travel with peace of mind"}, "k266": {"ar": "لو حجزت من روابطنا ممكن ناخد عمولة صغيرة من الشريك — من غير أي زيادة عليك. كده بنقدر نطوّر المحتوى.", "en": "If you book through our links we may earn a small partner commission — at no extra cost to you. That's how we keep improving."}, "k267": {"ar": "ليه تحجز من هنا؟", "en": "Why book through us?"}, "k268": {"ar": "سَفرة؟", "en": "SAFRA?"}, "k269": {"ar": "لأن تخطيط رحلة دولية مليان أسئلة عن التأشيرات والمواسم والميزانيات — وإحنا بنجاوب عليها ببساطة وصدق.", "en": "Because planning an international trip raises endless questions about visas, seasons and budgets — and we answer them simply and honestly."}, "k270": {"ar": "كلام عملي مش إعلاني", "en": "Practical, not promotional"}, "k271": {"ar": "بنقولك إمتى الوجهة غالية، وإمتى التأشيرة محتاجة تجهيز بدري، وفين ممكن توفر بجد.", "en": "We tell you when a destination is expensive, when a visa needs early prep, and where you can genuinely save."}, "k272": {"ar": "بالعربية والإنجليزية", "en": "In Arabic & English"}, "k273": {"ar": "محتوى مكتوب للمسافرين حول العالم، بأمثلة عملية وميزانيات استرشادية واضحة.", "en": "Written for travellers worldwide, with practical examples and clear indicative budgets."}, "k274": {"ar": "شفافية في الربح", "en": "Transparent earnings"}, "k275": {"ar": "نموذجنا تسويقي بالعمولة ومعلن بوضوح. مفيش أسعار مخفية ولا حجوزات وهمية.", "en": "Our affiliate model is declared openly. No hidden prices, no fake bookings."}, "k276": {"ar": "⏰ توقيت الحجز بيفرق", "en": "⏰ Timing matters"}, "k277": {"ar": "واللي بيحجز بدري بيكسب", "en": "early bookers win"}, "k278": {"ar": "أعياد وإجازات مدارس ومواسم ذروة: كل ما قربت من الموسم، الأسعار والتوفر بيضيقوا. شوف تقويم المواسم واختار توقيتك بذكاء، أو فعّل تنبيهات الأسعار بالإيميل.", "en": "Holidays, school breaks and peak seasons: the closer to the season, the tighter prices and availability get. Check the season calendar and time it smartly, or get price alerts by email."}, "k279": {"ar": "📅 شوف تقويم العروض والمواسم", "en": "📅 See the deals & seasons calendar"}, "k280": {"ar": "باقات جاهزة بميزانيات استرشادية", "en": "Ready packages with indicative budgets"}, "k281": {"ar": "قبل ما تحجز", "en": "Before you book"}, "k282": {"ar": "بتتكرر", "en": "questions"}, "k283": {"ar": "صفحة الأسئلة الشائعة", "en": "FAQ page"}, "k284": {"ar": "تقويم العروض والمواسم", "en": "the deals & seasons calendar"}, "k285": {"ar": "هل سَفرة وكالة سفر؟", "en": "Is SAFRA a travel agency?"}, "k286": {"ar": "لأ. سَفرة موقع محتوى وروابط تسويقية: بنرشدك وبنوصلك بمنصات حجز معروفة، والحجز والدفع بيتموا عندهم مباشرة وبشروطهم.", "en": "No. SAFRA is a content and affiliate-links site: we guide you and connect you to well-known booking platforms, and booking and payment happen directly with them under their terms."}, "k287": {"ar": "هل الأسعار اللي في الأدلة نهائية؟", "en": "Are the prices in the guides final?"}, "k288": {"ar": "لأ، أي أرقام عندنا استرشادية للتخطيط وبتتغير حسب الموسم وتاريخ الحجز. السعر النهائي دايمًا هو اللي بيظهر على موقع الشريك وقت الحجز.", "en": "No — every figure here is indicative for planning and changes with season and booking date. The final price is always the one on the partner's site when you book."}, "k289": {"ar": "هل التأشيرات سهلة لجنسيتي؟", "en": "Are visas easy for my nationality?"}, "k290": {"ar": "بتختلف من وجهة للتانية وبتتحدث باستمرار. في كل دليل بنوضح الصورة العامة وبننصحك تراجع المتطلبات الرسمية الحالية قبل الحجز.", "en": "It varies by destination and nationality and changes often. Each guide explains the general picture, and we always advise checking the current official requirements for your passport before booking."}, "k291": {"ar": "ازاي بتكسبوا؟", "en": "How do you earn?"}, "k292": {"ar": "عندك رحلة في دماغك ومحتار؟ ✈️", "en": "Got a trip in mind and feeling torn? ✈️"}, "k293": {"ar": "ابعت لنا وجهتك ومواعيدك التقريبية وعدد المسافرين، وهنرد عليك بأفكار عملية وروابط حجز مفيدة — بالعربية أو الإنجليزية، ومن غير أي التزام.", "en": "Send us your destination, rough dates and traveller count, and we'll reply with practical ideas and useful booking links — in Arabic or English, with no obligation."}, "k294": {"ar": "✉️ راسلنا دلوقتي", "en": "✉️ Email us now"}, "k295": {"ar": "صفحة التواصل", "en": "Contact page"}, "k296": {"ar": "باقات جاهزة… اختر واطلب، وإحنا نجهزلك التفاصيل 🎒", "en": "Ready-made packages… pick one and we'll help with the details 🎒"}, "k297": {"ar": "دي نماذج رحلات بنرشحها كتير، بميزانيات استرشادية عشان تخطط. سَفرة مش وكالة حجز: بنساعدك ترتب الفكرة، والحجز نفسه بيتم عند شركاء معروفين وبشروطهم.", "en": "Trip ideas we recommend often, with indicative budgets for planning. SAFRA is not a booking agency: we help shape the idea, and booking itself happens with well-known partners under their terms."}, "k298": {"ar": "مهم:", "en": "Important:"}, "k299": {"ar": "استرشادية", "en": "indicative"}, "k300": {"ar": "5–7 ليالٍ · للعرسان", "en": "5–7 nights · honeymooners"}, "k301": {"ar": "شهر عسل في المالديف", "en": "Maldives honeymoon"}, "k302": {"ar": "فيلا فوق الميه أو منتجع جزيرة، إفطار وعشاء، نقل بالقارب أو الطائرة المائية، وسنوركلينج.", "en": "Overwater villa or island resort, breakfast and dinner, boat or seaplane transfer, and snorkelling."}, "k303": {"ar": "12,000 – 25,000 درهم", "en": "AED 12,000 – 25,000"}, "k304": {"ar": "لشخصين تقريبًا، أرقام استرشادية للتخطيط فقط — مش سعر نهائي ولا عرض حجز.", "en": "for two people approx. Indicative planning figures only — not a final price or booking offer."}, "k305": {"ar": "عادةً بتشمل:", "en": "Usually includes:"}, "k306": {"ar": "طيران من دبي لماليه", "en": "Flights to Malé"}, "k307": {"ar": "إقامة منتجع مع نصف إقامة", "en": "Resort stay with half board"}, "k308": {"ar": "النقل الداخلي للجزيرة", "en": "Island transfer"}, "k309": {"ar": "تجربة سنوركلينج أو عشاء خاص", "en": "Snorkelling trip or private dinner"}, "k310": {"ar": "✉️ اطلب الباقة", "en": "✉️ Request this package"}, "k311": {"ar": "اقرأ دليل المالديف", "en": "Read the Maldives guide"}, "k312": {"ar": "5–6 أيام · عائلات", "en": "5–6 days · families"}, "k313": {"ar": "جورجيا للعيلة", "en": "Georgia for the family"}, "k314": {"ar": "تبليسي وكازبيغي ووادي مارتفيلي بوتيرة هادية تناسب الأطفال وكبار السن.", "en": "Tbilisi, Kazbegi and Martvili Canyon at an easy pace for kids and grandparents."}, "k315": {"ar": "6,000 – 10,000 درهم", "en": "AED 6,000 – 10,000"}, "k316": {"ar": "طيران اقتصادي من دبي", "en": "Economy flights"}, "k317": {"ar": "فندق عائلي في تبليسي", "en": "Family hotel in Tbilisi"}, "k318": {"ar": "رحلات يومية منظمة", "en": "Organised day trips"}, "k319": {"ar": "تأمين سفر أساسي", "en": "Basic travel insurance"}, "k320": {"ar": "اقرأ دليل جورجيا", "en": "Read the Georgia guide"}, "k321": {"ar": "4 أيام · ويك إند طويل", "en": "4 days · long weekend"}, "k322": {"ar": "أذربيجان بميزانية ذكية", "en": "Azerbaijan on a smart budget"}, "k323": {"ar": "باكو وقابالا: مدينة أنيقة وطبيعة جبلية من غير ما تكسر الميزانية.", "en": "Baku and Gabala: an elegant city plus mountain nature without breaking the budget."}, "k324": {"ar": "3,500 – 6,000 درهم", "en": "AED 3,500 – 6,000"}, "k325": {"ar": "طيران من دبي أو الشارقة", "en": "Flights"}, "k326": {"ar": "فندق متوسط في باكو", "en": "Mid-range hotel in Baku"}, "k327": {"ar": "جولة مدينة + يوم جبلي", "en": "City tour + mountain day"}, "k328": {"ar": "شريحة اتصال محلية", "en": "Local SIM card"}, "k329": {"ar": "اقرأ دليل أذربيجان", "en": "Read the Azerbaijan guide"}, "k330": {"ar": "7–9 أيام · أزواج وصحاب", "en": "7–9 days · couples & friends"}, "k331": {"ar": "بالي: طبيعة وثقافة", "en": "Bali: nature & culture"}, "k332": {"ar": "أوبود للطبيعة والثقافة، وأولواتو أو نوسا دوا للبحر، مع يوم شلالات.", "en": "Ubud for nature and culture, Uluwatu or Nusa Dua for the sea, plus a waterfall day."}, "k333": {"ar": "7,000 – 12,000 درهم", "en": "AED 7,000 – 12,000"}, "k334": {"ar": "طيران مع ترانزيت", "en": "Flights (usually one stop)"}, "k335": {"ar": "إقامة مقسومة بين منطقتين", "en": "Stay split between two areas"}, "k336": {"ar": "سائق خاص لأيام الجولات", "en": "Private driver for tour days"}, "k337": {"ar": "أنشطة وتذاكر معابد", "en": "Activities & temple tickets"}, "k338": {"ar": "اقرأ دليل بالي", "en": "Read the Bali guide"}, "k339": {"ar": "أسبوع · زيارة + إجازة", "en": "One week · history + beach"}, "k340": {"ar": "مصر: تاريخ وبحر أحمر", "en": "Egypt: history & Red Sea"}, "k341": {"ar": "القاهرة وإسكندرية والأهرامات، وكم يوم بحر أحمر أو رحلة نيلية قصيرة.", "en": "Cairo, Alexandria and the Pyramids, plus a few Red Sea days or a short Nile cruise."}, "k342": {"ar": "4,000 – 8,000 درهم", "en": "AED 4,000 – 8,000"}, "k343": {"ar": "طيران للقاهرة/إسكندرية", "en": "Flights to Cairo/Alexandria"}, "k344": {"ar": "إقامة مرنة قابلة للإلغاء", "en": "Flexible, cancellable stay"}, "k345": {"ar": "تنقلات داخلية", "en": "Internal transfers"}, "k346": {"ar": "يومين منتجع بحر أحمر", "en": "Two days at a Red Sea resort"}, "k347": {"ar": "اقرأ دليل مصر", "en": "Read the Egypt guide"}, "k348": {"ar": "ليلتين–3 · من غير سفر", "en": "2–3 nights · no flying"}, "k349": {"ar": "ستايكيشن دبي", "en": "Dubai staycation"}, "k350": {"ar": "فندق على البحر أو وسط المدينة، أنشطة للعيلة أو الضيوف، وعشاء يستاهل.", "en": "Beach or city hotel, activities for family or guests, and a dinner worth dressing up for."}, "k351": {"ar": "1,500 – 4,000 درهم", "en": "AED 1,500 – 4,000"}, "k352": {"ar": "إقامة فندقية بإفطار", "en": "Hotel stay with breakfast"}, "k353": {"ar": "تذاكر أنشطة مختارة", "en": "Selected activity tickets"}, "k354": {"ar": "تجربة عشاء أو رحلة بحرية", "en": "Dinner experience or boat trip"}, "k355": {"ar": "دخول مبكر/خروج متأخر لو متاح", "en": "Early check-in/late checkout if available"}, "k356": {"ar": "اقرأ دليل دبي", "en": "Read the Dubai guide"}, "k357": {"ar": "عايز رحلة على مقاسك؟", "en": "Want a trip tailored to you?"}, "k358": {"ar": "ابعت وجهتك ومواعيدك وميزانيتك، وهنرد بأفكار عملية وروابط مقارنة.", "en": "Send your destination, dates and budget, and we'll reply with practical ideas and comparison links."}, "k359": {"ar": "املأ نموذج الاستفسار", "en": "Fill the enquiry form"}, "k360": {"ar": "الوجهة", "en": "Destination"}};
var SAFRA_TITLES = {"azerbaijan.html": {"ar": "السفر إلى أذربيجان وباكو من دبي | دليل سَفرة", "en": "Travel to Azerbaijan | SAFRA guide"}, "bali.html": {"ar": "السفر إلى بالي | دليل سَفرة SAFRA", "en": "Travel to Bali | SAFRA guide"}, "dubai.html": {"ar": "أفكار إجازة وستايكيشن في دبي | سَفرة", "en": "Travel to Dubai | SAFRA guide"}, "egypt.html": {"ar": "السفر إلى مصر من الإمارات: أفكار رحلات | سَفرة", "en": "Travel to Egypt | SAFRA guide"}, "georgia.html": {"ar": "السفر إلى جورجيا | دليل سَفرة SAFRA", "en": "Travel to Georgia | SAFRA guide"}, "greece.html": {"ar": "السفر إلى اليونان | دليل سَفرة SAFRA", "en": "Travel to Greece | SAFRA guide"}, "italy.html": {"ar": "السفر إلى إيطاليا | دليل سَفرة SAFRA", "en": "Travel to Italy | SAFRA guide"}, "malaysia.html": {"ar": "السفر إلى ماليزيا | دليل سَفرة SAFRA", "en": "Travel to Malaysia | SAFRA guide"}, "maldives.html": {"ar": "السفر إلى المالديف من دبي: دليل عملي | سَفرة", "en": "Travel to the Maldives | SAFRA guide"}, "morocco.html": {"ar": "السفر إلى المغرب | دليل سَفرة SAFRA", "en": "Travel to Morocco | SAFRA guide"}, "oman.html": {"ar": "السفر إلى عُمان | دليل سَفرة SAFRA", "en": "Travel to Oman | SAFRA guide"}, "qatar.html": {"ar": "السفر إلى قطر | دليل سَفرة SAFRA", "en": "Travel to Qatar | SAFRA guide"}, "saudi.html": {"ar": "السفر إلى السعودية | دليل سَفرة SAFRA", "en": "Travel to Saudi Arabia | SAFRA guide"}, "singapore.html": {"ar": "السفر إلى سنغافورة | دليل سَفرة SAFRA", "en": "Travel to Singapore | SAFRA guide"}, "spain.html": {"ar": "السفر إلى إسبانيا | دليل سَفرة SAFRA", "en": "Travel to Spain | SAFRA guide"}, "thailand.html": {"ar": "السفر إلى تايلاند | دليل سَفرة SAFRA", "en": "Travel to Thailand | SAFRA guide"}, "turkey.html": {"ar": "السفر إلى تركيا | دليل سَفرة SAFRA", "en": "Travel to Turkey | SAFRA guide"}, "uk.html": {"ar": "السفر إلى بريطانيا | دليل سَفرة SAFRA", "en": "Travel to the United Kingdom | SAFRA guide"}};
(function () {
  var saved = null;
  try { saved = localStorage.getItem('safra-lang'); } catch (e) {}
  var lang = (saved === 'en' || saved === 'ar') ? saved : 'ar';
  var __page = location.pathname.split('/').pop() || 'index.html';
  var __counterparts = ['index.html','destinations.html','packages.html','deals.html','faq.html','about.html','contact.html','visa-guide.html','georgia.html','azerbaijan.html','maldives.html','bali.html','thailand.html','turkey.html','egypt.html','dubai.html'];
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
    a.textContent = l === 'en' ? '🔍 Search now' : '🔍 ابحث الآن';
  });
  document.querySelectorAll('[data-i18n-cta="mail"]').forEach(function (a) {
    a.textContent = l === 'en' ? '✉️ Email us' : '✉️ راسلنا';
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
