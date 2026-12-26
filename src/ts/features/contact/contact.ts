// Contact form: client-side validation, POST to /api/contact, success and error states.
import { CONTACT_ENDPOINT, LIMITS } from "../../../config";
import { applyI18n, onLangChange, t } from "../../../i18n";
import { $ } from "../../core/dom";
import { setupCopyMail } from "./copyMail";
import { isField, requiredError, validateFields, type Field, type Msg } from "./validate";

const API_ERRORS = ["rate_limited", "not_configured", "provider_rejected", "forbidden", "invalid", "send_failed"] as const;
type ApiError = (typeof API_ERRORS)[number];
const isApiError = (v: unknown): v is ApiError => (API_ERRORS as readonly unknown[]).includes(v);

interface ApiReply { ok?: boolean; error?: string; fields?: string[] }

export function setupContact(): void {
  const form = $<HTMLFormElement>("#contactForm");
  const inputs: Record<Field, HTMLInputElement | HTMLTextAreaElement> = {
    name: $<HTMLInputElement>("#cName"),
    email: $<HTMLInputElement>("#cEmail"),
    message: $<HTMLTextAreaElement>("#cMessage"),
  };
  const errBox: Record<Field, HTMLElement> = { name: $("#cNameErr"), email: $("#cEmailErr"), message: $("#cMessageErr") };
  const status = $("#cStatus");
  const send = $<HTMLButtonElement>("#cSend");
  const count = $("#cCount");

  // Messages are kept as dictionary keys, so they change language together with the page
  let fieldErrors: Partial<Record<Field, Msg>> = {};
  let statusMsg: { msg: Msg; kind: "ok" | "fail" | "busy" } | null = null;

  function paint(): void {
    (Object.keys(inputs) as Field[]).forEach((f) => {
      const m = fieldErrors[f];
      errBox[f].textContent = m ? t(m.key, m.vars) : "";
      inputs[f].setAttribute("aria-invalid", String(Boolean(m)));
    });
    status.textContent = statusMsg ? t(statusMsg.msg.key, statusMsg.msg.vars) : "";
    status.dataset.kind = statusMsg?.kind ?? "";
    const n = inputs.message.value.length;
    count.textContent = t("contact.counter", { n, max: LIMITS.messageMax });
    const label = $("span", send);
    label.dataset.i18n = statusMsg?.kind === "busy" ? "contact.sending" : "contact.send";
    applyI18n(send);
    send.disabled = statusMsg?.kind === "busy";
    send.setAttribute("aria-busy", String(statusMsg?.kind === "busy"));
  }

  // Clear a field's error as soon as the reader edits it
  (Object.keys(inputs) as Field[]).forEach((f) =>
    inputs[f].addEventListener("input", () => {
      delete fieldErrors[f];
      if (statusMsg?.kind !== "busy") statusMsg = null;
      paint();
    }));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (statusMsg?.kind === "busy") return;
    fieldErrors = validateFields({ name: inputs.name.value, email: inputs.email.value, message: inputs.message.value });
    const first = (Object.keys(fieldErrors) as Field[])[0];
    if (first) {
      statusMsg = { msg: { key: "contact.err.invalid" }, kind: "fail" };
      paint();
      inputs[first].focus();
      return;
    }
    statusMsg = { msg: { key: "contact.sending" }, kind: "busy" };
    paint();

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inputs.name.value.trim(),
          email: inputs.email.value.trim(),
          message: inputs.message.value.trim(),
          website: ($<HTMLInputElement>("input[name=website]", form)).value,
        }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => ({}))) as ApiReply;
      if (res.ok && data.ok) {
        form.reset();
        fieldErrors = {};
        statusMsg = { msg: { key: "contact.success" }, kind: "ok" };
      } else {
        const code: ApiError = isApiError(data.error) ? data.error : "send_failed";
        if (code === "invalid") {
          for (const f of data.fields ?? []) {
            if (isField(f)) fieldErrors[f] = requiredError(f);
          }
        }
        statusMsg = { msg: { key: `contact.err.${code}` }, kind: "fail" };
      }
    } catch {
      statusMsg = { msg: { key: "contact.err.network" }, kind: "fail" };
    } finally {
      window.clearTimeout(timer);
      paint();
    }
  });

  paint();
  onLangChange(paint);
  setupCopyMail();
}
