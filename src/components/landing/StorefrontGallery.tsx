import { useState } from 'react';
import { landingDemos, showcaseFilters } from './landingContent';
import type { ShowcaseFilter } from './landingContent';

export function StorefrontGallery() {
  const [filter, setFilter] = useState<ShowcaseFilter>('All 15');
  const flts = showcaseFilters.map((name) => ({
    name: name === 'All 15' ? 'All (' + landingDemos.length + ')' : name,
    cls: filter === name ? 'on' : '',
    pick: () => setFilter(name),
  }));
  const shown = landingDemos
    .filter((demo) => filter === 'All 15' || demo.filters.some((value) => value === filter))
    .map((demo) => ({
      cat: demo.label,
      name: demo.business.name,
      line: demo.feature,
      href: '/' + demo.business.slug,
      photo: '/landing/categories/' + demo.business.slug + '.webp',
    }));
  return (
    <>
      <section className="band" id="storefronts">
        <div className="w">
          <div className="hd rv">
            <div>
              <p className="k">Storefronts</p>
              <h2>Explore Live Storefronts</h2>
            </div>
            <p className="lead">
              Fifteen ready formats. Open any storefront to see how it works for that kind of business.
            </p>
          </div>
          <div className="tbs rv">
            {flts.map((f) => (
              <button key={f.name} className={`tb ${f.cls}`} aria-pressed={f.cls === 'on'} onClick={f.pick}>
                {f.name}
              </button>
            ))}
          </div>
          <div className="sg">
            {shown.map((c) => (
              <div key={c.href} className="cd">
                <img
                  className="category-cover"
                  src={c.photo}
                  alt=""
                  width={720}
                  height={405}
                  loading="lazy"
                  decoding="async"
                />
                <div className="category-details">
                  <div className="top">
                    <span className="pill">{c.cat}</span>
                    <i className="dot"></i>
                  </div>
                  <h3>{c.name}</h3>
                  <p>{c.line}</p>
                  <a className="vs" href={c.href}>
                    View Store ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
