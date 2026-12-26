// Highlights row under the hero panel.
import { projects } from "../../../data/projects";
import { t } from "../../../i18n";
import { $, esc } from "../../core/dom";
import { experienceText } from "../about/intro";

export function renderHeroStats(): void {
  const stats: [string, string][] = [
    [experienceText(), t("about.f2.l")],
    [String(projects.length + 1), t("stats.projects")], // the grid plus the featured Lectern
    ["Lectern", t("feat.title")],
    [t("stats.open.v"), t("stats.open.l")],
  ];
  $("#heroStats").innerHTML = stats.map(([v, l]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join("");
}
