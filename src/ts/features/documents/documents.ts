// Document cards (resume and certificates): the same card component as projects; a click opens the page gallery popup.
import { docPages } from "../../../data/docPages";
import { t, type Key } from "../../../i18n";
import { $, esc } from "../../core/dom";
import { openDocument, type DocKey } from "../projects/popup";

interface Doc { key: DocKey; thumb: string }
const docs: Doc[] = [
  { key: "resume", thumb: "/docs/resume.webp" },
  { key: "certEn", thumb: "/docs/certificate-en.webp" },
  { key: "certRu", thumb: "/docs/certificate-ru.webp" },
];

export function renderDocuments(): void {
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
}
