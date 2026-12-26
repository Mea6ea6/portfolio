// Sections and blocks fade in one after another while the page is scrolled (IntersectionObserver).
import { calm } from "../core/motion";

const observer: IntersectionObserver | null =
  !calm() && "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          observer?.unobserve(e.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 })
    : null;

/** Elements that appear on scroll. Everything else is visible at once. */
const SELECTOR = "section > h2, section > .sub, .subtitle, .feature, #filtersBox, .tree li, #docList .card, #skillList li, .panel";

/** Marks the matching elements and starts watching them. `instant` skips the animation (language switch). */
export function reveal(root: ParentNode = document, instant = false): void {
  root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
    if (el.classList.contains("in")) return;
    el.classList.add("reveal");
    if (instant || !observer) el.classList.add("in");
    else observer.observe(el);
  });
}

/** Cards of the project grid get a small stagger by their index. */
export function revealCards(box: HTMLElement): void {
  [...box.children].forEach((c, i) => {
    const el = c as HTMLElement;
    el.classList.add("reveal");
    el.style.setProperty("--d", `${Math.min(i % 4, 3) * 70}ms`);
    if (!observer) el.classList.add("in");
    else observer.observe(el);
  });
}

/** Infinite animations (the pulsing "now" node) run only while they are on screen. */
export function pauseOffscreen(): void {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("live", e.isIntersecting)));
  document.querySelectorAll(".tree .now").forEach((el) => io.observe(el));
}
