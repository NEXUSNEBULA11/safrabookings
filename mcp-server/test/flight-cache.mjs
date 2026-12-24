// Offline regression test. Run with node test/flight-cache.mjs from mcp-server.
import assert from "node:assert/strict";
import {handle} from "../src/index.js";

const hit="2027-01-13", miss="2027-01-15";
const route={origin_code:"DXB",destination_code:"TBS"};
// Synthetic fixtures only. The one exact row is more expensive than ten non-matches.
const fare=(price,date,from="DXB",to="TBS")=>({
  origin:"DXB",destination:"TBS",origin_airport:from,destination_airport:to,
  date,price_aed:price,link:"fixture-"+price
});
const flights=[
  ...Array.from({length:12},(_,i)=>fare(12-i,"2027-02-01")),
  fare(13,hit,"SHJ"),fare(14,hit,"DXB","BUS"),fare(15,hit)
];
const originalFetch=globalThis.fetch;
globalThis.fetch=async url=>{
  if(url==="https://safrabookings.com/assets/data/prices.json") return Response.json({flights});
  if(url==="https://safrabookings.com/assets/data/destinations.json") return Response.json({
    cities:[{en:"Tbilisi",ar:"تبليسي",slug:"tbilisi",code:"TBS",country_en:"Georgia"}]
  });
  throw new Error("Unexpected request: "+url);
};

async function search(args,name="search_flights"){
  const body={jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}};
  const res=await handle(new Request("http://localhost/mcp",{method:"POST",body:JSON.stringify(body)}));
  const {result,error}=await res.json();
  assert.equal(error,undefined);
  const out=result.structuredContent;
  return name==="plan_trip"?out.flights:out;
}
try{
  const exact=await search({...route,departure_date:hit});
  assert.deepEqual(exact.cached_fares.map(f=>f.booking_link),["fixture-15"]);
  assert.equal(exact.search_link_type,"route");
  assert.match(exact.search_link,/\/DXB1301TBS1\?marker=.+/);
  for(const [language,origin,destination] of [["en","Dubai","Tbilisi"],["ar","دبي","تبليسي"]]){
    for(const [name,args] of [["search_flights",route],["search_flights",{origin,destination}],["plan_trip",{origin,destination}]]){
      const found=await search({...args,language,departure_date:hit},name);
      assert.deepEqual(found.cached_fares,exact.cached_fares);
      assert.equal(found.search_link,exact.search_link);
      const empty=await search({...args,language,departure_date:miss},name);
      assert.deepEqual(empty.cached_fares,[]);
      assert.match(empty.cache_note,language==="ar"?/قد تتوفر رحلات/:/may still be available/);
      assert.match(empty.search_link,/\/DXB1501TBS1\?marker=.+/);
    }
  }
  const anyDate=await search({destination_code:"TBS"});
  assert.deepEqual(anyDate.cached_fares.map(f=>f.cached_from_aed),[1,2,3,4,5,6,7,8,9,10]);
  const sharjah=await search({...route,origin_code:"SHJ",departure_date:hit});
  assert.deepEqual(sharjah.cached_fares.map(f=>f.booking_link),["fixture-13"]);
  const approximate=await search({destination:"Tbilisi area",departure_date:hit});
  assert.deepEqual(approximate.cached_fares,[]);
  assert.match(approximate.cache_note,/airport codes/);
  const unknown=await search({destination:"Unlisted Place",language:"ar"});
  assert.deepEqual(unknown.cached_fares,[]);
  assert.equal(unknown.search_link_type,"generic_fallback");
  assert.match(unknown.fallback_note,/المطار/);
  console.log("Flight cache regression checks passed");
}finally{
  globalThis.fetch=originalFetch;
}
