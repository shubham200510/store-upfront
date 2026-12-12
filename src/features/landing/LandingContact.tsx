import { requestCallback as submitCallback } from '@/data/website';
import { publicCatalog } from '@/data/supabase';
import { useState } from 'react';
import {
  AGENCY_EMAIL,
  AGENCY_PHONE_DISPLAY,
  AGENCY_PHONE_HREF,
  startShopUrl,
  buildWhatsAppUrl,
} from '@/config/agencyContact';
import { landingDemos } from './landingContent';
const cats = landingDemos.map((demo) => demo.label);

export function LandingContact({email=AGENCY_EMAIL}:{email?:string}) {
  const [phone, setPhone] = useState('');
  const [cat, setCat] = useState<string>(cats[0]);
  const [callback,setCallback]=useState(''),[requesting,setRequesting]=useState(false);
  async function requestCallback() {
    const digits=phone.replace(/[\s-]/g,'');
    if(!/^[6-9]\d{9}$/.test(digits)){setCallback('Enter your 10-digit mobile number.');return;}
    if(!publicCatalog||requesting)return;
    setRequesting(true);
    try {
      const {error}=await submitCallback(digits, cat);
      if(error)throw error;
      setCallback('Callback requested. Our team can reach you on +91 '+digits+'.');
    }catch{setCallback('Could not save your request. Retry or message us on WhatsApp.');}
    finally{setRequesting(false);}
  }
  const fwa = buildWhatsAppUrl(
    'Hi storeupfront.com, I run a ' +
      cat +
      ' business and would like a custom setup and quote.' +
      (phone ? ' My number: +91 ' + phone : ''),
  );
  return (
    <>
      <section className="band dkb" id="contact">
        <div className="w cc rv r2">
          <div>
            <p className="k">Get in Touch</p>
            <h2>Built to Fit Your Store. Tailored to Your Needs.</h2>
            <p className="sub">
              From single-counter cafes to multi-branch showrooms, we configure your storefront around how you
              operate. Message us on WhatsApp for a custom setup and quote.
            </p>
            <div className="ct">
              <a href={AGENCY_PHONE_HREF}>
                <svg className="ic">
                  <use href="#ph"></use>
                </svg>
                {AGENCY_PHONE_DISPLAY}
              </a>
              <a href={startShopUrl}>
                <svg className="ic">
                  <use href="#wa"></use>
                </svg>
                WhatsApp us
              </a>
              <a href={`mailto:${email}`}>
                <svg className="ic">
                  <use href="#ml"></use>
                </svg>
                {email}
              </a>
            </div>
          </div>
          <div className="fm">
            <div>
              <label htmlFor="mob">Mobile Number</label>
              <div className="fld">
                <span>+91</span>
                <input
                  id="mob"
                  type="tel"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </div>
            </div>
            <div>
              <label htmlFor="cat">Business Category</label>
              <div className="fld">
                <select id="cat" value={cat} onChange={(event) => setCat(event.target.value)}>
                  {cats.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <a className="b b1" href={fwa}>
              <svg className="ic">
                <use href="#wa"></use>
              </svg>
              Get in Touch on WhatsApp
            </a>
            <small>See how we handle your details in our <a href="/privacy-policy" className="underline">Privacy Policy</a>.</small>
            {publicCatalog && <><button type="button" className="b" disabled={requesting} onClick={()=>void requestCallback()}>Request a callback</button>
            <small>By requesting a callback, you agree to a call about your shop setup.</small>
            {callback && <p role="status">{callback}</p>}</>}
          </div>
        </div>
      </section>
    </>
  );
}
