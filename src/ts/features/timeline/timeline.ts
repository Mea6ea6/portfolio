// Timeline as a tree. Years are historical facts, so they are data; "present" is translated.
import { t } from "../../../i18n";
import { $, esc } from "../../core/dom";

type TimelineKey = "college" | "freelance1" | "practicum" | "rau" | "surge" | "freelance2";
/** Sorted by start year. `to: null` means "present". */
const timeline: { key: TimelineKey; from: number; to: number | null }[] = [
  { key: "freelance1", from: 2019, to: 2023 },
  { key: "college", from: 2021, to: 2023 },
  { key: "practicum", from: 2023, to: 2024 },
  { key: "rau", from: 2023, to: null },
  { key: "surge", from: 2023, to: 2024 },
  { key: "freelance2", from: 2024, to: null },
];

export function renderTimeline(): void {
  $("#timeline").innerHTML = timeline.map((i) => `
    <li${i.to === null ? ' class="now"' : ""}>
      <span class="node" aria-hidden="true"></span>
      <div class="leaf">
        <time>${i.from} – ${i.to ?? esc(t("timeline.present"))}</time>
        <strong>${esc(t(`tl.${i.key}.title`))}</strong>
        <p>${esc(t(`tl.${i.key}.desc`))}</p>
      </div>
    </li>`).join("");
}
