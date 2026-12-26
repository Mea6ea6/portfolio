// Featured block (Lectern), filter bar and project cards.
import { featured, projects, type Kind, type Project } from "../../../data/projects";
import { shots } from "../../../data/shots";
import { applyI18n, loc, onLangChange, t } from "../../../i18n/index";
import { setupPill } from "../../ui/pill";
import { kindLabel, linksHtml, openProject, stackHtml } from "./popup";
import { revealCards } from "../../ui/reveal";
import { $, esc } from "../../core/dom";

type Filter = "all" | Kind;
const filters: Filter[] = ["all", "app", "multipage", "landing", "course"];
let current: Filter = "all";

const thumbHtml = (p: Project): string =>
  shots[p.id]?.length
    ? `<span class="thumb"><img src="/projects/${esc(p.id)}/thumb.webp" alt="" loading="lazy" decoding="async" width="560" height="350"></span>`
    : `<span class="thumb glyph"><img src="/projects/${esc(p.id)}.svg" alt="" width="56" height="56"></span>`;

function renderCards(): void {
  const box = $("#cards");
  box.innerHTML = "";
  const shown = projects.filter((p) => current === "all" || p.kind === current);
  if (!shown.length) box.innerHTML = `<p class="empty">${esc(t("projects.empty"))}</p>`;
  shown.forEach((p) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.dataset.id = p.id;
    card.innerHTML = `
      ${thumbHtml(p)}
      <span class="head"><b>${esc(p.name)}</b><span class="tag">${esc(kindLabel(p))}</span></span>
      <span class="about">${esc(loc(p.tagline))}</span>
      <span class="tags">${p.stack.slice(0, 3).map((s) => `<i>#${esc(s.replace(/\s+/g, ""))}</i>`).join("")}</span>`;
    card.addEventListener("click", () => openProject(p, card));
    box.append(card);
  });
  revealCards(box);
}

function renderFeatured(): void {
  const p = featured;
  const list = shots[p.id] ?? [];
  const pick = (stem: string) => list.find((s) => s.stem === stem);
  const a = pick("library-dark"), b = pick("library-light");
  const img = (s: typeof a, cls: string) =>
    s ? `<img class="${cls}" src="/projects/${p.id}/${s.stem}.webp" width="${s.w}" height="${s.h}" alt="" loading="lazy" decoding="async">` : "";
  const box = $("#featured");
  box.innerHTML = `
    <article class="feature" aria-labelledby="featTitle">
      <div class="feature-text">
        <span class="kicker">${esc(t("feat.kicker"))}</span>
        <h3 id="featTitle">${esc(p.name)}</h3>
        <p class="lead">${esc(loc(p.tagline))}</p>
        <p class="about">${esc(loc(p.about))}</p>
        ${stackHtml(p)}
        <div class="links">
          <button class="button primary" type="button" data-open>${esc(t("feat.details"))}</button>
          ${linksHtml({ ...p, download: undefined }).replace(/^<a class="button go"/, '<a class="button"')}
        </div>
      </div>
      <div class="feature-shots" aria-hidden="true">${img(a, "s1")}${img(b, "s2")}</div>
    </article>`;
  const article = $("article", box);
  const open = () => openProject(p, article);
  $("[data-open]", box).addEventListener("click", (e) => { e.stopPropagation(); open(); });
  // The whole block is clickable for mouse and touch; keyboard users use the button
  article.addEventListener("click", (e) => { if (!(e.target as HTMLElement).closest("a,button")) open(); });
}

export function setupProjects(): void {
  const bar = $("#filters");
  const items = filters.map((f) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.i18n = `filter.${f}`;
    if (f === current) b.classList.add("active");
    bar.append(b);
    return b;
  });
  applyI18n(bar);
  const pill = setupPill(bar, $("#filtersBox"), items, (i) => {
    current = filters[i] ?? "all";
    renderCards();
  }, "aria-pressed");

  renderFeatured();
  renderCards();
  onLangChange(() => {
    renderFeatured();
    renderCards();
    requestAnimationFrame(() => pill.refresh()); // button widths changed with the text
  });
}
