import {handle} from "../src/index.js";
const call=async(body)=>{const r=await handle(new Request("http://x/mcp",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}));return r.json();};
console.log(JSON.stringify(await call({jsonrpc:"2.0",id:1,method:"initialize",params:{protocolVersion:"2025-03-26"}})));
const list=await call({jsonrpc:"2.0",id:2,method:"tools/list"});console.log("TOOLS",list.result.tools.map(t=>t.name).join(","));
for(const [name,args] of [["search_destinations",{query:"georgia"}],["search_packages",{max_budget_aed:3000}],["search_flights",{origin:"Dubai",destination:"Tbilisi",departure_date:"2027-01-15",passengers:2}],["search_hotels",{destination:"Bali"}],["search_activities",{destination:"Bangkok"}],["search_extras",{category:"esim"}],["plan_trip",{destination:"Georgia",month:1,budget_aed:4000}]]){
 const r=await call({jsonrpc:"2.0",id:3,method:"tools/call",params:{name,arguments:args}});
 console.log(name, r.result.structuredContent ? JSON.stringify(r.result.structuredContent).slice(0,300) : JSON.stringify(r).slice(0,300));}
