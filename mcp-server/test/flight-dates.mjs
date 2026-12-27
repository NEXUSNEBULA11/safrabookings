// Offline only. Run with node mcp-server/test/flight-dates.mjs
import assert from "node:assert/strict";
import {handle} from "../src/index.js";

const first="2027-01-15", second="2028-01-15";
const marker="743296.Zze62fdd80fa6043d88efd8c6-743296";
const link=ddmm=>"https://www.aviasales.com/search/DXB"+ddmm+"TBS2?marker="+marker;
const flights=[first,second].map((date,i)=>({date,origin_airport:"DXB",destination_airport:"TBS",
  price_aed:100+i,link:"fixture-"+date}));
const originalFetch=globalThis.fetch;
let requests=0;
globalThis.fetch=async url=>{
  requests++;
  if(url==="https://safrabookings.com/assets/data/prices.json") return Response.json({flights});
  if(url==="https://safrabookings.com/assets/data/destinations.json") return Response.json({core:[],cities:[]});
  throw new Error("Unexpected request");
};

async function call(name,args){
  const body={jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}};
  const response=await handle(new Request("http://localhost/mcp",{method:"POST",body:JSON.stringify(body)}));
  return response.json();
}

try{
  const invalid=["",null,0,false,[],[first],{},"0000-01-01","10000-01-01","2027-02-29",
    "2100-02-29","2027-04-31","2027-01-00","2027-00-15","2027-13-01","2027-1-5",
    "on "+first," "+first,first+" ",first+"\n",first+"T00:00:00Z"];
  for(const language of ["en","ar"]){
    const ar=language==="ar";
    const route={language,origin:ar?"دبي":"Dubai",destination:ar?"تبليسي":"Tbilisi",passengers:2};
    for(const name of ["search_flights","plan_trip"]){
      for(const departure_date of invalid){
        const before=requests;
        const {result,error}=await call(name,{...route,departure_date});
        assert.equal(error?.code,-32602,JSON.stringify(departure_date));
        assert.match(error.message,ar?/تاريخ مغادرة/:/valid departure date/);
        assert.equal(result,undefined);
        assert.equal(requests,before);
      }
      const search=async fields=>{
        const {result,error}=await call(name,{...route,...fields});
        assert.ifError(error);
        assert.deepEqual(JSON.parse(result.content[0].text),result.structuredContent);
        return name==="plan_trip"?result.structuredContent.flights:result.structuredContent;
      };
      const any=await search({});
      assert.equal(any.requested_departure_date,null);
      assert.match(any.date_note,ar?/لم تُحدّد/:/No departure date selected/);
      assert.equal(any.search_link,link(""));
      assert.deepEqual(any.cached_fares.map(f=>f.date),[first,second]);
      for(const departure_date of [first,second]){
        const hit=await search({departure_date});
        assert.equal(hit.requested_departure_date,departure_date);
        assert.equal(hit.search_link,link("1501"));
        assert.deepEqual(hit.cached_fares.map(f=>f.booking_link),["fixture-"+departure_date]);
        assert.ok(hit.date_note.includes(departure_date));
        assert.match(hit.date_note,ar?/السنة/:/year/);
      }
      const leap=await search({departure_date:"2028-02-29"});
      assert.equal(leap.search_link,link("2902"));
      assert.deepEqual(leap.cached_fares,[]);
      assert.match(leap.cache_note,ar?/قد تتوفر رحلات/:/may still be available/);
      const unknown=await search({destination:"Unknown Place",departure_date:first});
      assert.equal(unknown.search_link,"https://www.aviasales.com/?marker="+marker);
      assert.equal(unknown.requested_departure_date,first);
      assert.ok(unknown.date_note.includes(first));
      assert.match(unknown.date_note,ar?/أدخل تاريخ/:/Enter the full/);
    }
  }
  console.log("Flight date checks passed");
}finally{
  globalThis.fetch=originalFetch;
}
