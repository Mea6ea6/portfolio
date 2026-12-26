// Parts of the page built from data and dates: hero highlights, About text, timeline, documents, skills, footer.
// They are re-rendered when the language changes.
import { currentYear } from "../../core/dates";
import { $ } from "../../core/dom";
import { onLangChange, t } from "../../../i18n";
import { pauseOffscreen, reveal } from "../../ui/reveal";
import { renderDocuments } from "../documents/documents";
import { renderHeroStats } from "../hero/stats";
import { renderSkills } from "../skills/skills";
import { renderTimeline } from "../timeline/timeline";
import { renderIntro } from "./intro";

let first = true;

function renderDynamic(): void {
  renderIntro();
  renderHeroStats();
  $("#footerRights").textContent = t("footer.rights", { year: currentYear() });
  renderTimeline();
  renderDocuments();
  renderSkills();
  reveal(document, !first); // a language switch must not replay the animation
  pauseOffscreen();
}

export function setupAbout(): void {
  renderDynamic();
  first = false;
  onLangChange(renderDynamic);
}
