// Popup of one project: screenshots, description, stack and links. Also used by the featured block.
import type { Project } from "../data/projects";
import { shots } from "../data/shots";
import { openDialog, setupDialog, type FlyDialog } from "./dialog";
import { loc, t, type Key } from "./i18n";
import { $, esc } from "./utils";

const popup = $<FlyDialog>("#popup");
export const kindLabel = (p: Project) => t(`kind.${p.kind}`);
export const stackHtml = (p: Project) => `<ul class="stack" aria-label="${esc(t("popup.stack"))}">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;

const captionOf = (stem: string): string => t(`shot.${stem}` as Key);
const pathOf = (id: string, stem: string) => `/projects/${id}/${stem}.webp`;

export function linksHtml(p: Project): string {
  const out: string[] = [];
  if (p.live) out.push(`<a class="button primary" href="${esc(p.live)}" target="_blank" rel="noopener">${esc(t("popup.live"))} ↗</a>`);
  out.push(`<a class="button" href="${esc(p.repo)}" target="_blank" rel="noopener">${esc(t("popup.repo"))}</a>`);
  if (p.download) out.push(`<a class="button" href="${esc(p.download)}" rel="noopener">${esc(t("popup.download"))}</a>`);
  return out.join("");
}

function viewerHtml(p: Project): string {
  const list = shots[p.id];
  if (!list?.length) {
    return `<figure class="viewer noshot"><img class="glyph" src="/projects/${esc(p.id)}.svg" alt="" width="64" height="64"></figure>`;
  }
  const many = list.length > 1;
  const nav = many
    ? `<button class="nav prev" type="button" aria-label="${esc(t("popup.prev"))}">‹</button>
       <button class="nav next" type="button" aria-label="${esc(t("popup.next"))}">›</button>`
    : "";
  const thumbs = many
    ? `<div class="thumbs" role="group">${list.map((s, i) =>
        `<button type="button" data-i="${i}" aria-label="${esc(t("popup.shot", { n: i + 1, total: list.length }))}"><img src="${pathOf(p.id, s.stem)}" alt="" loading="lazy" width="${s.w}" height="${s.h}"></button>`).join("")}</div>`
    : "";
  return `<figure class="viewer"><div class="stage"><img alt="" decoding="async">${nav}</div><figcaption></figcaption></figure>${thumbs}`;
}

export function openProject(p: Project, source: HTMLElement): void {
  const list = shots[p.id] ?? [];
  const points = p.highlights ? `<ul class="points">${p.highlights.map((h) => `<li>${esc(loc(h))}</li>`).join("")}</ul>` : "";
  popup.innerHTML = `
    <button class="x" type="button" aria-label="${esc(t("popup.close"))}">✕</button>
    <div class="head"><h3 id="popupTitle">${esc(p.name)}</h3><span class="tag">${esc(kindLabel(p))}</span></div>
    ${viewerHtml(p)}
    <p class="about">${esc(loc(p.about))}</p>
    ${points}
    ${stackHtml(p)}
    <div class="links">${linksHtml(p)}</div>
    ${p.live ? "" : `<p class="hint">${esc(t("popup.noLive"))}</p>`}`;

  const img = popup.querySelector<HTMLImageElement>(".stage img");
  const cap = popup.querySelector<HTMLElement>("figcaption");
  const thumbs = [...popup.querySelectorAll<HTMLButtonElement>(".thumbs button")];
  let index = 0;
  const show = (i: number) => {
    const s = list[(i + list.length) % list.length];
    if (!s || !img) return;
    index = (i + list.length) % list.length;
    img.src = pathOf(p.id, s.stem);
    img.width = s.w; img.height = s.h;
    img.alt = `${p.name}: ${captionOf(s.stem)}`;
    img.classList.toggle("portrait", s.h > s.w);
    if (cap) cap.textContent = `${captionOf(s.stem)} · ${index + 1}/${list.length}`;
    thumbs.forEach((b, n) => b.setAttribute("aria-current", String(n === index)));
  };
  if (img) show(0);
  popup.querySelector(".prev")?.addEventListener("click", () => show(index - 1));
  popup.querySelector(".next")?.addEventListener("click", () => show(index + 1));
  thumbs.forEach((b) => b.addEventListener("click", () => show(Number(b.dataset.i))));
  popup.onkeydown = (e) => {
    if (list.length < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    if ((e.target as HTMLElement).closest("input,textarea")) return;
    show(index + (e.key === "ArrowRight" ? 1 : -1));
  };
  popup.scrollTop = 0;
  openDialog(popup, source);
}

export const setupProjectPopup = (): void => setupDialog(popup);
