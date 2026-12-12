import { platform } from '@/config/legal';
import { Copyright, PolicyLinks } from '@/components/legal/PolicyLinks';
import { AGENCY_EMAIL, AGENCY_PHONE_DISPLAY, AGENCY_PHONE_HREF, startShopUrl } from '@/config/agencyContact';

export function PremiumFooter({email=AGENCY_EMAIL, demos=true}:{email?:string;demos?:boolean}) {
  return (
    <>
      <footer className="ft">
        <div className="w">
          <div className="fg">
            <div>
              <img
                className="lgo"
                style={{ height: '64px' }}
                src="/landing/storeupfront.png"
                alt="StoreUpfront"
              />
              <p>
                Direct WhatsApp storefronts for Indian businesses. QR ordering, bookings and reviews with zero
                commission.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              <div className="fl">
                <a href="#how">How It Works</a>
                {demos && <a href="#storefronts">Storefronts</a>}
                <a href="#faq">FAQ</a>
                <a href="/login">Owner Login</a>
                <a href="/signup">Create Account</a>
              </div>
            </div>
            <div>
              <h4>Contact</h4>
              <div className="fl">
                <a href={AGENCY_PHONE_HREF}>
                  <svg className="ic">
                    <use href="#ph"></use>
                  </svg>
                  {AGENCY_PHONE_DISPLAY}
                </a>
                <a href={`mailto:${email}`}>
                  <svg className="ic">
                    <use href="#ml"></use>
                  </svg>
                  {email}
                </a>
              </div>
            </div>
            <PolicyLinks/>
          </div>
          <address className="mt-6 text-sm not-italic">{platform.address}</address>
          <p className="cp"><Copyright/></p>
        </div>
      </footer>

      <a className="fw" href={startShopUrl} aria-label="Chat on WhatsApp">
        <svg className="ic">
          <use href="#wa"></use>
        </svg>
        <span>Chat with us</span>
      </a>
    </>
  );
}
