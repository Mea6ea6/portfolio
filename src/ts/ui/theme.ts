// Light / dark theme button. The saved theme is applied by a tiny inline script in index.html
// before the page is drawn, so the page does not flash.
import { $ } from "../core/dom";
import { save } from "../core/storage";

export function setupTheme(): void {
  $("#theme").addEventListener("click", () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    save("theme", root.dataset.theme);
  });
}
