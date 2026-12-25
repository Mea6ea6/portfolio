// Entry point: connects the modules.
import "@fontsource-variable/nunito";
import "./styles/theme.css";
import "./styles/base.css";
import "./styles/header.css";
import "./styles/cards.css";
import "./styles/popup.css";
import "./styles/sections.css";
import "./styles/effects.css";
import "./styles/scenery.css";

import { setupBackground } from "./ts/background";
import { reveal } from "./ts/reveal";
import { setupAbout } from "./ts/about";
import { setupContact } from "./ts/contact";
import { initI18n, getLang, setLang, t, onLangChange } from "./ts/i18n";
import { setupNav } from "./ts/nav";
import { setupProjects } from "./ts/projects";
import { setupProjectPopup } from "./ts/projectPopup";
import { setupTheme } from "./ts/theme";
import { $, calm } from "./ts/utils";

const langButton = $<HTMLButtonElement>("#lang");
function paintLangButton(): void {
  $("[data-lang-label]", langButton).textContent = t("lang.target");
  langButton.setAttribute("aria-label", t("lang.switch"));
  langButton.title = t("lang.switch");
}

initI18n();
setupTheme();
setupProjectPopup();
setupAbout();
setupProjects();
setupNav();
setupBackground();
reveal();
setupContact();

paintLangButton();
onLangChange(paintLangButton);
langButton.addEventListener("click", () => setLang(getLang() === "en" ? "ru" : "en"));

// Press ripple: a glow ring grows out of a pressed primary button (the pointer works for mouse, touch and pen)
document.addEventListener("pointerdown", (e) => {
  const btn = (e.target as Element | null)?.closest<HTMLElement>(".button.primary, .button.go");
  if (!btn || btn.matches(":disabled") || calm()) return;
  btn.classList.remove("ping");
  void btn.offsetWidth; // restart the animation if it is still running
  btn.classList.add("ping");
  btn.addEventListener("animationend", () => btn.classList.remove("ping"), { once: true });
}, { passive: true });
