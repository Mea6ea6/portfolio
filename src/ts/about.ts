// Parts of the page that depend on the date or on data: age, experience, timeline, skills, footer.
import { skills } from "../data/skills";
import { BIRTH_DATE, EXPERIENCE_START, currentYear, yearsSince } from "./dates";
import { onLangChange, plural, t, type Key } from "./i18n";
import { reveal } from "./reveal";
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

interface Doc { key: "resume" | "certEn" | "certRu"; href: string; thumb: string; download: boolean }
const docs: Doc[] = [
  { key: "resume", href: "/docs/resume.pdf", thumb: "/docs/resume.webp", download: true },
  { key: "certEn", href: "/docs/certificate-en.pdf", thumb: "/docs/certificate-en.webp", download: false },
  { key: "certRu", href: "/docs/certificate-ru.pdf", thumb: "/docs/certificate-ru.webp", download: false },
];

let first = true;

function renderDynamic(): void {
  const age = yearsSince(BIRTH_DATE);
  $("#aboutCaption").textContent = t("about.caption", { age: `${age} ${plural("unit.year", age)}` });

  const years = yearsSince(EXPERIENCE_START);
  const yearsText = `${years}+ ${plural("unit.exp", years)}`;
  (["p1", "p2", "p3", "p4", "p5"] as const).forEach((p, i) => {
    $(`#aboutP${i + 1}`).textContent = t(`about.${p}` as Key, { years: yearsText });
  });

  $("#footerRights").textContent = t("footer.rights", { year: currentYear() });

  $("#timeline").innerHTML = timeline.map((i) => `
    <li${i.to === null ? ' class="now"' : ""}>
      <span class="node" aria-hidden="true"></span>
      <div class="leaf">
        <time>${i.from} – ${i.to ?? esc(t("timeline.present"))}</time>
        <strong>${esc(t(`tl.${i.key}.title`))}</strong>
        <p>${esc(t(`tl.${i.key}.desc`))}</p>
      </div>
    </li>`).join("");

  $("#docList").innerHTML = docs.map((d) => `
    <li><a class="docCard" href="${d.href}"${d.download ? " download" : ' target="_blank" rel="noopener"'}>
      <img src="${d.thumb}" alt="" width="520" height="${d.key === "resume" ? 700 : 368}" loading="lazy" decoding="async">
      <span class="docBody">
        <strong>${esc(t(`doc.${d.key}`))}</strong>
        <span>${esc(t(`doc.${d.key}.desc` as Key))}</span>
        <em>${esc(t(d.download ? "doc.download" : "doc.open"))} ${d.download ? "↓" : "↗"}</em>
      </span>
    </a></li>`).join("");

  $("#skillList").innerHTML = skills.map((s) => `
    <li><a class="skill" href="${esc(s.link)}" target="_blank" rel="noopener" title="${esc(t("skills.learn", { name: s.name }))}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg>
      <span>${esc(s.name)}</span>
      <span class="sr">${esc(t("skills.learn", { name: s.name }))}</span>
    </a></li>`).join("");

  reveal(document, !first); // a language switch must not replay the animation
}

export function setupAbout(): void {
  renderDynamic();
  first = false;
  onLangChange(renderDynamic);
}
