# SAFRA — safrabookings.com

Static bilingual (Arabic RTL + English LTR) international travel site
(no build step), built for GitHub Pages. Brand: Team SAFRA — no
personal identity on the site.
v2: fuller site — packages, deals, visa guide, blog, FAQ, search,
enquiry/newsletter mailto forms, currency converter.
v3: near-complete destination coverage — destinations.html directory
(43 destinations in 5 regions, JS search/filter, indicative visa-ease
tags) + 12 new guides (thailand, malaysia, singapore, turkey, saudi,
qatar, oman, morocco, spain, italy, greece, uk). Schengen/UK guides
state a visa is required and approval is not guaranteed; no invented
fees. "Cheapest prices" honesty section + Travelpayouts widget
placeholder (data-affiliate="travelpayouts-widget") on destinations.html
and deals.html — embed the real widget there once approved; do not
invent live prices. Nav/footer now include destinations.html on all pages.

## Pages
- index.html — home: search tabs (provider public search, no affiliate
  params yet), currency converter, destinations, newsletter
- packages.html — 6 package ideas, indicative AED budgets (labelled
  استرشادية), mailto enquiry CTAs
- deals.html — seasonal calendar, deal-hunting rules, price-alert mailto form
- visa-guide.html — visa basics by destination (rules depend on
  nationality) + document checklist + official-source links
- blog.html + blog-georgia-visa.html, blog-maldives-budget.html,
  blog-eid-trips-from-dubai.html
- faq.html — FAQ with FAQPage JSON-LD
- destinations.html — directory of 43 destinations by region + filter
- georgia/azerbaijan/maldives/bali/egypt/dubai/thailand/malaysia/
  singapore/turkey/saudi/qatar/oman/morocco/spain/italy/greece/uk.html
  — destination guides (18 total)
- about/contact (enquiry form)/privacy/terms/affiliate-disclosure/404
- favicon.svg, og-image.svg, robots.txt, sitemap.xml, CNAME

## Deploy (GitHub Pages)
1. Push this folder's contents to a GitHub repo (root = this folder).
2. Repo Settings → Pages → deploy from branch (main, / root).
3. Custom domain: safrabookings.com (the CNAME file is included).
4. DNS at Porkbun: A records for @ → 185.199.108.153, 185.199.109.153,
   185.199.110.153, 185.199.111.153; CNAME www → nexusnebula11.github.io.
   Remove any URL-forwarding records first.
5. Enable "Enforce HTTPS" once the certificate is issued.

## Affiliate links (swap-in procedure)
Outbound booking buttons are placeholders: href="#" with
data-affiliate="<program>" (klook, agoda, booking, viator, getyourguide)
and rel="sponsored noopener". To activate a program:
1. Generate the tracked link/widget in Travelpayouts for project
   Safrabookings (partner 743296).
2. Find/replace that program's placeholders: set href to the tracked
   URL and add target="_blank". Keep data-affiliate + rel as-is.
3. The index search tabs currently open provider public search with NO
   affiliate parameters; replace with Travelpayouts search widgets/links
   once programs approve.
4. No phone number is published; contact is hello@safrabookings.com only.
   Forms are mailto-based and store nothing.

## Currency converter
Indicative rates live in assets/main.js as RATES_TO_AED (marked
editable, Dec 2026 approximate). Update constants as rates move.

## v4 redesign (2026-12-19)
Premium conversion redesign: animated hero scene (CSS/SVG sun, mountains, floating destination chips), trust strip with counters (43 destinations etc. — real claims only), glass search card with quick-pick destination chips, region-coloured destination directory cards, package itinerary timelines with "اطلب الباقة" mailto CTAs, seasonal band, FAQ accordion styling, sticky mobile bottom CTA (ابحث الآن / راسلنا بالإيميل), scroll-reveal animations (IntersectionObserver, respects prefers-reduced-motion), dark gradient footer. No external images; Tajawal only. All affiliate placeholders preserved (href="#" + data-affiliate + rel="sponsored noopener"); email-only contact, no WhatsApp/phone; indicative prices still labelled استرشادية; no fake reviews/ratings.

## v5 — international, bilingual, iOS design, SEO
- De-nationalized: audience is travellers worldwide; visa copy is
  nationality-neutral ("always check rules for your nationality").
  Identity scrubbed: "Team SAFRA / فريق سَفرة", a small Dubai-based
  travel-operations team. No personal name/origin/story anywhere.
  NOTE: mailto hrefs + JSON-LD still contain the personal iCloud
  address in source — set up hello@safrabookings.com forwarding and
  swap it in (search/replace the address) to fully hide it.
- Language: AR|EN toggle in nav. Pages with a static English
  counterpart link to it; other pages swap via JS i18n dictionary
  (data-i18n in assets/main.js, persisted in localStorage, flips
  lang/dir). Guide pages carry an English summary block in EN mode.
- Static English pages under en/ (16): index, destinations,
  packages, deals, faq, about, contact, visa-guide + guides for
  georgia, azerbaijan, maldives, bali, thailand, turkey, egypt,
  dubai — full English content, lang=en dir=ltr.
- SEO: unique title/meta description per page+language, canonical,
  hreflang ar/en/x-default pairs, Open Graph + Twitter cards,
  robots index,follow, JSON-LD (WebSite/Organization, FAQPage,
  TouristDestination on EN guides). sitemap.xml lists all AR+EN
  URLs with hreflang alternates; robots.txt references it.
- Klook affiliate links (Travelpayouts project Safrabookings) wired
  into all 54 data-affiliate="klook" anchors: destination-specific
  deep links for Georgia/Tbilisi, Azerbaijan/Baku, Maldives, Bali,
  Thailand/Bangkok, Turkey/Istanbul, Egypt/Cairo; generic Klook
  link elsewhere. Agoda/Booking/Viator/GetYourGuide remain href="#"
  placeholders (still under Travelpayouts review — do not invent).
- Travelpayouts widgets: Aviasales + Kiwi flight widgets are
  available in Travelpayouts Tools → Widgets (needs an 800px+
  screen to copy the embed code) — embed into the
  data-affiliate="travelpayouts-widget" slots on destinations.html
  and deals.html. Hotel widgets are unavailable until
  Agoda/Booking.com programs unlock.
- Currency converter: AED/USD/EGP/EUR/GBP indicative rates
  (RATES_TO_AED in assets/main.js, editable).
- iOS design language: frosted-glass floating nav pill, segmented
  search tabs + language toggle, grouped inset cards, 20-32px radii,
  hairline borders, SF-like Latin stack (Tajawal for Arabic),
  springy press states, mobile bottom tab bar (Home/Destinations/
  Packages/Deals/Contact) with SVG icons + safe-area insets,
  prefers-reduced-motion respected, RTL+LTR polished.

## v6 — first-principles redesign + photography + smart layer
- Black/white, one signal color (SAFRA raspberry), spec-sheet destinations, full-viewport photo hero.
- Every homepage section has one job: hero=promise+search, proof=numbers, search=product,
  destinations=compare specs, how-it-works=model, packages=shortcut, visa=failure prevention,
  FAQ=objections, contact=human channel. Deleted: hero scene/chips, emoji, currency converter
  (partner checkout's job), newsletter block, urgency band, why-us fluff.
- Full EN parity: 35 AR pages = 35 EN pages (incl. tailor), hreflang pairs, sitemap 68 URLs.
- First-visit language detection (homepage only, stored choice wins), AR|EN switch in header.
- Ready-made packages catalogue: 8 packages, indicative per-person AED ranges (public market).
- Seasonality: 43 destinations with peak/shoulder months, month/season filter, best-right-now,
  deals 43x12 matrix, homepage where-this-month, guide month chips. Climate guidance only.
- Tailor-my-trip wizard (tailor.html / en/tailor.html): A-to-Z plan + mailto to Team SAFRA.
- Smart layer: autocomplete, combinable filters, favourites, compare up to 3, recently viewed,
  3-question quiz, remembered language/currency. localStorage only.

### Photo credits (local copies in assets/img/, no hotlinking)
- hero.jpg — couple running laughing through turquoise shallows (Pexels, free license). Source: https://www.pexels.com/photo/man-and-woman-running-on-seashore-2549078/
- georgia.jpg — Tbilisi, photo by Kent Tupas via Unsplash. Source: https://lifney.com/top-10-hidden-gems-to-visit-in-europe/
- azerbaijan.jpg — Flame Towers, photo by Lloyd Alozie via Unsplash. Source: https://fact-magazine.com/easy-eid-getaways/
- maldives.jpg — overwater villa couple at sunset. Source: https://dmcquote.com/packages/eid-holiday-packages
- bali.jpg — temple gate couple, Pexels (Oleg Prachuk). Source: https://globaltravelark.com/bali-bliss-5d-4n-tropical-escape-from-%e2%82%b952000/
- egypt.jpg — Giza pyramids sunset, via Unsplash. Source: https://Travel.earth/top-12-most-mesmerising-sunsets-you-must-not-miss/amp/
- dubai.jpg — Dubai skyline, photo by Riyas Mohammed via Unsplash. Source: https://www.akbartravels.com/in/blogs/best-time-to-book-kochi-to-dubai-flights/
- airport.jpg — airport window traveller, photo by Yousef Alfuhigi via Unsplash. Source: https://www.zr.ru/content/news/944929-podorozhalo-ne-vse-v-kakie-str/
- planning.jpg — couple planning trip, via Unsplash. Source: https://www.trafalgar.com/real-word/ai-in-travel/
- reunion.jpg — family airport reunion. Source: https://velaairways.com

## Booking pages + flight price data (2026-12-19)
- `airlines.html` / `en/airlines.html` — Flights: carrier cards (flydubai FZ, Air Arabia G9, Emirates EK, Etihad EY), Aviasales live search (affiliate marker still to add), cached one-way fares from `assets/data/prices.json` with airline chips, direct-only toggle, sort. EK shows a no-cached-fare state until data sees a valid fare.
- `hotels.html` / `en/hotels.html` — destination hotel cards, indicative nightly ranges, budget/type filters, Booking.com public search; Agoda buttons remain `data-affiliate="agoda"` placeholders until approval.
- `activities.html` / `en/activities.html` — Klook-wired destination cards (existing tpo.lu links), category filters, Klook search; Viator/GetYourGuide placeholders preserved.
- `scripts/update_prices.py` + `.github/workflows/update-prices.yml` — daily (03:17 UTC) + manual refresh of `assets/data/prices.json` via Travelpayouts Data API. Requires repo secret `TRAVELPAYOUTS_TOKEN`. Uses limit=100, groups cheapest per airline/actual airports, drops fares under AED 200 (stale-cache guard). Cached "from" prices only; final price at partner.
