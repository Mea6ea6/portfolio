// Parts of the page that depend on the date or on data: age, experience, timeline, skills, footer.
import { skills } from "../data/skills";
import { projects } from "../data/projects";
import { BIRTH_DATE, EXPERIENCE_START, currentYear, yearsSince } from "./dates";
import { onLangChange, plural, t, type Key } from "./i18n";
import { pauseOffscreen, reveal } from "./reveal";
import { docPages } from "../data/docPages";
import { openDocument, type DocKey } from "./projectPopup";
import { $, esc, rich } from "./utils";

type TimelineKey = "college" | "freelance1" | "practicum" | "rau" | "surge" | "freelance2";
// Years are historical facts, so they are data; "present" is translated.
const timeline: { key: TimelineKey; from: number; to: number | null }[] = [
  { key: "freelance1", from: 2019, to: 2023 },
  { key: "college", from: 2021, to: 2023 },
  { key: "practicum", from: 2023, to: 2024 },
  { key: "rau", from: 2023, to: null },
  { key: "surge", from: 2023, to: 2024 },
  { key: "freelance2", from: 2024, to: null },
];

interface Doc { key: DocKey; thumb: string }
const docs: Doc[] = [
  { key: "resume", thumb: "/docs/resume.webp" },
  { key: "certEn", thumb: "/docs/certificate-en.webp" },
  { key: "certRu", thumb: "/docs/certificate-ru.webp" },
];

let first = true;

function renderDynamic(): void {
  const age = yearsSince(BIRTH_DATE);
  $("#aboutCaption").textContent = t("about.caption", { age: `${age} ${plural("unit.year", age)}` });

  const years = yearsSince(EXPERIENCE_START);
  const yearsText = `${years}+ ${plural("unit.exp", years)}`;
  const facts: [Key, string][] = [["about.f1.l", t("about.f1.v")], ["about.f2.l", yearsText], ["about.f3.l", t("about.f3.v")], ["about.f4.l", t("about.f4.v")]];
  $("#aboutFacts").innerHTML = facts.map(([l, v]) => `<div><dt>${esc(t(l))}</dt><dd>${esc(v)}</dd></div>`).join("");
  const stats: [string, string][] = [
    [yearsText, t("about.f2.l")],
    [String(projects.length + 1), t("stats.projects")], // the grid plus the featured Lectern
    ["Lectern", t("feat.title")],
    [t("stats.open.v"), t("stats.open.l")],
  ];
  $("#heroStats").innerHTML = stats.map(([v, l]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join("");
  (["p1", "p2", "p3", "p4", "p5"] as const).forEach((p, i) => {
    $(`#aboutP${i + 1}`).innerHTML = rich(t(`about.${p}` as Key, { years: yearsText }));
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

  const list = $("#docList");
  list.innerHTML = docs.map((d) => {
    const n = docPages[d.key]?.length ?? 1;
    return `<button type="button" class="card" data-doc="${d.key}">
      <span class="thumb doc"><img src="${d.thumb}" alt="" width="520" height="${d.key === "resume" ? 700 : 368}" loading="lazy" decoding="async"></span>
      <span class="head"><b>${esc(t(`doc.${d.key}`))}</b><span class="tag">${esc(t("doc.tag"))}</span></span>
      <span class="about">${esc(t(`doc.${d.key}.desc` as Key))}</span>
      <span class="tags"><i>#${esc(t("doc.tag"))}</i><i>#${n} ${esc(t("popup.pages"))}</i></span>
    </button>`;
  }).join("");
  list.querySelectorAll<HTMLButtonElement>("[data-doc]").forEach((b) =>
    b.addEventListener("click", () => openDocument(b.dataset.doc as DocKey, b)));

  $("#skillList").innerHTML = skills.map((s) => `
    <li><a class="skill" href="${esc(s.link)}" target="_blank" rel="noopener" title="${esc(t("skills.learn", { name: s.name }))}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg>
      <span>${esc(s.name)}</span>
      <span class="sr">${esc(t("skills.learn", { name: s.name }))}</span>
    </a></li>`).join("");

  reveal(document, !first); // a language switch must not replay the animation
  pauseOffscreen();
}

export function setupAbout(): void {
  renderDynamic();
  first = false;
  onLangChange(renderDynamic);
}
