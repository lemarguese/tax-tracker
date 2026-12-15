import {
  REPORT_YEARS,
  type DependentRelation,
  type MaritalStatus,
  type TaxCustomer,
  type TaxCustomerInput,
  type TaxFormPayload, type TaxReport,
} from "../types/tax.ts";

export const MAX_DEPENDENTS = 10;

export const REPORT_ACCEPT = ".pdf,.png,.jpg,.jpeg";
export const REPORT_MAX_MB = 10;

export type TaxTagStyle = { bg: string; text: string; border: string };

// Soft background + dark text + slightly darker border: readable (WCAG AA) on light and dark pages.
const PALETTE = {
  blue:    { bg: "#dbeafe", text: "#1e40af", border: "#93c5fd" },
  sky:     { bg: "#e0f2fe", text: "#075985", border: "#7dd3fc" },
  cyan:    { bg: "#cffafe", text: "#155e75", border: "#67e8f9" },
  teal:    { bg: "#ccfbf1", text: "#115e59", border: "#5eead4" },
  green:   { bg: "#dcfce7", text: "#166534", border: "#86efac" },
  emerald: { bg: "#d1fae5", text: "#065f46", border: "#6ee7b7" },
  lime:    { bg: "#ecfccb", text: "#3f6212", border: "#bef264" },
  yellow:  { bg: "#fef9c3", text: "#854d0e", border: "#fde047" },
  amber:   { bg: "#fef3c7", text: "#92400e", border: "#fcd34d" },
  orange:  { bg: "#ffedd5", text: "#9a3412", border: "#fdba74" },
  red:     { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5" },
  rose:    { bg: "#ffe4e6", text: "#9f1239", border: "#fda4af" },
  pink:    { bg: "#fce7f3", text: "#9d174d", border: "#f9a8d4" },
  purple:  { bg: "#f3e8ff", text: "#6b21a8", border: "#d8b4fe" },
  indigo:  { bg: "#e0e7ff", text: "#3730a3", border: "#a5b4fc" },
  slate:   { bg: "#e2e8f0", text: "#334155", border: "#cbd5e1" },
  stone:   { bg: "#e7e5e4", text: "#44403c", border: "#d6d3d1" },
  // solid fill = highest urgency
  alert:   { bg: "#b91c1c", text: "#ffffff", border: "#991b1b" },
} as const satisfies Record<string, TaxTagStyle>;

export const TAX_TAG_COLORS = {
  // workflow: cool colors = moving along, warm = needs attention
  "New": PALETTE.blue,
  "Docs missing": PALETTE.orange,
  "Waiting on customer": PALETTE.amber,
  "In progress": PALETTE.indigo,
  "Review": PALETTE.purple,
  "Needs signature": PALETTE.pink,
  "Ready to file": PALETTE.teal,
  "Filed": PALETTE.cyan,
  "Accepted": PALETTE.green,
  "Rejected": PALETTE.red,
  "Refund pending": PALETTE.lime,

  // payment: green = paid, yellow = partial, rose = unpaid
  "Paid": PALETTE.emerald,
  "Partial payment": PALETTE.yellow,
  "Not paid": PALETTE.rose,

  // situation: muted, so they don't compete with the status tags
  "Extension": PALETTE.slate,
  "Amended": PALETTE.stone,
  "Self-employed": PALETTE.sky,
  "IRS notice": PALETTE.alert,
} as const;

export type TaxTag = keyof typeof TAX_TAG_COLORS;

// same shape as before (array of strings, same order)
export const TAX_TAGS = Object.keys(TAX_TAG_COLORS) as TaxTag[];

// safe lookup: unknown tags (e.g. old ones saved in the database) fall back to grey
export const getTagStyle = (tag: string): TaxTagStyle =>
  (TAX_TAG_COLORS as Record<string, TaxTagStyle>)[tag] ?? PALETTE.slate;

export const MARITAL_LABELS: Record<MaritalStatus, string> = {
  single: "Single",
  married: "Married",
  married_sep: "Married, filing separately",
  hoh: "Head of household",
  qss: "Qualifying surviving spouse",
};

export const MARITAL_SHORT: Record<MaritalStatus, string> = {
  single: "Single",
  married: "Married",
  married_sep: "Married sep.",
  hoh: "HOH",
  qss: "QSS",
};

export const RELATION_LABELS: Record<DependentRelation, string> = {
  spouse: "Spouse",
  child: "Child",
  sibling: "Sibling",
  parent: 'Parent',
  foster_child: 'Foster Child',
  other: 'Other',
  cousin: 'Cousin',
};

const buildEmptyReports = (): TaxReport[] => {
  return REPORT_YEARS.map(y => ({ year: y, url: '' }))
}

export const emptyTaxInput = (): TaxCustomerInput => ({
  _id: '',
  name: "",
  marital: "single",
  dmvId: "",
  docNumber: "",
  ssn: "",
  email: "",
  phone: "",
  reports: buildEmptyReports(),
  dependents: [],
  tags: [],
});

export const toTaxInput = (c: TaxCustomer): TaxCustomerInput => ({
  _id: c._id,
  name: c.name,
  marital: c.marital,
  dmvId: c.dmvId,
  docNumber: c.docNumber,
  ssn: c.ssn,
  email: c.email,
  phone: c.phone,
  reports: c.reports,
  dependents: c.dependents.map((d) => ({ ...d })),
  tags: [...c.tags],
});

export const taxInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "?";

export const maskId = (v: string) =>
  v.length <= 4 ? "•".repeat(v.length) : "•".repeat(v.length - 4) + v.slice(-4);

export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());

export const householdSummary = (c: TaxCustomer) => {
  const n = c.dependents.length;
  return n === 0 ? "No dependents" : `${n} ${n === 1 ? "person" : "people"}`;
};

/**
 * Multipart body for the backend (POST /tax-customers, PUT /tax-customers/:id).
 *
 * Text fields : name, marital, dmvId, docNumber, email, phone, ssn
 * JSON fields : tags (string[]), dependents (Dependent[])
 * Per year    : status_<year>            e.g. status_2025 = "in_progress"
 *               report_<year>            the file itself (only when a new file was picked)
 *               remove_<year>            "true" when the existing file should be deleted
 */
export const buildTaxFormData = (
  data: TaxCustomerInput,
  files: TaxFormPayload["files"],
) => {
  const fd = new FormData();
  fd.append("name", data.name);
  fd.append("marital", data.marital);
  fd.append("dmvId", data.dmvId);
  fd.append("docNumber", data.docNumber);
  fd.append("ssn", data.ssn);
  fd.append("email", data.email);
  fd.append("phone", data.phone);
  fd.append("tags", JSON.stringify(data.tags));
  fd.append("dependents", JSON.stringify(data.dependents));

  REPORT_YEARS.forEach((y) => {
    const file = files[y];
    if (file) fd.append(`files`, file, file.name);
    fd.append('years', y)
  });
  return fd;
};

export const fmtFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

export const extOf = (name: string) => (name.includes(".") ? (name.split(".").pop() ?? "").toLowerCase() : "");

/** Matches a File against an `accept` string like ".pdf,.png,image/*" */
export const isAccepted = (file: File, accept?: string) => {
  if (!accept) return true;
  const rules = accept.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (rules.length === 0) return true;
  return rules.some((rule) => {
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    return file.type.toLowerCase() === rule;
  });
};

/** ".pdf,.png,.jpg" -> "PDF, PNG, JPG" */
export const acceptLabel = (accept?: string) =>
  (accept ?? "")
    .split(",")
    .map((t) => t.trim().replace(/^\./, "").toUpperCase())
    .filter(Boolean)
    .join(", ");
