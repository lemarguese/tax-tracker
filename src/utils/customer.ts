import type { Customer, CustomerInput } from "../types/customer.ts";

export const fullName = (c: Customer) => `${c.firstName} ${c.lastName}`;
export const initials = (c: Customer) => (c.firstName[0] + c.lastName[0]).toUpperCase();

export const fmtPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p;
};

export const maskLicense = (l: string) => (l ? "••• ••• " + l.replace(/\s/g, "").slice(-3) : "—");
export const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric"
});

export type TagColor = { bg: string; text: string; border: string };

export const TLC_TAG_COLORS = {
  "New":          { bg: "#dbeafe", text: "#1e40af", border: "#93c5fd" }, // blue
  "In progress":  { bg: "#e0e7ff", text: "#3730a3", border: "#a5b4fc" }, // indigo
  "Pending":      { bg: "#fef3c7", text: "#92400e", border: "#fcd34d" }, // amber
  "Docs missing": { bg: "#ffedd5", text: "#9a3412", border: "#fdba74" }, // orange
  "Finished":     { bg: "#dcfce7", text: "#166534", border: "#86efac" }, // green
} as const satisfies Record<string, TagColor>;

// same name TagPicker already imports, same order as above
export const PRESET_TAGS = Object.keys(TLC_TAG_COLORS);

// unknown / old tags already saved on customers fall back to grey
export const getTlcTagStyle = (tag: string): TagColor =>
  (TLC_TAG_COLORS as Record<string, TagColor>)[tag] ??
  { bg: "#e2e8f0", text: "#334155", border: "#cbd5e1" };

// Tones (same six you already style):
//   ok = done / good      warn = someone has to supply or fix something
//   alert = problem       wait = waiting on someone else
//   info = active         neutral = plain label
export const TONE: Record<string, string> = {
  // TLC customers
  "New": "info",
  "In progress": "info",
  "Pending": "wait",
  "Docs missing": "warn",
  "Finished": "ok",

  // Tax customers
  "Waiting on customer": "wait",
  "Review": "info",
  "Needs signature": "warn",
  "Ready to file": "info",
  "Filed": "ok",
  "Accepted": "ok",
  "Rejected": "alert",
  "Refund pending": "wait",
  "Paid": "ok",
  "Partial payment": "wait",
  "Not paid": "warn",
  "IRS notice": "alert",
  // Extension, Amended, Self-employed fall through to "neutral"

  // old tags that may still be saved on customers
  "Needs review": "alert",
};

export const toneOf = (tag: string) => TONE[tag] ?? "neutral";

export const EMPTY_INPUT: CustomerInput = {
  firstName: "",
  lastName: "",
  tlcLicenseNumber: "",
  fhvLicenseNumber: "",
  phone: "",
  email: "",
  tags: [],
};
