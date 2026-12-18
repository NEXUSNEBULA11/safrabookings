# SAFRA — safrabookings.com

Static Arabic RTL travel site (no build step), built for GitHub Pages.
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
- visa-guide.html — visa overview for Egyptians with UAE residence +
  document checklist + official-source links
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
4. No phone number is published; contact is a.khames@icloud.com only.
   Forms are mailto-based and store nothing.

## Currency converter
Indicative rates live in assets/main.js as RATES_TO_AED (marked
editable, Dec 2026 approximate). Update constants as rates move.

## v4 redesign (2026-12-19)
Premium conversion redesign: animated hero scene (CSS/SVG sun, mountains, floating destination chips), trust strip with counters (43 destinations etc. — real claims only), glass search card with quick-pick destination chips, region-coloured destination directory cards, package itinerary timelines with "اطلب الباقة" mailto CTAs, seasonal band, FAQ accordion styling, sticky mobile bottom CTA (ابحث الآن / راسلنا بالإيميل), scroll-reveal animations (IntersectionObserver, respects prefers-reduced-motion), dark gradient footer. No external images; Tajawal only. All affiliate placeholders preserved (href="#" + data-affiliate + rel="sponsored noopener"); email-only contact, no WhatsApp/phone; indicative prices still labelled استرشادية; no fake reviews/ratings.
