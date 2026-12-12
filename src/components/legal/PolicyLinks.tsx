import { Link, useParams } from 'react-router-dom';
import { policies, policyUrl, platform, brand, supportEmail } from '@/config/legal';
import { CookieSettings } from './CookieControls';
import type { Business } from '@/types/business';

export function PolicyLinks({slug, current}:{slug?:string; current?:string}){
  return <nav aria-label="Legal & Policies" className="su-policy-links">
    <h4>Legal &amp; Policies</h4>
    {policies.map(p=><Link key={p.path} to={policyUrl(p.path,slug)} aria-current={current===p.path?'page':undefined}>
      {p.title}
    </Link>)}
    {!current&&<CookieSettings/>}
  </nav>;
}

export function Copyright(){
  return <span>© 2026 {platform.legalName}. All rights reserved.</span>;
}

export function StorePolicyFooter({business}:{business:Business}){
  return <footer className="su-shop-legal">
    <div>
      <p className="font-semibold">{business.name}</p>
      {business.address && <address>{business.address}</address>}
      <PolicyLinks slug={business.slug}/>
      <div className="su-operator">
        <p>Platform operator · {brand}</p>
        <address>{platform.address}</address>
        <a href={'mailto:'+supportEmail}>{supportEmail}</a>
        <p><Copyright/></p>
      </div>
    </div>
  </footer>;
}

export function OrderAgreement({request=false}:{request?:boolean}){
  const {slug}=useParams();
  return <p className="su-order-agreement">
    By {request?'sending this request':'placing this order'}, you agree to our{' '}
    <a href={policyUrl('terms-and-conditions',slug)} target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a>,{' '}
    <a href={policyUrl('privacy-policy',slug)} target="_blank" rel="noopener noreferrer">Privacy Policy</a>, and{' '}
    <a href={policyUrl('refund-policy',slug)} target="_blank" rel="noopener noreferrer">Return &amp; Refund Policy</a>.
  </p>;
}
