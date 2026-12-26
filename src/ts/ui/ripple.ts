// Press ripple: a glow ring grows out of a pressed primary button (pointer events cover mouse, touch and pen).
import { calm } from "../core/motion";

export function setupRipple(): void {
  document.addEventListener("pointerdown", (e) => {
    const btn = (e.target as Element | null)?.closest<HTMLElement>(".button.primary, .button.go");
    if (!btn || btn.matches(":disabled") || calm()) return;
    btn.classList.remove("ping");
    void btn.offsetWidth; // restart the animation if it is still running
    btn.classList.add("ping");
    btn.addEventListener("animationend", () => btn.classList.remove("ping"), { once: true });
  }, { passive: true });
}
