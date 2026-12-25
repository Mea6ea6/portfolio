// Frutiger Aero background: drifting clouds (CSS) and floating glass bubbles, water drops, aqua
// spheres and leaves. Each shape moves in a random direction and turns to another one from time
// to time. Only transforms are animated; there are fewer shapes on phones; with "reduce motion"
// everything stands still.
import { reduceMotion } from "./utils";
import { setupScenery } from "./scenery";

interface Orb {
  el: HTMLElement;
  size: number;
  x: number; y: number;     // centre, px
  vx: number; vy: number;   // current velocity, px/s
  tx: number; ty: number;   // velocity we are turning towards
  rot: number; vr: number;  // rotation, deg and deg/s
  next: number;             // time of the next change of direction, s
}

const KINDS = ["bubble", "leaf", "bubble", "drop"] as const; // few shapes: cheap to draw

const LEAF_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
  <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9f58a"/><stop offset=".55" stop-color="#5cc83c"/><stop offset="1" stop-color="#1f8f3a"/></linearGradient>
  <linearGradient id="lh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <path d="M8 92C6 52 30 14 90 8c2 52-24 84-82 84z" fill="url(#lg)" stroke="#e9ffd0" stroke-opacity=".8" stroke-width="1.5"/>
  <path d="M8 92C6 52 30 14 90 8c-26 14-56 34-82 84z" fill="url(#lh)"/>
  <path d="M10 90C36 62 58 40 86 12" fill="none" stroke="#e9ffd0" stroke-opacity=".85" stroke-width="2" stroke-linecap="round"/></svg>`;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function setupBackground(): void {
  const host = document.createElement("div");
  host.id = "bg";
  host.setAttribute("aria-hidden", "true");
  document.body.prepend(host);

  const small = matchMedia("(max-width: 700px), (pointer: coarse)").matches;
  const count = small ? 3 : 4;
  let w = innerWidth, h = innerHeight;

  const heading = (speed: number) => {
    const a = rand(0, Math.PI * 2);
    return [Math.cos(a) * speed, Math.sin(a) * speed] as const;
  };

  // Slow clouds (CSS animation on the compositor; not repeated on phones)
  for (let i = 0; i < (small ? 1 : 2); i++) {
    const c = document.createElement("span");
    c.className = "cloud";
    c.style.top = `${rand(2, 46)}%`;
    c.style.animationDuration = `${rand(140, 260)}s`;
    c.style.animationDelay = `-${rand(0, 200)}s`;
    c.style.scale = String(rand(0.7, 1.3));
    host.append(c);
  }

  // Static skyline (one SVG image, drawn once)
  const city = document.createElement("span");
  city.className = "city";
  host.prepend(city);
  setupScenery(host, small);

  const orbs: Orb[] = Array.from({ length: count }, (_, i) => {
    const el = document.createElement("span");
    el.className = `orb ${KINDS[i % KINDS.length]}`;
    const kind = KINDS[i % KINDS.length];
    const k = small ? 0.75 : 1;
    const size = k * (kind === "bubble" ? rand(50, 300) : kind === "drop" ? rand(50, 120) : rand(60, 130));
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    if (kind === "leaf") { el.innerHTML = LEAF_SVG.replace(/id="l([gh])"/g, `id="l$1${i}"`).replace(/url\(#l([gh])\)/g, `url(#l$1${i})`); }
    host.append(el);
    const [tx, ty] = heading(rand(6, 16));
    return { el, size, x: rand(0, w), y: rand(0, h), vx: tx, vy: ty, tx, ty, rot: kind === "leaf" ? rand(0, 360) : 0, vr: kind === "leaf" ? rand(-6, 6) : 0, next: rand(4, 12) };
  });

  const paint = (o: Orb) => {
    o.el.style.transform = `translate3d(${(o.x - o.size / 2).toFixed(1)}px, ${(o.y - o.size / 2).toFixed(1)}px, 0) rotate(${o.rot.toFixed(1)}deg)`;
  };
  orbs.forEach(paint);

  let raf = 0, last = 0, clock = 0;
  const frameGap = small ? 1000 / 30 : 1000 / 45; // fewer updates on phones

  function tick(now: number): void {
    raf = requestAnimationFrame(tick);
    if (now - last < frameGap) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now; clock += dt;
    for (const o of orbs) {
      if (clock > o.next) { // pick a new random direction
        [o.tx, o.ty] = heading(rand(6, 16));
        o.next = clock + rand(5, 14);
      }
      // near an edge: head back towards the screen, so shapes stay around the visible area
      const m = o.size * 0.4;
      if (o.x < -m) o.tx = Math.abs(o.tx); else if (o.x > w + m) o.tx = -Math.abs(o.tx);
      if (o.y < -m) o.ty = Math.abs(o.ty); else if (o.y > h + m) o.ty = -Math.abs(o.ty);
      const k = 1 - Math.exp(-dt * 0.6); // smooth turning
      o.vx += (o.tx - o.vx) * k; o.vy += (o.ty - o.vy) * k;
      o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
      paint(o);
    }
  }

  const start = () => { if (!raf && !reduceMotion.matches && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  reduceMotion.addEventListener("change", () => (reduceMotion.matches ? stop() : start()));
  addEventListener("resize", () => { w = innerWidth; h = innerHeight; });
  document.addEventListener("modal", (e) => ((e as CustomEvent<boolean>).detail ? stop() : start())); // a popup is open: nothing moves behind it
  start();
}
