import {answer,type Facts} from '../_shared/reception.ts';

export async function respond(
  event:{sender:string;from:string;id:string;text:string;stamp:number},
  settings:{origin?:string;version:string},
  rpc:(name:string,args:Record<string,unknown>)=>Promise<unknown>,
  request:typeof fetch,
){
  const {sender,from,id,text,stamp}=event;
  const {origin,version}=settings;
  if(!origin||!/^https:\/\/[a-z0-9.-]+$/i.test(origin)||!/^v\d+\.\d+$/.test(version)||
    !/^\d{5,30}$/.test(sender)||!/^\d{8,15}$/.test(from)||!id||stamp<Date.now()-900000||stamp>Date.now()+60000)return;
  const row=await rpc('care_claim',{p_sender:sender,p_phone:from,p_id:id,p_time:new Date(stamp).toISOString()}) as
    (Facts & {secret:string;shop:string})|null;
  if(!row?.secret||!row.shop)return;
  let state='failed';
  try{
    const reply=answer(row,text,origin);
    const result=await request('https://graph.facebook.com/'+version+'/'+sender+'/messages',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),
      headers:{Authorization:'Bearer '+row.secret,'Content-Type':'application/json'},
      body:JSON.stringify({messaging_product:'whatsapp',to:from,type:'text',
        context:{message_id:id},text:{body:reply.text.slice(0,4000),preview_url:false}}),
    });
    if(result.ok && (await result.json())?.messages?.[0]?.id) state=reply.help?'help':'sent';
  }catch{ /* An ambiguous send needs a human check, never a blind retry. */ }
  await rpc('care_result',{p_shop:row.shop,p_id:id,p_state:state});
}
