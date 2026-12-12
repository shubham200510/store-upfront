import assert from 'node:assert/strict';
import test from 'node:test';
import {createHmac} from 'node:crypto';
import {answer, type Facts} from '../../supabase/functions/_shared/reception.ts';
import {queueAlerts} from '../../supabase/functions/queue-alerts/handler.ts';
import {reviewDraft} from '../../src/features/reviews/reviewDraft.ts';

const shop:Facts={slug:'corner',name:'Corner',category:'cafe',address:'Market Road',hours:{monday:{open:'09:00',close:'17:00'}},
  items:[{name:'Masala chai',price:25,available:true,variants:false}],goal:5,reward:'Tea',balance:4,earning:true,call:null};
const reply=(query:string)=>answer(shop,query,'https://storeupfront.com');
test('Reception uses only shop facts and hands off sensitive or uncertain topics',()=>{
  assert.match(reply('when do you close?').text,/09:00–17:00/);
  assert.match(reply('shop kaha hai').text,/Market Road/);
  assert.match(reply('How much is masala chai?').text,/₹25/);
  assert.match(reply('my points').text,/4 stamps/);
  for(const question of ['HUMAN','my payment','my refund','missing transaction','cancel booking','order status'])assert.ok(reply(question).help);
  assert.ok(answer({...shop,category:'chemist'},'Masala chai','https://storeupfront.com').help);
});
test('Invalid signatures, replay, opt-out and expired messages cannot send WA replies',async()=>{
  let sends=0,claims=0;
  const env={origin:'https://storeupfront.com',version:'v23.0',service:'k',url:'https://db.test',verify:'v',appSecret:'secret',dispatch:''};
  const handle=queueAlerts(env,async(url,init)=>{
    const args=JSON.parse(String(init?.body));
    if(String(url).endsWith('care_claim')){
      assert.equal(args.p_sender,'111111');
      return Response.json(++claims===1?{...shop,secret:'fake',shop:'fixture'}:null);
    }
    if(String(url).includes('graph.facebook.com')){
      sends++;
      assert.equal(args.to,'919999999999');
      assert.match(args.text.body,/₹25/);
      return Response.json({messages:[{id:'test'}]});
    }
    return new Response(null,{status:204});
  });
  const messages=['Masala chai','STOP','REMIND invalid','old'].map((body,i)=>({id:'id'+i,type:'text',from:'919999999999',text:{body},timestamp:Date.now()/1000-(i===3?3600:0)}));
  const body=JSON.stringify({object:'whatsapp_business_account',entry:[{changes:[{value:{metadata:{phone_number_id:'111111'},messages}}]}]});
  const mac='sha256='+createHmac('sha256','secret').update(body).digest('hex');
  const post=(signature:string)=>handle(new Request('https://edge.test',{method:'POST',body,headers:{'x-hub-signature-256':signature}}));
  assert.equal((await post('wrong')).status,401);
  assert.equal((await post(mac)).status,200);
  assert.equal((await post(mac)).status,200);
  assert.equal(claims,2);
  assert.equal(sends,1);
});
test('Review notes stay intact without an AI model and local sessions close',async()=>{
  assert.deepEqual(await reviewDraft('Too slow','Long wait'),{ai:false,text:'Too slow\nLong wait'});
  let closed=false;
  const result=await reviewDraft('too slow','',{availability:async()=>'available',create:async()=>({
    prompt:async()=> 'Too slow.',destroy(){closed=true;},
  })});
  assert.equal(result.text,'Too slow.');
  assert.ok(closed&&result.ai);
});
