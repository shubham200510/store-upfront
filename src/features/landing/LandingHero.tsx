import { startShopUrl } from '@/config/agencyContact';

export function LandingHero({demos=true,pricing=false}:{demos?:boolean;pricing?:boolean}) {
  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <symbol
            id="wa"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-4A8 8 0 1 1 20 12z"></path>
            <path d="M9 9.5c.3 2 2.5 4.2 5 5l1.2-1.2-1.8-1-.8.7c-.8-.4-1.5-1.1-1.9-1.9l.7-.8-1-1.8z"></path>
          </symbol>
          <symbol
            id="ph"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"></path>
          </symbol>
          <symbol
            id="ml"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="2"></rect>
            <path d="M3 7l9 6 9-6"></path>
          </symbol>
        </defs>
      </svg>

      <header className="n">
        <div className="w">
          <a href="#top">
            <img className="lgo" src="/landing/storeupfront.png" alt="StoreUpfront" />
          </a>
          <nav className="nl" aria-label="Primary">
            <a href="#how">How It Works</a>
            {demos && <a href="#storefronts">Storefronts</a>}
            {pricing && <a href="#pricing">Pricing</a>}
            <a href="#faq">FAQ</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="nx">
            <a className="ol" href="/login">
              Owner Login
            </a>
            <a className="b b1 sm" href={startShopUrl}>
              <svg className="ic">
                <use href="#wa"></use>
              </svg>
              Get in Touch
            </a>
          </div>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="w hg">
          <div>
            <span className="pl hi">
              <i className="dot"></i>0% Commission · Built for Indian Businesses
            </span>
            <h1 className="hi d1">
              Turn Every Store Visit Into a <span className="ac">Direct WhatsApp Order.</span>
            </h1>
            <p className="sub hi d2">
              QR menus, instant bookings and direct Google reviews, all run from one mobile owner panel. Every
              order lands on your WhatsApp with zero middleman commission.
            </p>
            <div className="bt hi d3">
              <a className="b b1" href={startShopUrl}>
                <svg className="ic">
                  <use href="#wa"></use>
                </svg>
                Chat on WhatsApp
              </a>
              {demos && <a className="b b2" href="#storefronts">
                Explore Storefronts
              </a>}
            </div>
          </div>
          <div className="hv hi d4" aria-hidden="true">
            <div className="hc hc1">
              <p className="m">New order · Table 04</p>
              <h4>Roast House Cafe</h4>
              <ul>
                <li>
                  <b>2 ×</b>Pepper Chicken Sandwich (Large)
                </li>
                <li>
                  <b>1 ×</b>Cold Coffee
                </li>
              </ul>
              <p className="ok">
                <span>Delivered to WhatsApp</span>
                <b>✓✓</b>
              </p>
            </div>
            <div className="hc hc2">
              <p className="m">QR scans · 30 days</p>
              <div className="bars">
                <i style={{ height: '35%' }}></i>
                <i style={{ height: '55%' }}></i>
                <i style={{ height: '42%' }}></i>
                <i style={{ height: '72%' }}></i>
                <i style={{ height: '60%' }}></i>
                <i style={{ height: '88%' }}></i>
                <i style={{ height: '100%' }}></i>
              </div>
            </div>
            <div className="hc hc3">
              <p className="m">Google review</p>
              <p className="stars">★★★★★</p>
              <p>Prompt sent after every order</p>
            </div>
          </div>
        </div>
      </section>

      <section className="w stt">
        <div className="stg">
          <div className="sti rv">
            <b className="num">
              0<small>%</small>
            </b>
            <span>Platform commission on every order</span>
          </div>
          <div className="sti rv r2">
            <b className="num">
              <i className="cn"></i>
            </b>
            <span>Industry-ready storefront formats</span>
          </div>
          <div className="sti rv r3">
            <b className="num">1</b>
            <span>Mobile owner panel to run it all</span>
          </div>
        </div>
      </section>
    </>
  );
}
