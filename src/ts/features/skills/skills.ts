// Skill tiles: gel icon, name and a link to learn more.
import { skills } from "../../../data/skills";
import { t } from "../../../i18n";
import { $, esc } from "../../core/dom";

export function renderSkills(): void {
  $("#skillList").innerHTML = skills.map((s) => `
    <li><a class="skill" href="${esc(s.link)}" target="_blank" rel="noopener" title="${esc(t("skills.learn", { name: s.name }))}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg>
      <span>${esc(s.name)}</span>
      <span class="sr">${esc(t("skills.learn", { name: s.name }))}</span>
    </a></li>`).join("");
}
