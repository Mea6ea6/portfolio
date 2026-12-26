// "Copy e-mail" button: copies the address (kept only in the button's data-copy attribute, never shown) and says "copied" for a moment.
import { applyI18n, t } from "../../../i18n";
import { $ } from "../../core/dom";

/** Clipboard API first; old browsers fall back to a temporary off-screen field. Returns whether the copy worked. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.append(field);
    field.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* not allowed: ok stays false */ }
    field.remove();
    return ok;
  }
}

const FEEDBACK_MS = 1800;

export function setupCopyMail(): void {
  const btn = $<HTMLButtonElement>("#copyMail");
  const note = $("#copyNote");
  const address = btn.dataset.copy ?? "";
  let timer = 0;
  btn.addEventListener("click", async () => {
    const ok = await copyText(address);
    if (!ok) return;
    btn.focus({ preventScroll: true }); // the fallback field may have taken the focus
    const show = (copied: boolean): void => {
      btn.dataset.i18n = copied ? "contact.copied" : "contact.copy";
      btn.classList.toggle("done", copied);
      note.textContent = copied ? t("contact.copied") : "";
      applyI18n(btn);
    };
    show(true);
    window.clearTimeout(timer);
    timer = window.setTimeout(() => show(false), FEEDBACK_MS);
  });
}
