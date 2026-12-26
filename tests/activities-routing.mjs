import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]||path.join(import.meta.dirname,'..'));
const read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const world=read('assets/world-search.js');
const main=read('assets/main.js');
const mainStart=main.indexOf("document.addEventListener('DOMContentLoaded', function () {",main.indexOf('// --- v2: search tabs'));
const mainEnd=main.indexOf(' // Currency converter.',mainStart);
assert(mainStart>=0&&mainEnd>mainStart);
function execute(mode,lang,q){
 let opened=[],listener,ready,tabClick;
 const input={value:q},form={addEventListener:(ev,cb)=>{if(ev==='submit')listener=cb;}};
 const tab={classList:{add(){},remove(){}},getAttribute:()=> 'activities',addEventListener:(ev,cb)=>{tabClick=cb;}};
 const doc={documentElement:{lang},addEventListener:(ev,cb)=>{if(ev==='DOMContentLoaded')ready=cb;},querySelectorAll:()=>[tab],getElementById:(id)=>id==='search-form'||id==='act-search'?form:id==='as-q'||id==='search-dest'?input:id==='search-date'||id==='search-return'?{value:''}:null};
 const ctx=vm.createContext({document:doc});ctx.window=ctx;ctx.open=(url)=>{if(url==='about:blank')return {set location(v){opened.push(v);}};opened.push(url);return null;};
 vm.runInContext(world,ctx);
 if(mode==='home'){vm.runInContext(main.slice(mainStart,mainEnd)+'\n});',ctx);ready();tabClick();}
 else {let html=read(lang==='en'?'en/activities.html':'activities.html'),a=html.indexOf("document.getElementById('act-search').addEventListener('submit'"),b=html.indexOf('var grid=',a);assert(a>=0&&b>a);vm.runInContext(html.slice(a,b),ctx);}
 listener({preventDefault(){}});assert.equal(opened.length,1);return opened[0];
}
const exact={tbilisi:'uGjTlmxH',baku:'XbcVmLcx',maldives:'eqnKshg5',bali:'ihBORcZO',bangkok:'P7mnzdT8',istanbul:'SbBqlWdd',cairo:'iKaDGx3s'};
const generic='uxYAWJmm';const cases=[
 ['Tbilisi','tbilisi'],['Baku','baku'],['Maldives','maldives'],['Bali','bali'],['Bangkok','bangkok'],['Istanbul','istanbul'],['Cairo','cairo'],
 ['تبليسي','tbilisi'],['باكو','baku'],['المالديف','maldives'],['بالي','bali'],['بانكوك','bangkok'],['إسطنبول','istanbul'],['القاهرة','cairo'],
 ['تَبْلِيسِي','tbilisi'],['اسطنبول','istanbul'],['بـالي','bali'],['أنشطة في القاهرة','cairo'],['Tbilisi day tours','tbilisi'],['Tbilisi, Georgia (TBS)','tbilisi'],['تبليسي، جورجيا','tbilisi'],['Bali, Indonesia','bali'],['Baling',null],['Bosphorus',null],['Tbilisi or Baku',null],['تبليسي وباكو',null],['Paris',null],['',null],['Georgia','tbilisi'],['Azerbaijan','baku'],['Thailand','bangkok'],['Turkey','istanbul'],['Egypt','cairo'],['Batumi, Georgia (BUS)',null],['باتومي، جورجيا',null],['Phuket, Thailand (HKT)',null],['أنطاليا، تركيا',null],['Malé, Maldives (MLE)','maldives']];
let failed=0,passed=0;
for(let mode of ['home','activities']) for(let lang of ['ar','en']) for(let [q,key] of cases){const expected='https://klook.tpo.lu/'+(key?exact[key]:generic);const actual=execute(mode,lang,q);try{assert.equal(actual,expected);passed++;}catch(e){failed++;if(failed<=14)console.error(`${mode}/${lang} ${JSON.stringify(q)}: expected ${expected}; got ${actual}`);}}
console.log(`${root}: ${passed} pass, ${failed} fail (${passed+failed} cases)`);if(failed)process.exitCode=1;
