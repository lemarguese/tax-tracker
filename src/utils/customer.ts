import type { Customer, CustomerInput } from "../types/customer.ts";

export const fullName = (c: Customer) => `${c.firstName} ${c.lastName}`;
export const initials = (c: Customer) => (c.firstName[0] + c.lastName[0]).toUpperCase();

export const fmtPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p;
};

export const maskLicense = (l: string) => (l ? "••• ••• " + l.replace(/\s/g, "").slice(-3) : "—");
export const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const PRESET_TAGS = ["Docs missing", "Needs review", "Ready to file", "Filed", "Refund pending"];
export const TONE: Record<string, string> = {
  "Docs missing": "warn",
  "Needs review": "alert",
  "Ready to file": "info",
  Filed: "ok",
  "Refund pending": "wait",
};
export const toneOf = (tag: string) => TONE[tag] ?? "neutral";

export const EMPTY_INPUT: CustomerInput = {
  _id: '',
  firstName: "",
  lastName: "",
  tlcLicenseNumber: "",
  fhvLicenseNumber: "",
  phone: "",
  email: "",
  tags: [],
};
