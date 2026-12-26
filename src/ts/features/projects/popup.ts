// One popup for projects and documents: screenshot / page gallery, description, links.
import type { Project } from "../../../data/projects";
import { shots } from "../../../data/shots";
import { docPages } from "../../../data/docPages";
import { openDialog, setupDialog, type FlyDialog } from "../../ui/dialog";
import { loc, t, type Key } from "../../../i18n/index";
import { $, esc } from "../../core/dom";

const popup = $<FlyDialog>("#popup");
export const kindLabel = (p: Project) => t(`kind.${p.kind}`);
export const stackHtml = (p: Project) => `<ul class="stack" aria-label="${esc(t("popup.stack"))}">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;

const pathOf = (id: string, stem: string) => `/projects/${id}/${stem}.webp`;

export function linksHtml(p: Project): string {
  const out: string[] = [];
  if (p.live) out.push(`<a class="button go" href="${esc(p.live)}" target="_blank" rel="noopener">${esc(t("popup.live"))} ↗</a>`);
  out.push(`<a class="button" href="${esc(p.repo)}" target="_blank" rel="noopener">${esc(t("popup.repo"))}</a>`);
  if (p.download) out.push(`<a class="button" href="${esc(p.download)}" rel="noopener">${esc(t("popup.download"))}</a>`);
  return out.join("");
}

/** What the popup needs, whatever it shows. */
interface Sheet {
  title: string;
  tag: string;
  images: { src: string; w: number; h: number; alt: string; caption: string }[];
  glyph?: string;
  about: string;
  points?: string[];
  stackHtml?: string;
  linksHtml: string;
  hint?: string;
}

function viewerHtml(sh: Sheet): string {
  if (!sh.images.length) {
    return `<figure class="viewer noshot"><img class="glyph" src="${esc(sh.glyph ?? "")}" alt="" width="64" height="64"></figure>`;
  }
  const many = sh.images.length > 1;
  const nav = many
    ? `<button class="nav prev" type="button" aria-label="${esc(t("popup.prev"))}">‹</button>
       <button class="nav next" type="button" aria-label="${esc(t("popup.next"))}">›</button>`
    : "";
  const thumbs = many
    ? `<div class="thumbs" role="group">${sh.images.map((s, i) =>
        `<button type="button" data-i="${i}" aria-label="${esc(t("popup.shot", { n: i + 1, total: sh.images.length }))}"><img src="${s.src}" alt="" loading="lazy" decoding="async" width="${s.w}" height="${s.h}"></button>`).join("")}</div>`
    : "";
  return `<figure class="viewer"><div class="stage"><img alt="" decoding="async">${nav}</div><figcaption></figcaption></figure>${thumbs}`;
}

function show(sh: Sheet): void {
  const list = sh.images;
  const img = popup.querySelector<HTMLImageElement>(".stage img");
  const cap = popup.querySelector<HTMLElement>("figcaption");
  const viewer = popup.querySelector<HTMLElement>(".viewer");
  const thumbs = [...popup.querySelectorAll<HTMLButtonElement>(".thumbs button")];
  let index = 0;
  const go = (i: number) => {
    const s = list[(i + list.length) % list.length];
    if (!s || !img) return;
    index = (i + list.length) % list.length;
    img.src = s.src; img.width = s.w; img.height = s.h; img.alt = s.alt;
    img.classList.toggle("portrait", s.h > s.w);
    viewer?.style.setProperty("--ar", String(s.w / s.h)); // the frame takes the shape of the picture
    const next = list[(index + 1) % list.length];
    if (next && list.length > 1) new Image().src = next.src; // the next picture is already loaded when it is needed
    if (cap) cap.textContent = `${s.caption} · ${index + 1}/${list.length}`;
    thumbs.forEach((b, n) => b.setAttribute("aria-current", String(n === index)));
  };
  if (img) go(0);
  popup.querySelector(".prev")?.addEventListener("click", () => go(index - 1));
  popup.querySelector(".next")?.addEventListener("click", () => go(index + 1));
  thumbs.forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.i))));
  popup.onkeydown = (e) => {
    if (list.length < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    go(index + (e.key === "ArrowRight" ? 1 : -1));
  };
}

function open(sh: Sheet, source: HTMLElement): void {
  const points = sh.points?.length ? `<ul class="points">${sh.points.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : "";
  popup.innerHTML = `
    <div class="xbar"><button class="x" type="button" aria-label="${esc(t("popup.close"))}">✕</button></div>
    <div class="head"><h3 id="popupTitle">${esc(sh.title)}</h3><span class="tag">${esc(sh.tag)}</span></div>
    <div class="body">
      <div class="gal">${viewerHtml(sh)}</div>
      <div class="info">
        <p class="about">${esc(sh.about)}</p>
        ${points}
        ${sh.stackHtml ?? ""}
        ${sh.hint ? `<p class="hint">${esc(sh.hint)}</p>` : ""}
      </div>
      <div class="links">${sh.linksHtml}</div>
    </div>`;
  show(sh);
  popup.scrollTop = 0;
  openDialog(popup, source);
}

export function openProject(p: Project, source: HTMLElement): void {
  const list = shots[p.id] ?? [];
  open({
    title: p.name,
    tag: kindLabel(p),
    images: list.map((s) => ({ src: pathOf(p.id, s.stem), w: s.w, h: s.h, alt: `${p.name}: ${t(`shot.${s.stem}` as Key)}`, caption: t(`shot.${s.stem}` as Key) })),
    glyph: `/projects/${p.id}.svg`,
    about: loc(p.about),
    points: p.highlights?.map(loc),
    stackHtml: stackHtml(p),
    linksHtml: linksHtml(p),
    hint: p.live ? undefined : t("popup.noLive"),
  }, source);
}

export type DocKey = "resume" | "certEn" | "certRu";
const PDF: Record<DocKey, string> = { resume: "/docs/resume.pdf", certEn: "/docs/certificate-en.pdf", certRu: "/docs/certificate-ru.pdf" };

/** A document: all pages as images, a short description of the contents and a download button. */
export function openDocument(key: DocKey, source: HTMLElement): void {
  const pages = docPages[key] ?? [];
  const name = t(`doc.${key}`);
  open({
    title: name,
    tag: t("doc.tag"),
    images: pages.map((p, i) => ({ src: `/docs/${key}/${i + 1}.webp`, w: p.w, h: p.h, alt: `${name}: ${t("popup.page", { n: i + 1, total: pages.length })}`, caption: t("popup.page", { n: i + 1, total: pages.length }) })),
    about: t(`doc.${key}.about` as Key),
    linksHtml: `<a class="button primary" href="${PDF[key]}" download>${esc(t("popup.download"))} ↓</a><a class="button" href="${PDF[key]}" target="_blank" rel="noopener">${esc(t("popup.openPdf"))} ↗</a>`,
    
  }, source);
}

export const setupProjectPopup = (): void => setupDialog(popup);
