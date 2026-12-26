// All popups fly the same way: out of the element that was tapped, with a 3D tilt.
// To make a new popup: add <dialog>, call setupDialog(dialog) once
// and open it with openDialog(dialog, element_it_flies_from).
import { calm } from "../core/motion";
import { tilt, onTilt, askMotion } from "./tilt";

export type FlyDialog = HTMLDialogElement & { source?: HTMLElement };

/** Flight strength: 1 was the original wishlist effect, 1.5 is 1.5 times weaker. */
const STRENGTH = 1.5;

/** From the source to the centre, or back when back = true. */
function fly(dialog: FlyDialog, back: boolean): Animation | null {
  if (calm() || !dialog.source) return null;
  const from = dialog.source.getBoundingClientRect();
  const to = dialog.getBoundingClientRect();
  // The flight covers only 1/STRENGTH of the way between the source and the centre (it was the full way
  // before), so the movement, the size change and the overshoot are about 1.5 times weaker.
  const k = 1 / STRENGTH;
  const dx = from.left + from.width / 2 - to.left - to.width / 2;
  const dy = from.top + from.height / 2 - to.top - to.height / 2;
  const sx = 1 + (from.width / to.width - 1) * k;
  const sy = 1 + (from.height / to.height - 1) * k;
  const inSource = { translate: `${dx * k}px ${dy * k}px`, scale: `${sx} ${sy}`, opacity: 0 };
  const inCenter = { translate: "0px 0px", scale: "1 1", opacity: 1 };
  // fades in during the first part of the flight so the shorter way does not look like a jump
  const frames = back ? [inCenter, inSource] : [inSource, { opacity: 1, offset: 0.45 }, inCenter];
  return dialog.animate(frames, {
    duration: back ? 220 : 400,
    easing: back ? "ease-in" : "cubic-bezier(.2, 1.13, .35, 1)", // overshoots a little and settles
    fill: back ? "forwards" : "none",
  });
}

/** While a popup is open the page behind it stops moving (class on <html> for CSS, event for the background script). */
function setModal(on: boolean): void {
  document.documentElement.classList.toggle("modal", on);
  document.dispatchEvent(new CustomEvent("modal", { detail: on }));
}

export function openDialog(dialog: FlyDialog, source: HTMLElement): void {
  askMotion();
  window.addEventListener("deviceorientation", onTilt);
  dialog.source = source;
  dialog.showModal();
  setModal(true);
  fly(dialog, false);
  // A card disappears from the list and leaves an empty place; buttons stay where they are
  if (source.classList.contains("card")) source.style.visibility = "hidden";
}

export function closeDialog(dialog: FlyDialog): void {
  if (dialog.classList.contains("closing")) return;
  dialog.classList.add("closing"); // the dimmed background starts to fade
  const animation = fly(dialog, true);
  if (!animation) return dialog.close();
  animation.onfinish = () => {
    dialog.close();
    animation.cancel();
  };
}

/** onClose runs after the popup is closed and the source is back in place. */
export function setupDialog(dialog: FlyDialog, { onClose }: { onClose?: () => void } = {}): void {
  dialog.addEventListener("close", () => {
    dialog.classList.remove("closing");
    if (dialog.source) {
      dialog.source.style.visibility = "";
      dialog.source.focus({ preventScroll: true }); // focus goes back to what opened the popup
    }
    setModal(false);
    tilt(dialog, 0, 0);
    window.removeEventListener("deviceorientation", onTilt); // the sensor is needed only while a popup is open
    onClose?.();
  });
  // Esc also closes with the animation
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDialog(dialog);
  });
  // A click outside the popup or on the cross closes it
  dialog.addEventListener("click", (event) => {
    const box = dialog.getBoundingClientRect();
    const outside = event.clientX < box.left || event.clientX > box.right ||
                    event.clientY < box.top || event.clientY > box.bottom;
    const target = event.target as HTMLElement;
    if ((target === dialog && outside) || target.closest(".x")) closeDialog(dialog);
  });
  // Finger or mouse: the further from the centre, the stronger the tilt
  dialog.addEventListener("pointermove", (event) => {
    const box = dialog.getBoundingClientRect();
    tilt(dialog, (event.clientX - box.left) / box.width * 2 - 1,
                 (event.clientY - box.top) / box.height * 2 - 1);
  });
  (["pointerup", "pointercancel", "pointerleave"] as const).forEach((name) =>
    dialog.addEventListener(name, () => tilt(dialog, 0, 0)));
}
