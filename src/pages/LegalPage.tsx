import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Store } from 'lucide-react';
import { platform, brand, supportEmail, supportPhone, updateDate, updated, policyUrl, type Policy } from '@/config/legal';
import { policyText } from '@/config/policyText';
import { usePageSeo } from '@/shared/hooks/usePageSeo';
import { SITE_ORIGIN } from '@/shared/lib/pageSeo';
import { slugProblem } from '@/features/storefront/reservedSlugs';
import { normalizeIndianPhone } from '@/shared/lib/whatsapp';
import { publicCatalog } from '@/data/supabase';
import { PolicyLinks, Copyright } from '@/features/legal/PolicyLinks';
import { CookieSettings } from '@/features/legal/CookieControls';
import type { Business } from '@/types/business';

type Seller = Pick<Business,'name'|'address'|'slug'|'city'|'whatsapp_number'|'phone'>;

function SellerContact({slug}:{slug:string}){
  const [seller,setSeller]=useState<Seller|null>();
  useEffect(()=>{
    const controller=new AbortController();
    async function load(){
      if(!publicCatalog){
        const { getDemoStorefront } = await import('@/data/adminApi');
        const demo=await getDemoStorefront(slug);
        return demo?.business.is_active ? demo.business : null;
      }
      const {data}=await publicCatalog.from('businesses')
        .select('name,address,slug,city,whatsapp_number,phone')
        .eq('is_active',true).eq('slug',slug).abortSignal(controller.signal).maybeSingle();
      return data;
    }
    void load().catch(()=>null).then(row=>{if(!controller.signal.aborted)setSeller(row)});
    return ()=>controller.abort();
  },[slug]);
  if(seller===undefined)return <p role="status">Loading seller details…</p>;
  if(!seller || seller.slug!==slug)return <p>Seller details are unavailable. Contact platform support below with your order reference.</p>;
  const phone=normalizeIndianPhone(seller.whatsapp_number);
  return <div className="su-seller">
    <div><small>Seller</small><h2>{seller.name}</h2>
      <address>{seller.address||seller.city}</address>
      {phone&&<a href={'https://wa.me/'+phone} rel="noreferrer" target="_blank">WhatsApp seller · +{phone}</a>}
    </div>
    <Link to={'/'+seller.slug}>Back to shop <ArrowUpRight size={15}/></Link>
  </div>;
}

function Contacts(){
  return <section className="su-contacts" aria-label="Platform contact details">
    <h2>Platform contact details</h2>
    <dl>
      <dt>Operator</dt><dd>{platform.legalName} · <a href={SITE_ORIGIN}>{brand}</a></dd>
      <dt>Registered address</dt><dd><address>{platform.address}</address></dd>
      {platform.gstin && <><dt>GSTIN</dt><dd>{platform.gstin}</dd></>}
      <dt>Customer support</dt><dd><a href={'mailto:'+supportEmail}>{supportEmail}</a><br/>
        <a href={'tel:+91'+supportPhone}>+91 {supportPhone}</a> · <a href={'https://wa.me/91'+supportPhone} target="_blank" rel="noreferrer">WhatsApp</a></dd>
      <dt>Business hours</dt><dd>{platform.hours}</dd>
      <dt>Grievance Officer</dt><dd>{platform.officer}<br/>
        <a href={'mailto:'+platform.officerEmail+'?subject=Grievance'}>{platform.officerEmail}</a><br/>
        <a href={'tel:'+platform.officerPhone.replaceAll(' ','')}>{platform.officerPhone}</a></dd>
    </dl>
  </section>;
}

function Grievance(){
  const [reference]=useState(()=> 'SU-'+Array.from(crypto.getRandomValues(new Uint8Array(6)), n=>n.toString(16).padStart(2,'0')).join('').toUpperCase());
  const query=new URLSearchParams({subject:'Grievance '+reference,
    body:'Reference: '+reference+'\nShop name: \nOrder or booking reference: \nDate: \nWhat happened: \nRequested resolution: '});
  return <div className="su-complaint">
    <strong>Complaint reference · {reference}</strong>
    <p>Keep this reference for follow-up. The button opens your email app. Complete and send the email to submit your complaint.</p>
    <a href={'mailto:'+platform.officerEmail+'?'+query.toString().replaceAll('+','%20')}>Prepare complaint email <ArrowUpRight size={16}/></a>
    <a href="https://consumerhelpline.gov.in/" target="_blank" rel="noreferrer">National Consumer Helpline <ArrowUpRight size={16}/></a>
  </div>;
}

export default function LegalPage({policy}:{policy:Policy}){
  const [params]=useSearchParams();
  const shop=params.get('shop')??'';
  const slug=shop&&!slugProblem(shop)?shop:undefined;
  const {path,title,description}=policy;
  const seo=useMemo(()=>({title:title+' | '+brand,description,url:SITE_ORIGIN+'/'+path}),[title,description,path]);
  usePageSeo(seo);
  useEffect(()=>{window.scrollTo(0,0)},[path,slug]);
  return <div className="su-law">
    <header>
      <div><Link to="/"><Store size={21}/>{brand}</Link>
        <Link to={policyUrl('contact-us',slug)}>Contact us <ArrowUpRight size={15}/></Link>
      </div>
    </header>
    <main>
      <article>
        <Link className="su-law-back" to="/"><ArrowLeft size={15}/> Home</Link>
        <h1>{title}</h1>
        <p className="su-law-date">Last Updated: <time dateTime={updateDate}>{updated}</time></p>
        {slug&&<SellerContact key={slug} slug={slug}/>}
        {path==='contact-us'&&<Contacts/>}
        {path==='cookie-policy'&&<CookieSettings/>}
        {policyText[path].map(([heading,body])=><section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
        {path==='contact-us'?<Grievance/>:<>
          <Link className="su-law-help" to={policyUrl('contact-us',slug)}>Contact us or raise a grievance <ArrowUpRight size={16}/></Link>
          <Contacts/>
        </>}
      </article>
      <PolicyLinks current={path} slug={slug}/>
    </main>
    <footer><div><Copyright/><address>{platform.address}</address><CookieSettings/></div></footer>
  </div>;
}
