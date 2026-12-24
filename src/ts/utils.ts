// Small helpers shared by several modules.
export const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T => {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
};

/** "Reduce motion" in the system settings: animations are skipped when it is on. */
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
export const calm = () => reduceMotion.matches;

/** Browser storage. If it is unavailable we simply do not remember anything. */
export const load = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};
export const save = (key: string, value: string): void => {
  try { localStorage.setItem(key, value); } catch { /* storage is blocked: nothing to do */ }
};

/** Escape text and turn **key phrase** into <strong>: used for the About paragraphs (the text is ours, the escaping keeps it safe). */
export const rich = (s: string): string => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

/** Escape text before putting it into innerHTML. */
export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
