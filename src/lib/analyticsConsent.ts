type Choice = 'accepted' | 'rejected';
const key = 'storeupfront.analytics.v1';
const changed = 'storeupfront:analytics-choice';
let tabChoice: Choice | null = null;

export function analyticsChoice(): Choice | null {
  if (tabChoice) return tabChoice;
  try {
    const value = localStorage.getItem(key);
    return value === 'accepted' || value === 'rejected' ? value : null;
  } catch {
    return null;
  }
}

export function chooseAnalytics(choice: Choice) {
  try {
    localStorage.setItem(key, choice);
    tabChoice = null;
  } catch {
    tabChoice = choice;
  }
  window.dispatchEvent(new Event(changed));
}

export function subscribeToChoice(notify: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) {
      tabChoice = null;
      notify();
    }
  }
  window.addEventListener(changed, notify);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener(changed, notify);
    window.removeEventListener('storage', sync);
  };
}
