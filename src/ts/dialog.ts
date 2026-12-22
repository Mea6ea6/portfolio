// All popups fly the same way: out of the element that was tapped, with a 3D tilt.
// To make a new popup: add <dialog>, call setupDialog(dialog) once
// and open it with openDialog(dialog, element_it_flies_from).
import { calm } from "./utils";
import { tilt, onTilt, askMotion } from "./tilt";

export type FlyDialog = HTMLDialogElement & { source?: HTMLElement };

/** From the source to the centre, or back when back = true. */
function fly(dialog: FlyDialog, back: boolean): Animation | null {
  if (calm() || !dialog.source) return null;
  const from = dialog.source.getBoundingClientRect();
  const to = dialog.getBoundingClientRect();
  const inSource = {
    translate: `${from.left + from.width / 2 - to.left - to.width / 2}px ${from.top + from.height / 2 - to.top - to.height / 2}px`,
    scale: `${from.width / to.width} ${from.height / to.height}`, // exactly the size of the source
    opacity: 1,
  };
  const inCenter = { translate: "0px 0px", scale: "1 1", opacity: 1 };
  return dialog.animate(back ? [inCenter, inSource] : [inSource, inCenter], {
    duration: back ? 250 : 450,
    easing: back ? "ease-in" : "cubic-bezier(.2, 1.2, .35, 1)", // overshoots a little and settles
    fill: back ? "forwards" : "none",
  });
}

export function openDialog(dialog: FlyDialog, source: HTMLElement): void {
  askMotion();
  window.addEventListener("deviceorientation", onTilt);
  dialog.source = source;
  dialog.showModal();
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
