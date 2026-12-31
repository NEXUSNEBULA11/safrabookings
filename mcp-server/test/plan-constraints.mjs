// Run offline with node mcp-server/test/plan-constraints.mjs.
import assert from "node:assert/strict";
import {handle} from "../src/index.js";

const core=[{slug:"dubai",en:"Dubai",ar:"دبي",lo:900,hi:2200,peak:[11,12,1,2,3]}];
const cities=[{slug:"tbilisi",en:"Tbilisi",ar:"تبليسي",code:"TBS",country_en:"Georgia",
  country_ar:"جورجيا",lo:3000,hi:6000,peak:[5,6,9,10]}];
const originalFetch=globalThis.fetch;
globalThis.fetch=async url=>{
  if(url==="https://safrabookings.com/assets/data/destinations.json") return Response.json({core,cities});
  if(url==="https://safrabookings.com/assets/data/prices.json") return Response.json({flights:[]});
  throw new Error("Unexpected network request");
};

async function rpc(name,args){
  const body={jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}};
  const res=await handle(new Request("http://localhost/mcp",{method:"POST",body:JSON.stringify(body)}));
  return res.json();
}
async function call(name,args){
  const {result,error}=await rpc(name,args);
  assert.ifError(error);
  assert.deepEqual(JSON.parse(result.content[0].text),result.structuredContent);
  return result.structuredContent;
}

try{
  for(const language of ["en","ar"]){
    const ar=language==="ar", dubai=core[0][language], tbilisi=cities[0][language];
    const plan=args=>call("plan_trip",{language,...args});
    for(const [destination,budget_aed,month,expected] of [
      [undefined,0,undefined,[]],[undefined,500,undefined,[]],
      [dubai,0,undefined,[]],[dubai,500,undefined,[]],[dubai,899,undefined,[]],
      [dubai,900,undefined,["Dubai"]],[dubai,900,1,["Dubai"]],[dubai,900,7,[]],
      [dubai,undefined,7,[]],[dubai,undefined,1,["Dubai"]],
      [tbilisi,1000,undefined,[]],[tbilisi,3000,5,["Tbilisi"]],[tbilisi,3000,1,[]]
    ]){
      const p=await plan({destination,budget_aed,month});
      const d=await call("search_destinations",{query:destination,max_budget_aed:budget_aed,month,language});
      assert.deepEqual(p.destinations,d.results);
      assert.deepEqual(p.destinations.map(x=>x.name_en),expected);
      assert.equal(p.budget_aed,budget_aed??null);
      assert.equal(p.month,month??null);
      if(!expected.length) assert.match(p.destinations_fallback_note,ar?/لم نجد وجهة/:/No destination/);
      assert.match(p.reference_note,ar?/للفرد/:/per person/);
      if(month) assert.match(p.reference_note,ar?/الذروة/:/peak season/);
      if(budget_aed!==undefined) assert(p.packages.every(x=>x.from_aed<=budget_aed));
    }
    const alt=await plan({destination:tbilisi,budget_aed:1000,passengers:2});
    assert.equal(alt.packages_are_alternatives,true);
    assert.match(alt.packages_fallback_note,ar?/بديلة/:/alternatives/);
    assert.match(alt.packages_fallback_note,ar?/من دون تقييد الوجهة/:/remove only the destination filter/);
    assert.equal(alt.packages[0].indicative_per_person_aed_from,900);
    assert.deepEqual((await call("search_packages",{max_budget_aed:0,language})).results,[]);
    assert.equal((await plan({budget_aed:0,max_budget_aed:900})).budget_aed,0);
    const plain=await plan({destination:tbilisi});
    assert.equal(plain.destinations[0].name_en,"Tbilisi");
    assert.equal(plain.reference_note,undefined);
    const missing=await plan({destination:"Unknown, Georgia",budget_aed:0});
    assert.deepEqual(missing.destinations,[]);
    assert.match(missing.destinations_fallback_note,ar?/اسم المدينة/:/city name/);
    assert.equal(missing.flights.search_link_type,"generic_fallback");
  }
  for(const [tool,key] of [["plan_trip","budget_aed"],["plan_trip","max_budget_aed"],
    ["search_destinations","max_budget_aed"],["search_packages","max_budget_aed"]]){
    for(const bad of [-1,"0",false,null,[],{}]) assert.equal((await rpc(tool,{[key]:bad})).error.code,-32602);
  }
  for(const month of [0,13,2.5,"1",null]) assert.equal((await rpc("plan_trip",{month})).error.code,-32602);
  console.log("Budget and peak month checks passed");
}finally{
  globalThis.fetch=originalFetch;
}
