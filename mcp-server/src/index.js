// SAFRA MCP server — Team SAFRA. Search-only, no payments, no accounts.
// Streamable HTTP (stateless JSON responses), works on Cloudflare Workers + Vercel.
// Data: live safrabookings.com JSON (276 destinations, cached fares updated daily).
const SITE = "https://safrabookings.com";
const MARKER = "743296.Zze62fdd80fa6043d88efd8c6-743296"; // Aviasales affiliate marker (already public on site)
const DISCLAIMER = "Indicative/cached prices only — final price, availability and booking on the partner site. Links are affiliate links: partner pays SAFRA a commission, traveller price unchanged. SAFRA never takes payments or account details via this connector.";

const HOTELS = { // Klook hotels deep links already live on safrabookings.com/hotels.html
  tbilisi:{en:"Tbilisi, Georgia",ar:"تبليسي",from_aed:180,url:"https://klook.tpo.lu/ysOoZSQ3"},
  baku:{en:"Baku, Azerbaijan",ar:"باكو",from_aed:160,url:"https://klook.tpo.lu/IlqVPwD8"},
  maldives:{en:"Maldives",ar:"المالديف",from_aed:900,url:"https://klook.tpo.lu/RqWRhn4h"},
  bali:{en:"Bali, Indonesia",ar:"بالي",from_aed:140,url:"https://klook.tpo.lu/iQu3asKh"},
  cairo:{en:"Cairo, Egypt",ar:"القاهرة",from_aed:150,url:"https://klook.tpo.lu/dyOgVaXl"},
  dubai:{en:"Dubai, UAE",ar:"دبي",from_aed:250,url:"https://klook.tpo.lu/9GLfJBZZ"},
};
const ACTIVITIES = { // Klook activities deep links live on activities.html
  tbilisi:"https://klook.tpo.lu/uGjTlmxH", baku:"https://klook.tpo.lu/XbcVmLcx",
  maldives:"https://klook.tpo.lu/eqnKshg5", bali:"https://klook.tpo.lu/ihBORcZO",
  bangkok:"https://klook.tpo.lu/P7mnzdT8", istanbul:"https://klook.tpo.lu/SbBqlWdd",
  cairo:"https://klook.tpo.lu/iKaDGx3s", generic:"https://klook.tpo.lu/uxYAWJmm",
};
const PACKAGES = [
  {slug:"georgia",en:"Georgia Winter",ar:"جورجيا شتاءً",from_aed:2800},
  {slug:"azerbaijan",en:"Azerbaijan",ar:"أذربيجان",from_aed:2200},
  {slug:"maldives",en:"Maldives Honeymoon",ar:"شهر عسل المالديف",from_aed:6000},
  {slug:"bali",en:"Bali Discovery",ar:"اكتشاف بالي",from_aed:3500},
  {slug:"thailand",en:"Thailand",ar:"تايلاند",from_aed:3000},
  {slug:"turkey",en:"Istanbul",ar:"إسطنبول",from_aed:2500},
  {slug:"egypt",en:"Egypt Classics",ar:"كلاسيكيات مصر",from_aed:2000},
  {slug:"dubai",en:"Dubai Staycation",ar:"ستايكيشن دبي",from_aed:900},
];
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
const norm = s => String(s||"").toLowerCase().trim();
const match = (q,...fields)=> !q || fields.some(f=>norm(f).includes(norm(q)));
// Catalog slugs are search keys. Only these guides exist in both languages.
const GUIDE_SLUGS = new Set([
  "dubai", "saudi", "qatar", "oman", "turkey", "egypt", "georgia", "azerbaijan",
  "thailand", "malaysia", "singapore", "bali", "spain", "italy", "greece", "uk",
  "morocco", "maldives"
]);
function guideSlug(destination, core){
  if (GUIDE_SLUGS.has(destination.slug)) return destination.slug;
  const country = destination.country_en && core.find(x => norm(x.en) === norm(destination.country_en));
  return country && GUIDE_SLUGS.has(country.slug) ? country.slug : "destinations";
}

async function destinations(a={}){
  const d = await data("destinations");
  const root = `${SITE}/${a.language==="ar"?"":"en/"}`;
  const all = [...(d.core||[]), ...(d.cities||[])];
  let out = all.filter(x=>match(a.query,x.en,x.ar,x.slug,x.country_en,x.country_ar,x.code));
  if(a.month) out = out.filter(x=>(x.peak||[]).includes(Number(a.month)));
  if(a.max_budget_aed) out = out.filter(x=>x.lo<=Number(a.max_budget_aed));
  out = out.slice(0, Math.min(Number(a.limit)||10,25)).map(x=>({
    name_en:x.en,name_ar:x.ar,country_en:x.country_en||null,airport_code:x.code||null,
    peak_months:x.peak,indicative_budget_aed:{from:x.lo,to:x.hi},
    safra_guide:`${root}${guideSlug(x,d.core||[])}.html`, safra_destinations:`${root}destinations.html`}));
  return {count:out.length,total_destinations:d.count,updated:d.updated,results:out,note:DISCLAIMER};
}
async function packages(a={}){
  let out = PACKAGES.filter(p=>match(a.query,p.en,p.ar,p.slug));
  if(a.max_budget_aed) out = out.filter(p=>p.from_aed<=Number(a.max_budget_aed));
  return {results:out.map(p=>({...p,indicative_per_person_aed_from:p.from_aed,
    safra_packages:`${SITE}/${a.language==="ar"?"":"en/"}packages.html`,
    enquire:"mailto:hello@safrabookings.com"})),note:"Indicative per-person budgets. "+DISCLAIMER};
}
function aviasales(origin,dest,date,pax=1){
  const o=(origin||"DXB").toUpperCase(), d=(dest||"TBS").toUpperCase();
  let ddmm=""; if(date){const m=String(date).match(/(\d{4})-(\d{2})-(\d{2})/); if(m) ddmm=m[3]+m[2];}
  return `https://www.aviasales.com/search/${o}${ddmm}${d}${Math.min(Math.max(Number(pax)||1,1),9)}?marker=${MARKER}`;
}
async function flights(a={}){
  const p = await data("prices").catch(()=>({flights:[]}));
  const o=norm(a.origin), d=norm(a.destination);
  const cached=(p.flights||[]).filter(f=>(!o||[f.origin,f.origin_airport,f.origin_city_en,f.origin_city_ar].some(x=>norm(x).includes(o)))
    &&(!d||[f.destination,f.destination_airport,f.city_en,f.city_ar].some(x=>norm(x).includes(d))))
    .sort((x,y)=>x.price_aed-y.price_aed).slice(0,10)
    .map(f=>({from:f.origin_airport,to:f.destination_airport,city_en:f.city_en,airline:f.airline_name,
      cached_from_aed:f.price_aed,date:f.date,direct:f.direct,booking_link:f.link}));
  // resolve destination code from destinations data when a city name was given
  const dd=await data("destinations").catch(()=>null);
  const resolve=v=>{const hit=dd&&v&&[...(dd.cities||[]),...(dd.core||[])].find(x=>x.code&&match(v,x.en,x.ar,x.slug,x.code));return hit?.code;};
  const code=a.destination_code||resolve(a.destination);
  const ocode=a.origin_code||resolve(a.origin)||(String(a.origin||"").length===3?a.origin:"DXB");
  return {search_link:aviasales(ocode,code||a.destination,a.departure_date,a.passengers),
    alternative_search:"https://kiwi.tpo.lu/3pUQQVFV",cached_fares:cached,cached_updated:p.updated||null,
    safra_flights:`${SITE}/${a.language==="ar"?"":"en/"}airlines.html`,note:DISCLAIMER};
}
async function hotels(a={}){
  const key=Object.keys(HOTELS).find(k=>match(a.destination,k,HOTELS[k].en,HOTELS[k].ar));
  const results = key?[{destination:HOTELS[key].en,indicative_nightly_from_aed:HOTELS[key].from_aed,booking_link:HOTELS[key].url}]
    : Object.values(HOTELS).map(h=>({destination:h.en,indicative_nightly_from_aed:h.from_aed,booking_link:h.url}));
  return {results,checkin:a.checkin||null,checkout:a.checkout||null,guests:a.guests||null,
    safra_hotels:`${SITE}/${a.language==="ar"?"":"en/"}hotels.html`,
    note:"Set dates/guests on partner page. "+DISCLAIMER};
}
async function activities(a={}){
  const key=Object.keys(ACTIVITIES).find(k=>k!=="generic"&&match(a.destination,k));
  return {destination:a.destination||null,booking_link:key?ACTIVITIES[key]:ACTIVITIES.generic,
    also:EXTRAS.filter(e=>e.category==="tours"),
    safra_activities:`${SITE}/${a.language==="ar"?"":"en/"}activities.html`,note:DISCLAIMER};
}
async function extras(a={}){
  const out=EXTRAS.filter(e=>(!a.category||e.category===norm(a.category))&&match(a.query,e.name,e.category));
  return {results:out,safra_extras:`${SITE}/${a.language==="ar"?"":"en/"}extras.html`,note:DISCLAIMER};
}
async function plan(a={}){
  let dest=await destinations({...a,query:a.destination,limit:3}); if(!dest.results.length) dest=await destinations({query:a.destination,limit:3,language:a.language});
  const [pkg,fl,ho,ac]=await Promise.all([
    packages({...a,query:a.destination}),flights(a),hotels(a),activities(a)]);
  return {destination:a.destination||null,month:a.month||null,budget_aed:a.max_budget_aed||a.budget_aed||null,
    destinations:dest.results,packages:pkg.results,flights:fl,hotels:ho.results,activities:ac,
    tailor_my_trip:`${SITE}/${a.language==="ar"?"":"en/"}tailor.html`,contact:"hello@safrabookings.com",note:DISCLAIMER};
}

const S=(props,required=[])=>({type:"object",properties:props,required,additionalProperties:false});
const lang={language:{type:"string",enum:["en","ar"],description:"Reply/link language"}};
export const TOOLS=[
 {name:"search_destinations",description:"Search SAFRA's 276 destinations by name/country, peak month (1-12) and indicative budget (AED). Returns a SAFRA guide or the destination directory when no guide is published.",inputSchema:S({query:{type:"string"},month:{type:"integer",minimum:1,maximum:12},max_budget_aed:{type:"number"},limit:{type:"integer"},...lang})},
 {name:"search_packages",description:"SAFRA ready-made package ideas with indicative per-person AED budgets.",inputSchema:S({query:{type:"string"},max_budget_aed:{type:"number"},...lang})},
 {name:"search_flights",description:"Flight search link (Aviasales, SAFRA affiliate) plus cached SAFRA fares. Origin/destination city or airport code, departure_date YYYY-MM-DD.",inputSchema:S({origin:{type:"string"},destination:{type:"string"},origin_code:{type:"string"},destination_code:{type:"string"},departure_date:{type:"string"},passengers:{type:"integer"},...lang})},
 {name:"search_hotels",description:"Hotel search links (Klook, SAFRA affiliate) with indicative nightly AED for Tbilisi, Baku, Maldives, Bali, Cairo, Dubai.",inputSchema:S({destination:{type:"string"},checkin:{type:"string"},checkout:{type:"string"},guests:{type:"integer"},...lang})},
 {name:"search_activities",description:"Tours/activities search link (Klook, SAFRA affiliate) for a destination.",inputSchema:S({destination:{type:"string"},...lang})},
 {name:"search_extras",description:"Travel extras partners: esim, transfers, cars, tours, flights, compensation, storage.",inputSchema:S({category:{type:"string",enum:["esim","transfers","cars","tours","flights","compensation","storage"]},query:{type:"string"},...lang})},
 {name:"plan_trip",description:"One-call trip plan: destination, packages, flights, hotels, activities links for a destination/month/budget.",inputSchema:S({destination:{type:"string"},origin:{type:"string"},month:{type:"integer",minimum:1,maximum:12},budget_aed:{type:"number"},departure_date:{type:"string"},passengers:{type:"integer"},...lang})},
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
  if(req.method==="GET") return json({name:"SAFRA",by:"Team SAFRA",site:SITE,
    description:"Search destinations, packages, flights, hotels, activities and travel extras. Search-only: booking and payment happen on partner sites.",
    mcp_endpoint:"POST /mcp (streamable HTTP, stateless, no auth)",tools:TOOLS.map(t=>t.name),
    setup:`${SITE}/en/agents.html`,contact:"hello@safrabookings.com"});
  if(req.method!=="POST") return rpcErr(null,-32600,"Use POST for MCP");
  let msg; try{msg=await req.json();}catch{return rpcErr(null,-32700,"Parse error");}
  const one=async m=>{
    if(m.method==="initialize") return {protocolVersion:m.params?.protocolVersion||"2025-03-26",
      capabilities:{tools:{}},serverInfo:{name:"safra",title:"SAFRA by Team SAFRA",version:"1.0.0"},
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
