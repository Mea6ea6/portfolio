// Sticky section bar: smooth scroll on click and a scroll-spy that moves the drop.
// Above the first section nothing is active and the drop is hidden.
import { setupPill } from "../../ui/pill";
import { $ } from "../../core/dom";
import { calm } from "../../core/motion";

export function setupNav(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("#nav a")];
  const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
  let lock = false; // while we scroll because of a click, the scroll-spy waits
  let unlock = 0;

  const pill = setupPill($("#nav"), $("#navBox"), links, (i) => {
    lock = true;
    window.clearTimeout(unlock);
    unlock = window.setTimeout(() => { lock = false; spy(true); }, 900);
    targets[i]?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", links[i]?.hash ?? "#");
  }, "aria-current");
  links.forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
  pill.clear();

  let shown = -2;
  function spy(force = false): void {
    if (lock && !force) return;
    const line = window.innerHeight * 0.35;
    let found = -1;
    targets.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= line) found = i; });
    // at the very bottom the last section is current even if it is short
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) found = links.length - 1;
    if (found === shown) return;
    shown = found;
    if (found < 0) pill.clear(); else pill.select(found);
  }
  // One check per frame at most, however many scroll events arrive
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; spy(); });
  }, { passive: true });
  spy(true);
}
