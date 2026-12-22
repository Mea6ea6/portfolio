// Site-wide constants. Keep the contact limits in sync with api/contact.ts.
export const SITE_URL = "https://portfolio-sigma-liart-35.vercel.app";
export const CONTACT_ENDPOINT = "/api/contact";
export const LIMITS = { nameMax: 80, emailMax: 120, messageMin: 10, messageMax: 2000 } as const;
