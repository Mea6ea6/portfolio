// Decorative floating shapes behind the page. Each one drifts in a random direction and turns
// to another random direction from time to time. Only transforms are animated, and there are
// fewer shapes on phones; with "reduce motion" they stay still.
import { reduceMotion } from "./utils";

interface Orb {
  el: HTMLElement;
  size: number;
  x: number; y: number;     // centre, px
  vx: number; vy: number;   // current velocity, px/s
  tx: number; ty: number;   // velocity we are turning towards
  rot: number; vr: number;  // rotation, deg and deg/s
  next: number;             // time of the next change of direction, s
}

const KINDS = ["sphere", "sphere", "ring", "tile", "sphere", "ring", "tile", "sphere"] as const;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function setupBackground(): void {
  const host = document.createElement("div");
  host.id = "bg";
  host.setAttribute("aria-hidden", "true");
  document.body.prepend(host);

  const small = matchMedia("(max-width: 700px), (pointer: coarse)").matches;
  const count = small ? 4 : 8;
  let w = innerWidth, h = innerHeight;

  const heading = (speed: number) => {
    const a = rand(0, Math.PI * 2);
    return [Math.cos(a) * speed, Math.sin(a) * speed] as const;
  };

  const orbs: Orb[] = Array.from({ length: count }, (_, i) => {
    const size = rand(small ? 120 : 110, small ? 260 : 420);
    const el = document.createElement("span");
    el.className = `orb ${KINDS[i % KINDS.length]}`;
    el.style.width = el.style.height = `${size}px`;
    host.append(el);
    const [tx, ty] = heading(rand(6, 16));
    return { el, size, x: rand(0, w), y: rand(0, h), vx: tx, vy: ty, tx, ty, rot: rand(0, 360), vr: rand(-4, 4), next: rand(4, 12) };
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
  start();
}
