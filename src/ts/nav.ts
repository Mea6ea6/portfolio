// Sticky section bar: smooth scroll on click and a scroll-spy that moves the drop.
import { setupPill } from "./pill";
import { $, calm } from "./utils";

export function setupNav(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("#nav a")];
  const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
  let lock = false; // while we scroll because of a click, the scroll-spy waits
  let unlock = 0;

  const pill = setupPill($("#nav"), $("#navBox"), links, (i) => {
    $("#nav").classList.remove("idle");
    lock = true;
    window.clearTimeout(unlock);
    unlock = window.setTimeout(() => (lock = false), 900);
    targets[i]?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", links[i]?.hash ?? "#");
  }, "aria-current");
  // Nothing is active until the reader gets to the first section
  links.forEach((l) => { l.classList.remove("active"); l.removeAttribute("aria-current"); });
  $("#nav").classList.add("idle");

  links.forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

  let shown = -1;
  const spy = () => {
    if (lock) return;
    const line = window.innerHeight * 0.35;
    let found = -1;
    targets.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= line) found = i; });
    if (found === shown) return;
    shown = found;
    $("#nav").classList.toggle("idle", found < 0);
    if (found >= 0) pill.select(found);
  };
  window.addEventListener("scroll", spy, { passive: true });
  spy();
}
