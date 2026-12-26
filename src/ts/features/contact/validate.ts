// Client-side validation of the contact form. The server (api/contact.ts) repeats the same rules.
import { LIMITS } from "../../../config";
import type { Key } from "../../../i18n";

export type Field = "name" | "email" | "message";
/** A message kept as a dictionary key, so it changes language together with the page. */
export interface Msg { key: Key; vars?: Record<string, string | number> }

const FIELDS: readonly Field[] = ["name", "email", "message"];
export const isField = (v: unknown): v is Field => (FIELDS as readonly unknown[]).includes(v);

// A simple shape check; the server uses a stricter pattern (no commas, semicolons or angle brackets) before the address reaches reply_to.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** The "missing or too short" message of a field (also used for the fields the server reports as invalid). */
export function requiredError(field: Field): Msg {
  if (field === "name") return { key: "contact.err.name" };
  if (field === "email") return { key: "contact.err.email" };
  return { key: "contact.err.message", vars: { min: LIMITS.messageMin } };
}

export function validateFields(values: Record<Field, string>): Partial<Record<Field, Msg>> {
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();
  const errors: Partial<Record<Field, Msg>> = {};
  if (!name) errors.name = requiredError("name");
  else if (name.length > LIMITS.nameMax) errors.name = { key: "contact.err.nameLong" };
  if (!EMAIL_RE.test(email) || email.length > LIMITS.emailMax) errors.email = requiredError("email");
  if (message.length < LIMITS.messageMin) errors.message = requiredError("message");
  else if (message.length > LIMITS.messageMax) errors.message = { key: "contact.err.messageLong", vars: { max: LIMITS.messageMax } };
  return errors;
}
