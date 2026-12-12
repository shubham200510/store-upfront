export type Preferences = {analytics:boolean; marketing:boolean};
export const consentKey = 'storeupfront:consent:v1';
export const consentChanged = 'storeupfront:consent-changed';
export const openSettings = 'storeupfront:cookie-settings';
export const essentialOnly: Preferences = {analytics:false,marketing:false};

export function parseConsent(raw:string|null):Preferences|null {
  try {
    const value:unknown = JSON.parse(raw ?? 'null');
    if(value && typeof value==='object' && 'analytics' in value && typeof value.analytics==='boolean'
      && 'marketing' in value && typeof value.marketing==='boolean') {
      return {analytics:value.analytics,marketing:value.marketing};
    }
  } catch { /* Missing or corrupt choices never grant permission. */ }
  return null;
}

let temporary: Preferences|null = null;
export function readConsent():Preferences|null {
  if(temporary) return temporary;
  try { return parseConsent(window.localStorage.getItem(consentKey)); }
  catch { return null; }
}
export function saveConsent(value:Preferences) {
  const next = {analytics:value.analytics === true,marketing:value.marketing === true};
  try {
    window.localStorage.setItem(consentKey,JSON.stringify(next));
    temporary=null;
  } catch {
    temporary=next;
    try { window.localStorage.removeItem(consentKey); } catch { /* Private browser. */ }
  }
  window.dispatchEvent(new Event(consentChanged));
}

export function allowed(purpose:keyof Preferences) {
  return readConsent()?.[purpose]===true;
}

// Optional integrations must run inside start, including their dynamic import.
// Return a teardown that stops future events and clears any optional identifiers.
export function whenAllowed(purpose:keyof Preferences,start:(signal:AbortSignal)=>()=>void) {
  let stop:(()=>void)|undefined;
  function sync() {
    if(allowed(purpose)) {
      if(!stop) {
        const controller=new AbortController();
        const dispose=start(controller.signal);
        stop=()=>{controller.abort();dispose()};
      }
    } else {stop?.();stop=undefined}
  }
  window.addEventListener(consentChanged,sync);
  window.addEventListener('storage',sync);
  window.addEventListener('pageshow',sync);
  sync();
  return ()=>{
    window.removeEventListener(consentChanged,sync);
    window.removeEventListener('storage',sync);
    window.removeEventListener('pageshow',sync);
    stop?.();
  };
}
