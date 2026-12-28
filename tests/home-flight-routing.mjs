// Offline. Run with node tests/home-flight-routing.mjs from the repository root.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]||path.join(import.meta.dirname,'..'));
const read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const main=read('assets/main.js'), world=read('assets/world-search.js');
const start=main.indexOf('// --- v2: search tabs'), end=main.indexOf('// --- v3:',start);
assert.ok(start>=0 && end>start);
const marker='743296.Zze62fdd80fa6043d88efd8c6-743296';
const results=code=>'https://www.aviasales.com/search/'+code+'?marker='+marker;
const prefill='https://www.aviasales.com/?params=DXBTBS1&marker='+marker;
let count=0;

async function check(lang,depart,back,expected,options={}){
  const calls=[],ready=[];
  let submit,attempts=0,opened=0,closed=0,notice;
  const form={addEventListener(type,fn){if(type==='submit')submit=fn;},
    insertAdjacentElement(where,node){notice=node;},reportValidity(){}};
  const element=(id='',value='')=>({
    id,value,form,dataset:{},textContent:'',setAttribute(){},addEventListener(){},focus(){},
    setCustomValidity(msg){this.error=msg;},get validity(){return {valid:!this.error};},
    append(...items){this.textContent+=items.map(x=>x.textContent||x).join('');}
  });
  const ids={'search-form':form,'search-date':element('search-date',depart),
    'search-return':element('search-return',back),
    'search-from':element('search-from',options.from??'DXB'),
    'search-dest':element('search-dest',options.to??'TBS')};
  const doc={documentElement:{lang},getElementById:id=>ids[id],createElement:()=>element(),
    querySelectorAll:()=>[],querySelector:sel=>sel.includes('#search-date')?ids['search-date']:null,
    addEventListener(type,fn){if(type==='DOMContentLoaded')ready.push(fn);}};
  // Midnight in the user's calendar, even where UTC still shows yesterday.
  class Clock extends Date {
    constructor(...args){super(...(args.length?args:(options.now||[2026,11,28,0,15])));}
  }
  const ctx=vm.createContext({document:doc,location:{pathname:lang==='ar'?'/':'/en/'},Date:Clock,
    addEventListener(){},fetch:async()=>({ok:true,json:async()=>[]}),
    open(url){
      if(url!=='about:blank'){calls.push(url);return null;}
      attempts++;
      if(options.blocked)return null;
      opened++;
      return {set location(url){calls.push(url);},close(){closed++;}};
    }});
  ctx.window=ctx;
  vm.runInContext(world,ctx);
  ready.length=0; // No dropdown DOM needed for the real resolver.
  if('resolve' in options)ctx.SAFRA_RESOLVE_CODE=options.resolve;
  vm.runInContext(main.slice(start,end),ctx);
  ready.forEach(fn=>fn());
  submit({preventDefault(){}});
  await new Promise(setImmediate);
  const label=[lang,depart,back,options.to].join(' ');
  assert.deepEqual(calls,expected?[expected]:[],label);
  if(!expected){
    assert.equal(opened,closed,label);
    assert.match(notice.textContent,lang==='ar'?/[ء-ي]/:/[A-Za-z]/,label);
  }else if(depart){
    assert.match(notice.textContent,lang==='ar'?/السنة/:/year/,label);
    if(back)assert.match(notice.textContent,lang==='ar'?/العودة/:/Return/,label);
  }
  if(options.invalidDate)assert.equal(attempts,0,label);
  count++;
}

for(const lang of ['ar','en']){
  const jan='2027-01-15',sun='2027-01-17';
  await check(lang,jan,sun,results('DXB1501TBS17011'));
  await check(lang,jan,'2027-01-18',results('DXB1501TBS18011'),{blocked:true});
  await check(lang,jan,'',results('DXB1501TBS1'));
  await check(lang,'','',prefill);
  await check(lang,'2026-12-31','2027-01-03',results('DXB3112TBS03011'));
  await check(lang,jan,jan,results('DXB1501TBS15011'));
  await check(lang,'2026-12-28','2027-12-27',results('DXB2812TBS27121'));
  await check(lang,jan,sun,results('SHJ1501TBS17011'),{from:'shj',to:'تبليسي (TBS)'});
  const leapClock={now:[2027,11,31,23,45]};
  await check(lang,'2028-02-29','2028-03-01',results('DXB2902TBS01031'),leapClock);
  await check(lang,'2027-12-31','2028-12-31',null,{...leapClock,invalidDate:true});
  await check(lang,'2028-02-29','2029-02-28',results('DXB2902TBS28021'),{now:[2028,1,29,0,15]});
  await check(lang,'2028-02-29','2029-03-01',null,{now:[2028,1,29,0,15],invalidDate:true});
  for(const [out,ret] of [['',sun],[sun,jan],[jan,'2027-02-29'],[jan,'2027-04-31'],
    [jan,'2027-01-17T12:00:00Z'],[jan,'2027-1-17'],[jan,' 2027-01-17'],
    ['2027-02-29',''],['on '+jan,sun],[jan,'2027-01-17\n'],[jan,'10000-01-01'],['2026-12-27',sun],['2027-12-28',''],
    [jan,'2027-12-28'],[jan,'2028-01-17'],['2028-01-15','2028-01-17']]){
    await check(lang,out,ret,null,{invalidDate:true});
  }
  for(const options of [{from:''},{to:'Unmatched place'},{to:'dxb'},
    {from:'Unknown city'},{to:'Unmatched place',blocked:true},
    {resolve:null},{resolve:async()=>{throw Error('offline');}},
    {resolve:async input=>input.id==='search-from'?'DXB':'TBS?marker=other'}]){
    await check(lang,jan,sun,null,options);
  }
}
console.log('Homepage flight routing passed ('+count+' cases)');
