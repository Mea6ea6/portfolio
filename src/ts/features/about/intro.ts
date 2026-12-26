// About: caption (age), facts grid and paragraphs. Numbers come from the date helpers, so nothing needs a yearly edit.
import { plural, t, type Key } from "../../../i18n";
import { $, esc, rich } from "../../core/dom";
import { BIRTH_DATE, EXPERIENCE_START, yearsSince } from "../../core/dates";

/** "7+ years" in the current language. Shared with the hero highlights. */
export function experienceText(): string {
  const years = yearsSince(EXPERIENCE_START);
  return `${years}+ ${plural("unit.exp", years)}`;
}

export function renderIntro(): void {
  const age = yearsSince(BIRTH_DATE);
  $("#aboutCaption").textContent = t("about.caption", { age: `${age} ${plural("unit.year", age)}` });

  const years = experienceText();
  const facts: [Key, string][] = [["about.f1.l", t("about.f1.v")], ["about.f2.l", years], ["about.f3.l", t("about.f3.v")], ["about.f4.l", t("about.f4.v")]];
  $("#aboutFacts").innerHTML = facts.map(([l, v]) => `<div><dt>${esc(t(l))}</dt><dd>${esc(v)}</dd></div>`).join("");

  (["p1", "p2", "p3", "p4", "p5"] as const).forEach((p, i) => {
    $(`#aboutP${i + 1}`).innerHTML = rich(t(`about.${p}` as Key, { years }));
  });
}
