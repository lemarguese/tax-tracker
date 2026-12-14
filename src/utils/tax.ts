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

export const TAX_TAGS = [
  "Docs missing",
  "Ready to file",
  'Review',
  "Filed",
  "Extension",
  "Amended",
  "Paid",
  'Not paid'
];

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
