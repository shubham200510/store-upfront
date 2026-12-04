export function OrderPreview({ step }: { step: number }) {
  const stars = [1.2, 1.9, 2.6, 3.3, 4].map((delay) => ({ d: delay + 's' }));
  return (
    <div className="phw">
      <div className="ph">
        <div className="sc">
          <div className={`sx ${step === 0 ? 'on' : ''}`}>
            <p className="sk a1">Table 04</p>
            <b className="st a1">Roast House Cafe</b>
            <div className="qr a2">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <g fill="none" stroke="#111214" strokeWidth="5">
                  <rect x="2.5" y="2.5" width="29" height="29" rx="4"></rect>
                  <rect x="68.5" y="2.5" width="29" height="29" rx="4"></rect>
                  <rect x="2.5" y="68.5" width="29" height="29" rx="4"></rect>
                </g>
                <g fill="#111214">
                  <rect x="12" y="12" width="10" height="10"></rect>
                  <rect x="78" y="12" width="10" height="10"></rect>
                  <rect x="12" y="78" width="10" height="10"></rect>
                  <rect x="44" y="4" width="8" height="8"></rect>
                  <rect x="56" y="16" width="8" height="8"></rect>
                  <rect x="44" y="28" width="8" height="8"></rect>
                  <rect x="4" y="44" width="8" height="8"></rect>
                  <rect x="20" y="48" width="8" height="8"></rect>
                  <rect x="40" y="44" width="16" height="8"></rect>
                  <rect x="60" y="44" width="8" height="16"></rect>
                  <rect x="80" y="48" width="16" height="8"></rect>
                  <rect x="44" y="64" width="8" height="16"></rect>
                  <rect x="68" y="68" width="8" height="8"></rect>
                  <rect x="84" y="72" width="12" height="8"></rect>
                  <rect x="56" y="86" width="12" height="8"></rect>
                  <rect x="80" y="88" width="16" height="8"></rect>
                </g>
              </svg>
              <i className="sl"></i>
            </div>
            <p className="hint a3">Point your camera at the code</p>
            <p className="chip a5">Opening menu…</p>
          </div>
          <div className={`sx ${step === 1 ? 'on' : ''}`}>
            <p className="sk a1">Roast House Cafe · Table 04</p>
            <b className="st a1">Menu</b>
            <div className="mi a2">
              <b>Pepper Chicken Sandwich</b>
              <span className="qn">
                <u className="q1">×1</u>
                <u className="q2">×2</u>
              </span>
            </div>
            <div className="vr a3">
              <u className="vp">Regular</u>
              <u className="vp t">Large</u>
            </div>
            <div className="mi a4">
              <b>Cold Coffee</b>
              <span>Add</span>
            </div>
            <div className="mi a4">
              <b>Brownie Sundae</b>
              <span>Add</span>
            </div>
            <div className="cart a5">
              <svg className="ic">
                <use href="#wa"></use>
              </svg>
              Send order on WhatsApp
            </div>
          </div>
          <div className={`sx wc ${step === 2 ? 'on' : ''}`}>
            <div className="wh a1">
              <i className="av"></i>
              <div>
                <b>Roast House Cafe</b>
                <span>online</span>
              </div>
            </div>
            <div className="cx">
              <div className="bu me gl">
                <b>New Order · Table 04</b>2 × Pepper Chicken Sandwich (Large)
                <br />1 × Cold Coffee
                <br />
                Total: settled at the counter
                <div className="tm">
                  12:41<span className="tick">✓✓</span>
                </div>
              </div>
              <div className="rp">
                <div className="dots">
                  <i></i>
                  <i></i>
                  <i></i>
                </div>
                <div className="bu a6">Order received. It will be ready shortly.</div>
              </div>
            </div>
          </div>
          <div className={`sx ${step === 3 ? 'on' : ''}`}>
            <p className="sk a1">Order sent</p>
            <b className="st a1">Thanks for visiting Roast House Cafe</b>
            <div className="rcd a2">
              <p>How was your experience?</p>
              <div className="strs">
                {stars.map((r) => (
                  <svg
                    key={r.d}
                    className="sr"
                    style={{ animationDelay: r.d }}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"></path>
                  </svg>
                ))}
              </div>
            </div>
            <div className="cart gb a5">Post your review on Google</div>
          </div>
        </div>
      </div>
    </div>
  );
}
