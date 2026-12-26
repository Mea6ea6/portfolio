// Browser storage. If it is unavailable we simply do not remember anything.
export const load = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};
export const save = (key: string, value: string): void => {
  try { localStorage.setItem(key, value); } catch { /* storage is blocked: nothing to do */ }
};
