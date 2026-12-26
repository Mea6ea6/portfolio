// Small DOM helpers shared by several modules.

/** querySelector that throws a clear error when the element is missing (the markup and the code must agree). */
export const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T => {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
};

/** Escape text before putting it into innerHTML. Every dynamic string goes through this. */
export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

/** Escape text and turn **key phrase** into <strong>: used for the About paragraphs (the text is ours, the escaping keeps it safe). */
export const rich = (s: string): string => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
