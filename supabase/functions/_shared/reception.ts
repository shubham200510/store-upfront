// Small nearest-example classifier. No WhatsApp message leaves the handler for inference.
const examples = {
  hours: 'open|closed|opening hours|when do you close|shop timings|what time do you open|kitne baje khulte ho|kab khulega|aaj khula hai|समय|कब खुलता है|ક્યારે ખુલશે',
  address: 'location|directions|address please|where are you located|send location|shop kaha hai|kahan hai|पता|कहाँ है|સરનામું',
  menu: 'menu|price list|services|catalog|catalogue|products|what do you sell|rate list|menu bhejo|मेन्यू|મેનુ',
  rewards: 'loyalty|my points|my stamps|rewards|reward balance|kitne points hai|पॉइंट्स|સ્ટેમ્પ',
  booking: 'book|appointment|how to book|booking|slot|reserve a table|token|अपॉइंटमेंट|ટોકન',
  review: 'review|write a review|google review|feedback|give feedback|रिव्यू|રિવ્યુ',
  hello: 'hello|hey|hi|namaste|help|नमस्ते|નમસ્તે',
};
type Topic = keyof typeof examples;
function normal(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim();
}
function features(text:string) {
  const set = new Set<string>();
  for (const word of normal(text).split(' ').filter(Boolean)) {
    const padded = '^'+word+'$';
    for(let i=0;i<=padded.length-3;i++) set.add(padded.slice(i,i+3));
  }
  return set;
}
const samples = (Object.keys(examples) as Topic[]).flatMap(topic =>
  examples[topic].split('|').map(text => ({topic, vector:features(text)})));
export function classify(text:string):Topic|'staff' {
  const input=features(text);
  let best=0.59, label:Topic|'staff'='staff';
  for(const {topic,vector} of samples) {
    let common=0;
    for(const token of vector) if(input.has(token)) common++;
    const score=common/Math.sqrt(input.size*vector.size);
    if(score>best){ best=score; label=topic; }
  }
  return label;
}
export type Facts = {
  name:string; slug:string; address:string; call:string|null; category:string;
  hours:Record<string,{open:string;close:string}|null>|null;
  items:{name:string;price:number;unit?:string|null;available:boolean;variants:boolean}[];
  goal:number;balance:number|null;reward:string;earning:boolean;
};
export function answer(shop:Facts, input:string,origin:string) {
  const url=origin+'/'+encodeURIComponent(shop.slug);
  const text=normal(input);
  const phone=shop.call?.replace(/[^\d+]/g,'');
  const help=()=>({help:true,text:shop.name+' · Automated assistant\nA team member is needed for this. I’ve flagged your chat for the shop.'+
    (phone?' You can also call '+phone+'.':'')+'\n'+url});
  const say=(s:string)=>({help:false,text:shop.name+' · Automated assistant\n'+s+'\n'+url+'\nReply HUMAN for staff.'});
  if(!text||input.length>240||/\b(human|owner|agent|staff|manager|call me|emergency|urgent|pain|prescription|doctor|dose|refund|return|complaint|problem|payment|paid|cancel|order status|confirm|support|otp|upi|stop)\b|मालिक|शिकायत|માલિક|ફરિયાદ/.test(text)) return help();
  const topic=classify(text);
  if(topic==='hours') {
    const days=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
    const times=days.flatMap(d=>{
      const slot=shop.hours?.[d];
      return slot===undefined?[]:[d.slice(0,3).toUpperCase()+' '+(slot?slot.open+'–'+slot.close:'Closed')];
    });
    return times.length?say('Regular hours (IST)\n'+times.join('\n')):help();
  }
  if(topic==='address')return shop.address?say(shop.address):help();
  if(topic==='rewards')return say(shop.balance!==null?
    shop.balance+' stamps · '+shop.goal+' per reward · '+shop.reward+'. Redeem at the counter.'+(shop.earning?'':' New stamps paused.'):
    shop.earning?'Ask the shop to join. One stamp per eligible completed order. '+shop.goal+' stamps for '+shop.reward+'.':'No active stamp card found.');
  if(topic==='review') return say('Use “Rate us on Google” on the shop page if available. What did you try? What worked or could improve? Please share only your own experience.');
  if(topic==='booking')return say('Check the shop page for booking or queue options. This message does not reserve a slot.');
  if(topic==='hello')return say('Ask for the menu, hours, location or rewards. For bookings, open the shop page.');
  if(topic==='menu')return say('See the latest listings and prices on the shop page.');
  if(['clinic','chemist','bar'].includes(shop.category))return help();
  const match=shop.items.filter(i=>{
    const name=normal(i.name);
    return name.length>=2&&(' '+text+' ').includes(' '+name+' ');
  }).sort((a,b)=>b.name.length-a.name.length)[0];
  if(!match)return help();
  return say(match.name+' · '+(!match.available?'Out of stock':match.variants?'See options and prices in the catalog':
    '₹'+match.price+(match.unit?' / '+match.unit:''))+'\nCheck availability before ordering.');
}
