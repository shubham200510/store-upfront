import { useEffect, useState } from 'react';
import { OrderPreview } from './OrderPreview';
const walkthrough = [
  [
    '01',
    'Scan the Counter or Table QR',
    'A customer scans the standee on the table or counter: Table 04 at Roast House Cafe.',
  ],
  [
    '02',
    'Browse Without Downloading an App',
    'The digital menu opens instantly in the browser. Customers pick items and variants, like a Pepper Chicken Sandwich.',
  ],
  [
    '03',
    'Structured Order Lands on WhatsApp',
    'A neatly formatted order with table number, items and quantities glides straight into your chat.',
  ],
  [
    '04',
    'Grow Google Reviews Automatically',
    'A direct post-order review prompt helps your store rank higher in local search.',
  ],
] as const;

export function OrderWalkthrough() {
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    if (manual || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % walkthrough.length), 8000);
    return () => window.clearInterval(timer);
  }, [manual]);
  const steps = walkthrough.map(([n, t, d], i) => ({
    n,
    t,
    d,
    cls: i === step ? 'on' : i < step ? 'done' : '',
    pick: () => {
      setManual(true);
      setStep(i);
    },
  }));
  return (
    <>
      <section className="band bs1" id="how" style={{ marginTop: '96px' }}>
        <div className="w">
          <div className="hd rv">
            <div>
              <p className="k">How It Works</p>
              <h2>From a QR scan to a WhatsApp order, in four calm steps.</h2>
            </div>
            <p className="lead">
              Everything happens on the customer's own phone. No app to install and no account to create.
            </p>
          </div>
          <div className="sh rv r2">
            <div className="nrs">
              {steps.map((s) => (
                <button key={s.n} className={`nr ${s.cls}`} aria-pressed={s.cls === 'on'} onClick={s.pick}>
                  <b className="nn">{s.n}</b>
                  <span>
                    <strong>{s.t}</strong>
                    <em>{s.d}</em>
                  </span>
                  <span className="nb">
                    <i></i>
                  </span>
                </button>
              ))}
            </div>
            <OrderPreview step={step} />
          </div>
        </div>
      </section>
    </>
  );
}
