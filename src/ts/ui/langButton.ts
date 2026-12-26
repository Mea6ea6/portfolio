// The EN/RU button in the header: shows the language it switches to.
import { getLang, onLangChange, setLang, t } from "../../i18n";
import { $ } from "../core/dom";

export function setupLangButton(): void {
  const button = $<HTMLButtonElement>("#lang");
  const paint = (): void => {
    $("[data-lang-label]", button).textContent = t("lang.target");
    button.setAttribute("aria-label", t("lang.switch"));
    button.title = t("lang.switch");
  };
  paint();
  onLangChange(paint);
  button.addEventListener("click", () => setLang(getLang() === "en" ? "ru" : "en"));
}
