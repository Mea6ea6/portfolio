// A glass bar of buttons/links with a moving "drop" under the active one (same idea as the wishlist filters).
import { calm } from "./utils";

export interface Pill {
  select(index: number, animate?: boolean): void;
  /** No item is active (the reader is above the first section). */
  clear(): void;
  items: HTMLElement[];
  refresh(): void;
}

/** `bar` is the scrollable row; `box` is its glass wrapper that shows edge shadows. */
export function setupPill(
  bar: HTMLElement,
  box: HTMLElement,
  items: HTMLElement[],
  onSelect: (index: number, item: HTMLElement) => void,
  activeAttr: "aria-pressed" | "aria-current",
): Pill {
  const pill = document.createElement("span");
  pill.className = "pill";
  pill.setAttribute("aria-hidden", "true");
  bar.prepend(pill);
  let active = items.findIndex((i) => i.classList.contains("active"));
  if (active < 0) active = 0;

  const place = (el: HTMLElement) => ({ left: `${el.offsetLeft}px`, width: `${el.offsetWidth}px` });

  /** A drop under the chosen button; when there is an old button, the drop flows from it. */
  function movePill(from: HTMLElement | null, to: HTMLElement): void {
    Object.assign(pill.style, place(to));
    if (!from || from === to || calm()) return;
    const left = Math.min(from.offsetLeft, to.offsetLeft);
    const right = Math.max(from.offsetLeft + from.offsetWidth, to.offsetLeft + to.offsetWidth);
    pill.animate([
      { ...place(from), transform: "scaleY(1)" },
      { left: `${left}px`, width: `${right - left}px`, transform: "scaleY(.7)", offset: 0.4 },
      { ...place(to), transform: "scaleY(1.12)", offset: 0.8 },
      { ...place(to), transform: "scaleY(1)" },
    ], { duration: 500, easing: "ease-in-out" });
  }

  const showEdges = () => {
    box.classList.toggle("more-left", bar.scrollLeft > 2);
    box.classList.toggle("more-right", bar.scrollLeft < bar.scrollWidth - bar.clientWidth - 2);
  };
  bar.addEventListener("scroll", showEdges, { passive: true });

  function mark(index: number): void {
    items.forEach((el, i) => {
      el.classList.toggle("active", i === index);
      if (i === index) el.setAttribute(activeAttr, "true");
      else if (activeAttr === "aria-current") el.removeAttribute("aria-current");
      else el.setAttribute("aria-pressed", "false");
    });
  }

  function clear(): void {
    bar.classList.add("idle");
    items.forEach((el) => { el.classList.remove("active"); el.removeAttribute("aria-current"); if (activeAttr === "aria-pressed") el.setAttribute("aria-pressed", "false"); });
  }

  function select(index: number, animate = true): void {
    const to = items[index];
    if (!to) return;
    bar.classList.remove("idle");
    const from = animate ? items[active] ?? null : null;
    active = index;
    mark(index);
    movePill(from, to);
    // Scroll the row so the chosen item is in the middle
    bar.scrollTo({ left: to.offsetLeft - (bar.clientWidth - to.offsetWidth) / 2, behavior: calm() ? "auto" : "smooth" });
  }

  items.forEach((el, i) => el.addEventListener("click", () => { select(i); onSelect(i, el); }));

  const refresh = () => { const a = items[active]; if (a) movePill(null, a); showEdges(); };
  mark(active);
  window.addEventListener("resize", refresh);
  document.fonts.ready.then(refresh);
  refresh();
  return { select, clear, items, refresh };
}
