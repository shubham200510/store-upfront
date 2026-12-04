// The SDK uses storage for both sessions and pending redirect transactions.
export function createAuthStorage(projectUrl: string) {
  const projectKey = 'sb-' + new URL(projectUrl).hostname.split('.')[0] + '-auth-token';
  const storageKey = projectKey + '-' + crypto.randomUUID();
  const session = new Map<string, string>();
  // Remove credentials persisted by earlier releases without touching other apps.
  localStorage.removeItem(projectKey);
  localStorage.removeItem(projectKey + '-user');

  function verifierKey(key: string) {
    if (key.startsWith(storageKey) && key.endsWith('-code-verifier')) {
      return projectKey + key.slice(storageKey.length);
    }
    return null;
  }

  return {
    storageKey,
    storage: {
      getItem(key: string) {
        const verifier = verifierKey(key);
        return verifier ? localStorage.getItem(verifier) : session.get(key) ?? null;
      },
      setItem(key: string, value: string) {
        const verifier = verifierKey(key);
        if (verifier) localStorage.setItem(verifier, value);
        else session.set(key, value);
      },
      removeItem(key: string) {
        const verifier = verifierKey(key);
        if (verifier) localStorage.removeItem(verifier);
        else session.delete(key);
      },
    },
  };
}
