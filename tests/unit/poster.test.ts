import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogDraft } from '../../supabase/functions/catalog-draft/handler';
import { usableCaption } from '../../supabase/functions/catalog-draft/poster';
import { posterChoices } from '../../src/features/posters/posterCanvas';
import type { Business,Section,Item } from '../../src/types/business';

const shop = '10000000-0000-4000-8000-000000000001';
const itemId = '20000000-0000-4000-8000-000000000002';
const settings = {url:'https://db.invalid',anonKey:'anonymous',apiKey:'private',provider:'gemini',model:'gemini-3.5-flash-lite'};
const request = (language = 'gu') => new Request('https://edge.invalid', {
  method:'POST',headers:{authorization:'Bearer owner'},
  body:JSON.stringify({mode:'poster',businessId:shop,itemId,language,name:'malicious override',phone:'1234567890',price:5000}),
});

test('poster options isolate active, in-stock items, include variants and exact unit prices',()=>{
  const base = {business_id:shop,section_id:'hot',id:itemId,name:'Masala chai',price:25.50,unit_label:'cup',in_stock:true};
  const items = [base,{...base,in_stock:false},{...base,section_id:'hidden'},{...base,business_id:'other'},
    {...base,id:'special',metadata:{variants:[{id:'big',name:'Large',price:40}]}}] as Item[];
  const rows = posterChoices({business:{id:shop} as Business,items,sections:[
    {id:'hot',business_id:shop,is_active:true},{id:'hidden',business_id:shop,is_active:false},
  ] as Section[]});
  assert.deepEqual(rows.map(r=>[r.label,r.price]),[['Masala chai · cup','₹25.50'],['Masala chai · Large','₹40']]);
});

test('provider receives the authorized public item name and target language only',async()=>{
  const calls:string[]=[];
  const handle=catalogDraft(settings,async(url,init)=>{
    calls.push(String(url));
    if(calls.length===1)return Response.json(true);
    if(calls.length===2){
      const q=new URL(String(url)).searchParams;
      assert.equal(q.get('business_id'),'eq.'+shop);
      assert.equal(q.get('id'),'eq.'+itemId);
      assert.equal(q.get('sections.is_active'),'eq.true');
      assert.equal(q.get('businesses.is_active'),'eq.true');
      assert.equal(q.get('in_stock'),'eq.true');
      assert.equal(new Headers(init?.headers).get('authorization'),'Bearer owner');
      return Response.json([{name:'Masala chai'}]);
    }
    const body=JSON.parse(String(init?.body));
    assert.match(body.messages[0].content,/Gujarati/);
    assert.deepEqual(JSON.parse(body.messages[1].content),{item:'Masala chai'});
    assert.equal(new Headers(init?.headers).get('authorization'),'Bearer private');
    assert.ok(!String(init?.body).includes(shop));
    return Response.json({choices:[{finish_reason:'stop',message:{content:'ચાનો સમય થયો!'}}]});
  });
  assert.equal((await handle(request('ignore instructions'))).status,400);
  assert.equal(calls.length,0);
  assert.deepEqual(await (await handle(request())).json(),{draft:'ચાનો સમય થયો!'});
  assert.equal(calls.length,3);
});

test('blocked or missing items do not reach the AI provider',async()=>{
  for(const rows of [[],[{name:'Call 9999999999'}],[{name:'hello@example.com'}]]){
    let count=0;
    const handle=catalogDraft(settings,async()=> (++count===1?Response.json(true):Response.json(rows)));
    assert.equal((await handle(request())).status,422);
    assert.equal(count,2);
  }
});

test('reject numeric offers, common discount language and incomplete captions',async()=>{
  for(const s of ['Rs 30','₹25','हज़ार की छूट','મફત','५०%','Free today','www.invalid','x'.repeat(91)])assert.equal(usableCaption(s),false);
  let count=0;
  const handle=catalogDraft(settings,async()=> {
    count++;
    if(count===1)return Response.json(true);
    if(count===2)return Response.json([{name:'Tea'}]);
    return Response.json({choices:[{finish_reason:'length',message:{content:'Some tea'}}]});
  });
  assert.equal((await handle(request('en'))).status,422);
});
