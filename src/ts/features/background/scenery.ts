// Extra Frutiger Aero scenery, all static SVG/CSS: far hills with windmills and solar panels,
// water waves at the bottom and a dusk-only aurora. The only motion is a slow transform
// (two windmills, the waves, the aurora); CSS pauses all of it while a popup is open,
// when the tab is hidden and with "reduce motion". Phones get a simpler version.
import { reduceMotion } from "../../core/motion";

/** Windmill tower (static, drawn inside the far-hills SVG). */
function tower(x: number, base: number, h: number, extra = ""): string {
  return `<path class="tower${extra ? " " + extra : ""}" d="M${x - 2.6} ${base}L${x + 2.6} ${base}L${x + 1} ${base - h}L${x - 1} ${base - h}Z"/>`;
}

/** Windmill blades: a small HTML-placed SVG on top of the hills, so turning it is a compositor-only transform (an SVG child would repaint the whole picture every frame). */
function rotor(x: number, base: number, h: number, extra = "", spins = false): string {
  const L = h * 0.46, size = (2 * L + 8) / 16; // width in % of the 1600-unit wide scene
  const blade = (deg: number) => `<path d="M-1.6 0L0 -${L}L1.6 0Z" transform="rotate(${deg})"/>`;
  return `<svg class="rotor${spins ? " spin" : ""}${extra ? " " + extra : ""}" viewBox="${-L - 4} ${-L - 4} ${2 * L + 8} ${2 * L + 8}" style="left:${(x / 16).toFixed(3)}%;top:${((base - h) / 3).toFixed(3)}%;width:${size.toFixed(3)}%" aria-hidden="true">${blade(0)}${blade(120)}${blade(240)}<circle r="2.3"/></svg>`;
}

/** A row of solar panels: tilted glass rectangles on thin legs. */
function solarRow(x: number, y: number, count: number, extra = ""): string {
  let s = "";
  for (let i = 0; i < count; i++) {
    const px = x + i * 19;
    s += `<path class="leg" d="M${px + 6} ${y + 6}v5M${px + 14} ${y + 6}v5"/><path class="pan" d="M${px} ${y + 6}L${px + 4} ${y}H${px + 22}L${px + 18} ${y + 6}Z"/><path class="grid" d="M${px + 9} ${y + 6}L${px + 13} ${y}M${px + 14} ${y + 6}L${px + 18} ${y}"/>`;
  }
  return `<g class="solar${extra ? " " + extra : ""}">${s}</g>`;
}

export function setupScenery(host: HTMLElement, small: boolean): void {
  // Far hills behind the meadow, above the skyline, with a few small silhouettes
  const far = document.createElement("div");
  far.className = "farland";
  far.innerHTML = `<svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="hillg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="h1"/><stop offset="1" class="h2"/></linearGradient></defs>
    <path class="hill" d="M0 300V214C170 160 380 196 600 178C820 160 1040 206 1260 166C1400 142 1520 168 1600 158V300Z"/>
    ${tower(150, 189, 84, "extra")}
    ${tower(1460, 159, 80, "extra")}
    ${tower(1040, 185, 58)}
    ${solarRow(640, 178, 5)}
    ${solarRow(650, 186, 5, "extra")}
    ${solarRow(1100, 176, 3, "extra")}
  </svg>${rotor(150, 189, 84, "extra", !small)}${rotor(1460, 159, 80, "extra", !small)}${rotor(1040, 185, 58)}`;
  host.querySelector(".city")?.after(far);

  const aurora = document.createElement("div");
  aurora.className = "aurora";
  host.append(aurora);

  const waves = document.createElement("div");
  waves.className = "waves";
  waves.innerHTML = `<span class="wave a"></span><span class="wave b"></span>`;
  host.append(waves);

  // Tab in the background: pause the CSS animations too (the class is read by scenery.css)
  const sync = () => document.documentElement.classList.toggle("away", document.hidden || reduceMotion.matches);
  document.addEventListener("visibilitychange", sync);
  reduceMotion.addEventListener("change", sync);
  sync();
}
