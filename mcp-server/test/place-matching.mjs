// Run offline with node mcp-server/test/place-matching.mjs.
import assert from "node:assert/strict";
import {handle} from "../src/index.js";

const cities=[
  ["Batumi","باتومي","BUS","Georgia","جورجيا"],
  ["Tbilisi","تبليسي","TBS","Georgia","جورجيا"],
  ["Nice","نيس","NCE","France","فرنسا"],
  ["Venice","البندقية","VCE","Italy","إيطاليا"],
  ["Jakarta","جاكرتا","CGK","Indonesia","إندونيسيا"],
  ["Warsaw","وارسو","WAW","Poland","بولندا"]
].map(([en,ar,code,country_en,country_ar])=>({en,ar,code,country_en,country_ar,slug:en.toLowerCase()}));
const originalFetch=globalThis.fetch;
globalThis.fetch=async url=>{
  if(url==="https://safrabookings.com/assets/data/destinations.json") return Response.json({cities});
  if(url==="https://safrabookings.com/assets/data/prices.json") return Response.json({flights:[]});
  throw new Error("Unexpected network request");
};

async function call(name,args){
  const body={jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}};
  const r=await handle(new Request("http://localhost/mcp",{method:"POST",body:JSON.stringify(body)}));
  const {result,error}=await r.json();
  assert.equal(error,undefined);
  assert.deepEqual(JSON.parse(result.content[0].text),result.structuredContent);
  return result.structuredContent;
}

try{
  for(const language of ["en","ar"]){
    const ar=language==="ar";
    const root="https://safrabookings.com/"+(ar?"":"en/");
    const notice=ar?/[\u0600-\u06ff]/:/[a-z]/i;
    for(const [destination,city,code] of [
      [ar?"باتومي، جورجيا":"Batumi, Georgia","Batumi","BUS"],
      [ar?"نيس":"Nice","Nice","NCE"],
      ["saw",null,"SAW"],
      [ar?"تبليسي، فرنسا":"Tbilisi, France",null,null],
      [ar?"مدينة مجهولة، جورجيا":"Nowhere, Georgia",null,null],
      [ar?"باليرمو":"Tbilis",null,null]
    ]){
      const args={destination,language};
      const plan=await call("plan_trip",args);
      assert.deepEqual(plan.destinations.map(d=>d.name_en),city?[city]:[]);
      assert.equal(plan.flights.destination_code,code);
      if(!code) assert.match(plan.flights.fallback_note,notice);
      assert.equal(plan.hotels_matched_destination,null);
      assert.equal(plan.activities.matched_destination,null);
      assert.match(plan.hotels_fallback_note,notice);
      assert.match(plan.activities.fallback_note,notice);
      if(city==="Batumi"){
        assert.equal(plan.destinations[0].safra_guide,root+"georgia.html");
        assert.equal(plan.packages[0].slug,"georgia");
        assert.equal(plan.packages_are_alternatives,false);
      }else{
        assert.equal(plan.packages_are_alternatives,true);
        assert.match(plan.packages_fallback_note,notice);
      }
    }
    const tbilisi=await call("plan_trip",{language,destination:ar?"تبليسي، جورجيا":"Tbilisi, Georgia"});
    assert.equal(tbilisi.hotels_matched_destination,"Tbilisi, Georgia");
    assert.equal(tbilisi.activities.matched_destination,"tbilisi");
    const georgia=await call("plan_trip",{language,destination:ar?"جورجيا":"Georgia"});
    assert.equal(georgia.flights.destination_code,"TBS");
    assert.equal(georgia.packages[0].slug,"georgia");
  }
  const f=await call("search_flights",{origin_code:"SHJ",origin:"Dubai",destination_code:"SAW",destination:"Warsaw"});
  assert.equal(f.origin_code,"SHJ");
  assert.equal(f.destination_code,"SAW");
  assert.equal((await call("search_flights",{destination:"Warsaw"})).destination_code,"WAW");
  console.log("Bilingual place matching checks passed");
}finally{
  globalThis.fetch=originalFetch;
}
