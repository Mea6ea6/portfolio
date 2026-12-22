// Parts of the page that depend on the date or on data: age, experience, timeline, skills, footer.
import { skills } from "../data/skills";
import { BIRTH_DATE, EXPERIENCE_START, currentYear, yearsSince } from "./dates";
import { onLangChange, plural, t } from "./i18n";
import { $, esc } from "./utils";

type TimelineKey = "college" | "freelance1" | "practicum" | "rau" | "surge" | "freelance2";
// Years are historical facts, so they are data; "present" is translated.
const timeline: { key: TimelineKey; from: number; to: number | null }[] = [
  { key: "college", from: 2021, to: 2023 },
  { key: "freelance1", from: 2021, to: 2023 },
  { key: "practicum", from: 2023, to: 2024 },
  { key: "rau", from: 2023, to: null },
  { key: "surge", from: 2024, to: 2025 },
  { key: "freelance2", from: 2024, to: null },
];

function renderDynamic(): void {
  const age = yearsSince(BIRTH_DATE);
  $("#aboutCaption").textContent = t("about.caption", { age: `${age} ${plural("unit.year", age)}` });

  const years = yearsSince(EXPERIENCE_START);
  $("#experience").textContent = t("hero.exp", { years: `${years}+ ${plural("unit.exp", years)}` });

  $("#footerRights").textContent = t("footer.rights", { year: currentYear() });

  $("#timeline").innerHTML = timeline.map((i) => `
    <li>
      <time>${i.from} – ${i.to ?? esc(t("timeline.present"))}</time>
      <strong>${esc(t(`tl.${i.key}.title`))}</strong>
      <p>${esc(t(`tl.${i.key}.desc`))}</p>
    </li>`).join("");

  $("#skillList").innerHTML = skills.map((s) => `
    <li><a class="skill" href="${esc(s.link)}" target="_blank" rel="noopener" title="${esc(t("skills.learn", { name: s.name }))}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg>
      <span>${esc(s.name)}</span>
      <span class="sr">${esc(t("skills.learn", { name: s.name }))}</span>
    </a></li>`).join("");
}

export function setupAbout(): void {
  renderDynamic();
  onLangChange(renderDynamic);
}
