// SAFRA MCP server — Team SAFRA. Search-only, no payments, no accounts.
// Streamable HTTP (stateless JSON responses), works on Cloudflare Workers + Vercel.
// Data: live safrabookings.com JSON (276 destinations, cached fares updated daily).
const SITE = "https://safrabookings.com";
const MARKER = "743296.Zze62fdd80fa6043d88efd8c6-743296"; // Aviasales affiliate marker (already public on site)
const DISCLAIMER = "Indicative/cached prices only — final price, availability and booking on the partner site. Links are affiliate links: partner pays SAFRA a commission, traveller price unchanged. SAFRA never takes payments or account details via this connector.";

const HOTELS = { // Klook hotels deep links already live on safrabookings.com/hotels.html
  tbilisi:{en:"Tbilisi, Georgia",ar:"تبليسي",aliases:["georgia","جورجيا"],from_aed:180,url:"https://klook.tpo.lu/ysOoZSQ3"},
  baku:{en:"Baku, Azerbaijan",ar:"باكو",aliases:["azerbaijan","أذربيجان","اذربيجان"],from_aed:160,url:"https://klook.tpo.lu/IlqVPwD8"},
  maldives:{en:"Maldives",ar:"المالديف",aliases:["male","malé","ماليه","مالديف"],from_aed:900,url:"https://klook.tpo.lu/RqWRhn4h"},
  bali:{en:"Bali, Indonesia",ar:"بالي",aliases:["indonesia","إندونيسيا","اندونيسيا","denpasar","دينباسار"],from_aed:140,url:"https://klook.tpo.lu/iQu3asKh"},
  cairo:{en:"Cairo, Egypt",ar:"القاهرة",aliases:["egypt","مصر","القاهره"],from_aed:150,url:"https://klook.tpo.lu/dyOgVaXl"},
  dubai:{en:"Dubai, UAE",ar:"دبي",aliases:["uae","الإمارات","الامارات","emirates"],from_aed:250,url:"https://klook.tpo.lu/9GLfJBZZ"},
};
const ACTIVITIES = { // Klook activities deep links live on activities.html (EN+AR+country aliases)
  tbilisi:{url:"https://klook.tpo.lu/uGjTlmxH",aliases:["تبليسي","georgia","جورجيا"]},
  baku:{url:"https://klook.tpo.lu/XbcVmLcx",aliases:["باكو","azerbaijan","أذربيجان","اذربيجان"]},
  maldives:{url:"https://klook.tpo.lu/eqnKshg5",aliases:["المالديف","مالديف","male","malé","ماليه"]},
  bali:{url:"https://klook.tpo.lu/ihBORcZO",aliases:["بالي","indonesia","إندونيسيا","اندونيسيا","denpasar","دينباسار"]},
  bangkok:{url:"https://klook.tpo.lu/P7mnzdT8",aliases:["بانكوك","thailand","تايلاند"]},
  istanbul:{url:"https://klook.tpo.lu/SbBqlWdd",aliases:["إسطنبول","اسطنبول","turkey","تركيا","türkiye"]},
  cairo:{url:"https://klook.tpo.lu/iKaDGx3s",aliases:["القاهرة","القاهره","egypt","مصر"]},
  generic:{url:"https://klook.tpo.lu/uxYAWJmm",aliases:[]},
};
const PACKAGES = [
  {slug:"georgia",en:"Georgia Winter",ar:"جورجيا شتاءً",aliases:["georgia","جورجيا","tbilisi","تبليسي","batumi","باتومي","kazbegi","كازبيغي"],from_aed:2800},
  {slug:"azerbaijan",en:"Azerbaijan",ar:"أذربيجان",aliases:["azerbaijan","اذربيجان","baku","باكو"],from_aed:2200},
  {slug:"maldives",en:"Maldives Honeymoon",ar:"شهر عسل المالديف",aliases:["maldives","المالديف","male","malé","ماليه"],from_aed:6000},
  {slug:"bali",en:"Bali Discovery",ar:"اكتشاف بالي",aliases:["bali","بالي","indonesia","إندونيسيا","denpasar"],from_aed:3500},
  {slug:"thailand",en:"Thailand",ar:"تايلاند",aliases:["thailand","bangkok","بانكوك"],from_aed:3000},
  {slug:"turkey",en:"Istanbul",ar:"إسطنبول",aliases:["turkey","تركيا","istanbul","اسطنبول"],from_aed:2500},
  {slug:"egypt",en:"Egypt Classics",ar:"كلاسيكيات مصر",aliases:["egypt","مصر","cairo","القاهرة","القاهره"],from_aed:2000},
  {slug:"dubai",en:"Dubai Staycation",ar:"ستايكيشن دبي",aliases:["dubai","دبي","uae","الإمارات"],from_aed:900},
];
// Fix #1: only these slugs have live guide pages (AR+EN). Cities map to their
// country guide; anything else links the live destinations page, never a 404.
const GUIDE_SLUGS = new Set(["dubai","saudi","qatar","oman","turkey","egypt","georgia",
  "azerbaijan","thailand","malaysia","singapore","bali","spain","italy","greece","uk","morocco","maldives"]);
const COUNTRY_GUIDE = {"Saudi Arabia":"saudi","Qatar":"qatar","Oman":"oman","Turkey":"turkey",
  "Egypt":"egypt","Georgia":"georgia","Azerbaijan":"azerbaijan","Thailand":"thailand",
  "Malaysia":"malaysia","Singapore":"singapore","Indonesia":"bali","Spain":"spain","Italy":"italy",
  "Greece":"greece","United Kingdom":"uk","Morocco":"morocco","Maldives":"maldives",
  "United Arab Emirates":"dubai"};
// Fix #2: name (EN/AR/slug) -> airport/city code for core destinations that
// carry no code in destinations.json, plus common country/capital aliases.
const PLACE_CODES = {
  "dubai":"DXB","دبي":"DXB","abu dhabi":"AUH","abu-dhabi":"AUH","أبوظبي":"AUH","ابوظبي":"AUH",
  "uae":"DXB","الإمارات":"DXB","الامارات":"DXB","sharjah":"SHJ","الشارقة":"SHJ",
  "saudi":"RUH","saudi arabia":"RUH","السعودية":"RUH","qatar":"DOH","قطر":"DOH",
  "oman":"MCT","عُمان":"MCT","عمان":"MCT","kuwait":"KWI","الكويت":"KWI","bahrain":"BAH","البحرين":"BAH",
  "jordan":"AMM","الأردن":"AMM","الاردن":"AMM","lebanon":"BEY","لبنان":"BEY",
  "turkey":"IST","türkiye":"IST","تركيا":"IST","egypt":"CAI","مصر":"CAI",
  "georgia":"TBS","جورجيا":"TBS","azerbaijan":"GYD","أذربيجان":"GYD","اذربيجان":"GYD",
  "thailand":"BKK","تايلاند":"BKK","malaysia":"KUL","ماليزيا":"KUL","singapore":"SIN","سنغافورة":"SIN",
  "bali":"DPS","بالي":"DPS","denpasar":"DPS","indonesia":"DPS","إندونيسيا":"DPS",
  "vietnam":"HAN","فيتنام":"HAN","philippines":"MNL","الفلبين":"MNL","india":"DEL","الهند":"DEL",
  "sri lanka":"CMB","sri-lanka":"CMB","سريلانكا":"CMB","japan":"TYO","اليابان":"TYO",
  "south korea":"SEL","south-korea":"SEL","كوريا الجنوبية":"SEL","korea":"SEL",
  "spain":"MAD","إسبانيا":"MAD","اسبانيا":"MAD","italy":"ROM","إيطاليا":"ROM","ايطاليا":"ROM",
  "greece":"ATH","اليونان":"ATH","uk":"LON","united kingdom":"LON","britain":"LON","england":"LON","بريطانيا":"LON",
  "france":"PAR","فرنسا":"PAR","germany":"BER","ألمانيا":"BER","المانيا":"BER",
  "netherlands":"AMS","هولندا":"AMS","switzerland":"ZRH","سويسرا":"ZRH","austria":"VIE","النمسا":"VIE",
  "portugal":"LIS","البرتغال":"LIS","morocco":"RAK","المغرب":"RAK","kenya":"NBO","كينيا":"NBO",
  "south africa":"JNB","south-africa":"JNB","جنوب أفريقيا":"JNB","tunisia":"TUN","تونس":"TUN",
  "zanzibar":"ZNZ","زنجبار":"ZNZ","mauritius":"MRU","موريشيوس":"MRU","seychelles":"SEZ","سيشل":"SEZ",
  "cyprus":"LCA","قبرص":"LCA","malta":"MLA","مالطا":"MLA","maldives":"MLE","المالديف":"MLE","مالديف":"MLE",
  "istanbul":"IST","إسطنبول":"IST","اسطنبول":"IST","cairo":"CAI","القاهرة":"CAI","القاهره":"CAI",
  "tbilisi":"TBS","تبليسي":"TBS","baku":"GYD","باكو":"GYD","bangkok":"BKK","بانكوك":"BKK",
  "london":"LON","لندن":"LON","male":"MLE","malé":"MLE","ماليه":"MLE",
};
const EXTRAS = [
  ["esim","Yesim","https://yesim.tpo.lu/mfO4oK8d"],["esim","Airalo","https://airalo.tpo.lu/yLdUSA0y"],
  ["esim","Saily","https://saily.tpo.lu/tJEBOavT"],["esim","GigSky","https://gigsky.tpo.lu/SJPu2rg2"],
  ["esim","Drimsim","https://drimsim.tpo.lu/rSIrfCKP"],
  ["transfers","Kiwitaxi","https://kiwitaxi.tpo.lu/kDX3mIdQ"],["transfers","Welcome Pickups","https://tpo.lu/xFH9D3kH"],
  ["transfers","GetTransfer","https://gettransfer.tpo.lu/TwrPmAzR"],["transfers","intui.travel","https://intui.tpo.lu/51bAcGaU"],
  ["cars","Economybookings","https://economybookings.tpo.lu/fOa5zan8"],["cars","Localrent","https://localrent.tpo.lu/XlHlrO0Q"],
  ["cars","GetRentacar","https://getrentacar.tpo.lu/E3KXpnPB"],["cars","QEEQ","https://qeeq.tpo.lu/milAz0Sp"],
  ["cars","Auto Europe","https://autoeurope.tpo.lu/aHKc6pHp"],["cars","BikesBooking","https://bikesbooking.tpo.lu/SNouUygu"],
  ["tours","Tiqets","https://tiqets.tpo.lu/UwRhUesB"],["tours","Go City","https://gocity.tpo.lu/US94UQ9m"],
  ["tours","WeGoTrip","https://wegotrip.tpo.lu/wsugiHtB"],["tours","KKday","https://kkday.tpo.lu/l0Cy02kq"],
  ["flights","Kiwi.com","https://kiwi.tpo.lu/3pUQQVFV"],
  ["compensation","AirHelp","https://airhelp.tpo.lu/OU4SKrWP"],["compensation","Compensair","https://compensair.tpo.lu/of8CQrVa"],
  ["storage","Radical Storage","https://radicalstorage.tpo.lu/vXyEb6Ur"],
].map(([category,name,url])=>({category,name,url}));

let cache = {};
async function data(name){
  if(cache[name] && Date.now()-cache[name].at < 3600e3) return cache[name].v;
  const r = await fetch(`${SITE}/assets/data/${name}.json`);
  if(!r.ok) throw new Error(`SAFRA data ${name} unavailable (${r.status})`);
  const v = await r.json(); cache[name]={at:Date.now(),v}; return v;
}
const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
const match = (q,...fields)=>{
  if(!q) return true;
  const qn=norm(q);
  return fields.flat().some(f=>{
    if(!f) return false;
    const fn=norm(f);
    if(fn.includes(qn)) return true;
    if(fn.length<3) return false;
    // Extras can also match a partner name inside a longer search.
    const esc=fn.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`).test(qn);
  });
};
// Keep partial matching for the extras directory only. A place is an exact
// name, a code, or a city qualified by its own country in either language.
const placeKey=s=>norm(s).normalize("NFC").replace(/[أإآ]/g,"ا").replace(/\s+/g," ");
const samePlace=(q,...fields)=>!!q && fields.flat().some(f=>f && placeKey(f)===q);
const namedCodes=new Map(Object.entries(PLACE_CODES).map(([k,v])=>[placeKey(k),v]));
const airportCodes=new Set([...namedCodes.values(),"SAW","SPX","DMK","DWC"]);
const coreCountries={
  dubai:["UAE","United Arab Emirates","الإمارات"],
  "abu-dhabi":["UAE","United Arab Emirates","الإمارات"],
  bali:["Indonesia","إندونيسيا"]
};

async function placeQuery(value){
  const q=placeKey(value);
  if(!/[ ,،]/.test(q)) return q;
  const d=await data("destinations").catch(()=>null);
  if(!d) return q;
  const pair=q.replace(/\s*[,،]\s*/g," ");
  for(const x of [...(d.cities||[]),...(d.core||[])]){
    const countries=x.country_en?[x.country_en,x.country_ar]:coreCountries[x.slug];
    if(!countries) continue;
    for(const country of countries){
      const suffix=" "+placeKey(country);
      if(pair.endsWith(suffix) && samePlace(pair.slice(0,-suffix.length),x.en,x.ar,x.slug,x.code))
        return placeKey(x.en);
    }
  }
  // Never retry just the country when the supplied city was not recognized.
  return q;
}

const noPlace=lang=>lang==="ar"
  ?"لم نجد وجهة مطابقة. تحقّق من اسم المدينة أو رمز المطار أو خيارات البحث."
  :"No matching destination. Check the city name, airport code or filters.";
const otherPackages=lang=>lang==="ar"
  ?"لم نجد باقة مطابقة. الباقات المعروضة خيارات بديلة."
  :"No matching package. The packages shown are alternatives.";

const langPrefix = lang => lang==="ar" ? "" : "en/";
// Live guide for a destination, or the live destinations page as fallback.
function guideUrl(x,lang){
  const slug = GUIDE_SLUGS.has(x.slug) ? x.slug : COUNTRY_GUIDE[x.country_en];
  return slug ? `${SITE}/${langPrefix(lang)}${slug}.html`
              : `${SITE}/${langPrefix(lang)}destinations.html`;
}

// Omission means no cap. Keep the stricter value if a caller also sends the legacy alias.
function budgetCap(a){
  const caps=[a.budget_aed,a.max_budget_aed].filter(v=>v!==undefined);
  if(caps.some(v=>!Number.isFinite(v)||v<0)){
    const message=a.language==="ar"?"أدخل ميزانية بالدرهم تساوي صفرًا أو أكثر.":"Enter a finite AED budget of zero or more.";
    throw Object.assign(new Error(message),{code:-32602});
  }
  return caps.length?Math.min(...caps):undefined;
}

function noFilteredDestination(a,budget){
  const ar=a.language==="ar";
  const filters=[];
  if(budget!==undefined) filters.push(ar?"الميزانية المحددة":"the budget cap");
  if(a.month!==undefined) filters.push(ar?"شهر الذروة المطلوب":"the requested peak month");
  return ar ? "لم نجد وجهة تطابق "+filters.join(" و")+"."
    : "No destination matches "+filters.join(" and ")+".";
}

function referenceNote(a,budget){
  const ar=a.language==="ar";
  const notes=[];
  if(budget!==undefined) notes.push(ar
    ?"نقارن الميزانية بالتكلفة التقديرية الدنيا للوجهة والسعر الابتدائي للباقة."
    :"The cap applies to starting estimates for destinations and packages.");
  if(a.month!==undefined) notes.push(ar
    ?"يُستخدم الشهر لاختيار الوجهات التي تكون في موسم الذروة فقط. تحقّق من التوافر في تواريخ السفر."
    :"The month filters destinations by peak season only. Check availability for your travel dates.");
  notes.push(ar
    ?"الباقات والرحلات والفنادق والأنشطة للاسترشاد فقط. أسعار الباقات للفرد، ولم نتحقّق من إجمالي تكلفة الرحلة لجميع المسافرين."
    :"Packages, flights, hotels and activities are for reference only. Package prices are per person. No group total has been verified.");
  return notes.join(" ");
}

async function destinations(a={}){
  const budget=budgetCap(a);
  if(a.month!==undefined && (!Number.isInteger(a.month)||a.month<1||a.month>12)){
    const message=a.language==="ar"?"أدخل رقم الشهر من 1 إلى 12.":"Enter an integer month from 1 to 12.";
    throw Object.assign(new Error(message),{code:-32602});
  }
  const d = await data("destinations");
  const all = [...(d.core||[]), ...(d.cities||[])];
  const q=await placeQuery(a.query);
  let out=all.filter(x=>!a.query || samePlace(q,x.en,x.ar,x.slug,x.country_en,x.country_ar,x.code));
  const unknown=a.query && !out.length;
  if(a.month!==undefined) out=out.filter(x=>(x.peak||[]).includes(a.month));
  if(budget!==undefined) out=out.filter(x=>Number.isFinite(x.lo) && x.lo<=budget);
  const filteredOut=!out.length && (budget!==undefined || a.month!==undefined);
  out = out.slice(0, Math.min(Number(a.limit)||10,25)).map(x=>({
    name_en:x.en,name_ar:x.ar,country_en:x.country_en||null,
    airport_code:x.code||namedCodes.get(placeKey(x.en))||namedCodes.get(x.slug)||null,
    peak_months:x.peak,indicative_budget_aed:{from:x.lo,to:x.hi},
    safra_guide:guideUrl(x,a.language), safra_destinations:`${SITE}/${langPrefix(a.language)}destinations.html`}));
  return {count:out.length,total_destinations:d.count,updated:d.updated,results:out,
    ...(unknown||filteredOut?{fallback_note:unknown?noPlace(a.language):noFilteredDestination(a,budget)}:{}),note:DISCLAIMER};
}
async function packages(a={}){
  const budget=budgetCap(a);
  const q=await placeQuery(a.query);
  let out=PACKAGES.filter(p=>!a.query || samePlace(q,p.en,p.ar,p.slug,p.aliases));
  if(budget!==undefined) out=out.filter(p=>p.from_aed<=budget);
  return {results:out.map(({aliases,...p})=>({...p,indicative_per_person_aed_from:p.from_aed,
    safra_packages:`${SITE}/${langPrefix(a.language)}packages.html`,
    enquire:"mailto:hello@safrabookings.com"})),
    ...((a.query||budget!==undefined)&&!out.length?{fallback_note:a.language==="ar"?"لم نجد باقة مطابقة.":"No matching package."}:{}),
    note:"Indicative per-person budgets. "+DISCLAIMER};
}
// Only an omitted departure_date means a search across dates. Round-trip in UTC
// because Date accepts some impossible days by rolling into the next month.
function flightDate({departure_date:iso,language}){
  if(iso===undefined) return null;
  if(typeof iso==="string" && /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(iso)){
    const day=new Date(iso+"T00:00:00Z");
    if(Number.isFinite(day.getTime()) && day.toISOString().slice(0,10)===iso)
      return {iso,ddmm:iso.slice(8)+iso.slice(5,7)};
  }
  const message=language==="ar"
    ? "أدخل تاريخ مغادرة صحيحًا بصيغة YYYY-MM-DD أو احذف الحقل للبحث من دون تاريخ."
    : "Enter a valid departure date in YYYY-MM-DD format or omit the field to search without a date.";
  throw Object.assign(new Error(message),{code:-32602});
}

function flightDateNote(date,routed,ar){
  if(!date) return ar ? "لم تُحدّد تاريخ المغادرة. اختره على موقع شريك الحجز."
    : "No departure date selected. Choose one on the partner site.";
  if(!routed) return ar ? `أدخل تاريخ المغادرة كاملًا (${date.iso}) على موقع شريك الحجز.`
    : `Enter the full departure date (${date.iso}) on the partner site.`;
  return ar ? `ينقل الرابط اليوم والشهر فقط. راجع تاريخ المغادرة كاملًا (${date.iso})، بما في ذلك السنة، على Aviasales.`
    : `The link carries only the day and month. Check the full departure date (${date.iso}), including the year, on Aviasales.`;
}

function aviasales(origin,dest,date,pax=1){
  const o=(origin||"DXB").toUpperCase(), d=(dest||"TBS").toUpperCase();
  const ddmm=date?.ddmm ?? "";
  return `https://www.aviasales.com/search/${o}${ddmm}${d}${Math.min(Math.max(Number(pax)||1,1),9)}?marker=${MARKER}`;
}
const validCode = v => /^[A-Za-z]{3}$/.test(String(v||"").trim()) ? String(v).trim().toUpperCase() : null;
async function flights(a={},date=flightDate(a)){
  const p=await data("prices").catch(()=>null);
  const dd=await data("destinations").catch(()=>null);
  const resolve=async (value,explicit)=>{
    if(explicit) return validCode(explicit);
    const q=await placeQuery(value);
    if(!q) return null;
    const raw=validCode(q);
    // An airport need not have a city listing (SAW, for example).
    if(raw && (airportCodes.has(raw) || dd?.cities?.some(x=>x.code===raw) ||
      (Array.isArray(p?.flights) && p.flights.some(f=>f.origin_airport===raw || f.destination_airport===raw))))
      return raw;
    if(namedCodes.has(q)) return namedCodes.get(q);
    const city=dd?.cities?.find(x=>samePlace(q,x.en,x.ar,x.slug));
    return city?.code || null;
  };
  const code=await resolve(a.destination,a.destination_code);
  const originDefaulted=!a.origin&&!a.origin_code;
  const ocode=originDefaulted?"DXB":await resolve(a.origin,a.origin_code);
  const unresolved=[...(!ocode?[a.origin||a.origin_code||"origin"]:[]),
    ...(!code?[a.destination||a.destination_code||"destination"]:[])];

  // Market codes may include nearby airports. Match the actual flight before ranking.
  const exactRoute=ocode && code;
  const fares=Array.isArray(p?.flights)?p.flights:null;
  const cached=!exactRoute || !fares ? [] : fares.filter(f=>
    f.origin_airport===ocode && f.destination_airport===code &&
    (!date || f.date===date.iso))
    .sort((x,y)=>x.price_aed-y.price_aed).slice(0,10)
    .map(f=>({from:f.origin_airport,to:f.destination_airport,city_en:f.city_en,airline:f.airline_name,
      cached_from_aed:f.price_aed,date:f.date,direct:f.direct,booking_link:f.link}));
  const ar=a.language==="ar";
  let cacheNote;
  if(!exactRoute){
    cacheNote=ar ? "أدخل رمز مطار المغادرة ورمز مطار الوصول للتحقّق من الأسعار المحفوظة المطابقة."
      : "Specify both airport codes to check for an exact cached fare.";
  }else if(!fares){
    cacheNote=ar ? "تعذّر تحميل الأسعار المحفوظة. تحقّق من الرحلات لدى شريك الحجز."
      : "Cached fares could not be loaded. Check current flights with the booking partner.";
  }else if(!cached.length){
    cacheNote=ar ? `لا يوجد سعر محفوظ يطابق المطارين${date?" وتاريخ المغادرة":""}. قد تتوفر رحلات. تحقّق لدى شريك الحجز.`
      : `No cached fare matches these airports${date?" and departure date":""}. Flights may still be available. Check with the booking partner.`;
  }
  const generic=`https://www.aviasales.com/?marker=${MARKER}`;
  return {search_link:(ocode&&code)?aviasales(ocode,code,date,a.passengers):generic,
    requested_departure_date:date?.iso ?? null, date_note:flightDateNote(date,exactRoute,ar),
    search_link_type:(ocode&&code)?"route":"generic_fallback",
    origin_code:ocode,destination_code:code,origin_defaulted_to_dubai:originDefaulted,
    ...(unresolved.length?{unresolved_places:unresolved,
      fallback_note:ar ? "تعذّر تحديد المطار. حدّد مسار الرحلة على موقع شريك الحجز."
        : `Could not resolve ${unresolved.join(", ")} to an airport code, so search_link is the generic Aviasales earning search — set the route on the partner page.`}:{}),
    alternative_search:"https://kiwi.tpo.lu/3pUQQVFV",cached_fares:cached,cached_updated:p?.updated||null,
    ...(cacheNote?{cache_note:cacheNote}:{}),
    safra_flights:`${SITE}/${langPrefix(a.language)}airlines.html`,note:DISCLAIMER};
}
async function hotels(a={}){
  const q=await placeQuery(a.destination);
  const key=Object.keys(HOTELS).find(k=>samePlace(q,k,HOTELS[k].en,HOTELS[k].ar,HOTELS[k].aliases));
  const results = key?[{destination:HOTELS[key].en,indicative_nightly_from_aed:HOTELS[key].from_aed,booking_link:HOTELS[key].url}]
    : Object.values(HOTELS).map(h=>({destination:h.en,indicative_nightly_from_aed:h.from_aed,booking_link:h.url}));
  return {results,matched_destination:key?HOTELS[key].en:null,
    ...(a.destination&&!key?{fallback_note:a.language==="ar"
      ?"لا يتوفر رابط فنادق مطابق لهذه الوجهة. نعرض مدنًا أخرى كخيارات بديلة."
      :`No SAFRA hotel deep link for ${a.destination} yet — showing all SAFRA hotel cities as alternatives.`}:{}),
    checkin:a.checkin||null,checkout:a.checkout||null,guests:a.guests||null,
    safra_hotels:`${SITE}/${langPrefix(a.language)}hotels.html`,
    note:"Set dates/guests on partner page. "+DISCLAIMER};
}
async function activities(a={}){
  const q=await placeQuery(a.destination);
  const key=Object.keys(ACTIVITIES).find(k=>k!=="generic"&&samePlace(q,k,ACTIVITIES[k].aliases));
  return {destination:a.destination||null,matched_destination:key||null,
    booking_link:key?ACTIVITIES[key].url:ACTIVITIES.generic.url,
    ...(a.destination&&!key?{fallback_note:a.language==="ar"
      ?"لا يتوفر رابط أنشطة مطابق لهذه الوجهة. اختر الوجهة في صفحة البحث العامة لدى شريك الحجز."
      :`No SAFRA activities deep link for ${a.destination} yet — booking_link is the generic Klook earning search; set the destination on the partner page.`}:{}),
    also:EXTRAS.filter(e=>e.category==="tours"),
    safra_activities:`${SITE}/${langPrefix(a.language)}activities.html`,note:DISCLAIMER};
}
async function extras(a={}){
  const out=EXTRAS.filter(e=>(!a.category||e.category===norm(a.category))&&match(a.query,e.name,e.category));
  return {results:out,safra_extras:`${SITE}/${langPrefix(a.language)}extras.html`,note:DISCLAIMER};
}
async function plan(a={}){
  const budget=budgetCap(a);
  const date=flightDate(a);
  const filtered=budget!==undefined || a.month!==undefined;
  const dest=await destinations({query:a.destination,language:a.language,month:a.month,max_budget_aed:budget,limit:3});
  let [pkg,fl,ho,ac]=await Promise.all([
    packages({query:a.destination,max_budget_aed:budget,language:a.language}),flights(a,date),hotels(a),activities(a)]);
  // Only packages may broaden the place search. Keep the per-person cap.
  let packagesAreAlternatives=false;
  if(a.destination && !pkg.results.length){
    pkg=await packages({max_budget_aed:budget,language:a.language});
    pkg.results=pkg.results.slice(0,3); packagesAreAlternatives=pkg.results.length>0;
  }
  let packageNote=packagesAreAlternatives?otherPackages(a.language):pkg.fallback_note;
  if(packagesAreAlternatives && filtered){
    packageNote=a.language==="ar"
      ?"لم نجد باقة مطابقة. نعرض خيارات بديلة من دون تقييد الوجهة."
      :"No matching package. These alternatives remove only the destination filter.";
  }
  return {destination:a.destination||null,month:a.month??null,budget_aed:budget??null,
    ...(filtered?{reference_note:referenceNote(a,budget)}:{}),
    destinations:dest.results,packages:pkg.results,packages_are_alternatives:packagesAreAlternatives,
    ...(dest.fallback_note?{destinations_fallback_note:dest.fallback_note}:{}),
    ...(packageNote?{packages_fallback_note:packageNote}:{}),
    flights:fl,hotels:ho.results,hotels_matched_destination:ho.matched_destination,
    ...(ho.fallback_note?{hotels_fallback_note:ho.fallback_note}:{}),activities:ac,
    tailor_my_trip:`${SITE}/${langPrefix(a.language)}tailor.html`,contact:"hello@safrabookings.com",note:DISCLAIMER};
}

const S=(props,required=[])=>({type:"object",properties:props,required,additionalProperties:false});
const lang={language:{type:"string",enum:["en","ar"],description:"Reply/link language: en for English, ar for Arabic"}};
const departureDateField={type:"string",format:"date",description:"Optional Gregorian departure date YYYY-MM-DD. Omit if unknown. Show date_note with the flight link because it does not encode a year."};
export const TOOLS=[
 {name:"search_destinations",description:"Search SAFRA's 276 destinations by name/country, peak month (1-12) and indicative budget (AED). Returns SAFRA guide links.",annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true},inputSchema:S({query:{type:"string",description:"Free-text search, e.g. beach, honeymoon, family, or a place name"},month:{type:"integer",minimum:1,maximum:12,description:"Travel month 1-12"},max_budget_aed:{type:"number",minimum:0,description:"Indicative maximum budget in AED"},limit:{type:"integer",description:"Max results to return"},...lang})},
 {name:"search_packages",description:"SAFRA ready-made package ideas with indicative per-person AED budgets.",annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true},inputSchema:S({query:{type:"string",description:"Destination or free-text search, e.g. Georgia, honeymoon"},max_budget_aed:{type:"number",minimum:0,description:"Indicative maximum budget per person in AED"},...lang})},
 {name:"search_flights",description:"Flight search link (Aviasales, SAFRA affiliate) plus cached SAFRA fares. Origin/destination city or airport code, departure_date YYYY-MM-DD.",annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true},inputSchema:S({origin:{type:"string",description:"Departure city name, e.g. Dubai"},destination:{type:"string",description:"Arrival city or country name, e.g. Tbilisi, Bali"},origin_code:{type:"string",description:"IATA airport code for origin, e.g. DXB"},destination_code:{type:"string",description:"IATA airport code for destination, e.g. TBS"},departure_date:departureDateField,passengers:{type:"integer",description:"Number of travellers"},...lang})},
 {name:"search_hotels",description:"Hotel search links (Klook, SAFRA affiliate) with indicative nightly AED for Tbilisi, Baku, Maldives, Bali, Cairo, Dubai.",annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true},inputSchema:S({destination:{type:"string",description:"City or country name, e.g. Dubai, Bali, Georgia"},checkin:{type:"string",description:"Check-in date YYYY-MM-DD"},checkout:{type:"string",description:"Check-out date YYYY-MM-DD"},guests:{type:"integer",description:"Number of guests"},...lang})},
 {name:"search_activities",description:"Tours/activities search link (Klook, SAFRA affiliate) for a destination.",annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true},inputSchema:S({destination:{type:"string",description:"City or country name, e.g. Dubai, Bali, Georgia"},...lang})},
 {name:"search_extras",description:"Travel extras partners: esim, transfers, cars, tours, flights, compensation, storage.",annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true},inputSchema:S({category:{type:"string",enum:["esim","transfers","cars","tours","flights","compensation","storage"],description:"Type of travel extra"},query:{type:"string",description:"Free-text search, e.g. esim, airport transfer"},...lang})},
 {name:"plan_trip",description:"One-call trip plan: destination, packages, flights, hotels, activities links for a destination/month/budget.",annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true},inputSchema:S({destination:{type:"string",description:"City or country name, e.g. Tbilisi, Bali, Maldives"},origin:{type:"string",description:"Departure city name, e.g. Dubai"},month:{type:"integer",minimum:1,maximum:12,description:"Travel month 1-12"},budget_aed:{type:"number",minimum:0,description:"Indicative budget in AED"},departure_date:departureDateField,passengers:{type:"integer",description:"Number of travellers"},...lang})},
];
const HANDLERS={search_destinations:destinations,search_packages:packages,search_flights:flights,
  search_hotels:hotels,search_activities:activities,search_extras:extras,plan_trip:plan};

const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{
  "content-type":"application/json","access-control-allow-origin":"*",
  "access-control-allow-headers":"content-type,mcp-session-id,mcp-protocol-version,authorization",
  "access-control-allow-methods":"GET,POST,OPTIONS"}});
const rpc=(id,result)=>json({jsonrpc:"2.0",id,result});
const rpcErr=(id,code,message)=>json({jsonrpc:"2.0",id,error:{code,message}});

export async function handle(req){
  const url=new URL(req.url);
  if(req.method==="OPTIONS") return json({});
  if(req.method==="GET") return json({name:"SAFRA",by:"Team SAFRA",version:"1.0.2",site:SITE,
    description:"Search destinations, packages, flights, hotels, activities and travel extras. Search-only: booking and payment happen on partner sites.",
    mcp_endpoint:"POST /mcp (streamable HTTP, stateless, no auth)",tools:TOOLS.map(t=>t.name),
    setup:`${SITE}/en/agents.html`,contact:"hello@safrabookings.com"});
  if(req.method!=="POST") return rpcErr(null,-32600,"Use POST for MCP");
  let msg; try{msg=await req.json();}catch{return rpcErr(null,-32700,"Parse error");}
  const one=async m=>{
    if(m.method==="initialize") return {protocolVersion:m.params?.protocolVersion||"2025-03-26",
      capabilities:{tools:{}},serverInfo:{name:"safra",title:"SAFRA by Team SAFRA",version:"1.0.2"},
      instructions:"SAFRA travel search (Arabic/English). Search-only: give the traveller the returned links to book/pay on partner sites. Prices are indicative/cached, never guaranteed. Never ask for payment or account details."};
    if(m.method==="ping") return {};
    if(m.method==="tools/list") return {tools:TOOLS};
    if(m.method==="tools/call"){
      const fn=HANDLERS[m.params?.name];
      if(!fn) throw Object.assign(new Error(`Unknown tool ${m.params?.name}`),{code:-32602});
      const out=await fn(m.params?.arguments||{});
      return {content:[{type:"text",text:JSON.stringify(out,null,2)}],structuredContent:out};
    }
    if(String(m.method).startsWith("notifications/")) return null;
    throw Object.assign(new Error(`Method not found: ${m.method}`),{code:-32601});
  };
  try{
    if(Array.isArray(msg)){
      const rs=[]; for(const m of msg){const r=await one(m); if(r!==null&&m.id!==undefined) rs.push({jsonrpc:"2.0",id:m.id,result:r});}
      return json(rs);
    }
    const r=await one(msg);
    if(r===null||msg.id===undefined) return new Response(null,{status:202,headers:{"access-control-allow-origin":"*"}});
    return rpc(msg.id,r);
  }catch(e){ return rpcErr(msg?.id??null,e.code||-32603,e.message); }
}
export default {fetch:handle};
