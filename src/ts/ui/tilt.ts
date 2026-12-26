// 3D tilt of popups: by finger or mouse, and by the phone's motion sensors.
import { calm } from "../core/motion";

let start: { beta: number; gamma: number } | null = null; // how the phone was held when the popup opened

/** x and y are numbers from -1 to 1. */
export function tilt(dialog: HTMLElement, x: number, y: number): void {
  if (calm()) return;
  const limit = (n: number) => Math.max(-1, Math.min(1, n));
  dialog.style.setProperty("--x", String(limit(x)));
  dialog.style.setProperty("--y", String(limit(y)));
}

/** Phone tilt, compared with the position at the moment of opening. */
export function onTilt(event: DeviceOrientationEvent): void {
  const dialog = document.querySelector<HTMLDialogElement>("dialog[open]");
  if (!dialog || event.gamma === null || event.beta === null) return;
  start = start ?? { beta: event.beta, gamma: event.gamma };
  tilt(dialog, (event.gamma - start.gamma) / 20, (event.beta - start.beta) / 20);
}

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };

/** iPhone gives motion sensors only with permission and only after a tap. */
export function askMotion(): void {
  start = null;
  if (calm()) return;
  (window.DeviceOrientationEvent as OrientationCtor | undefined)?.requestPermission?.().catch(() => {});
}
