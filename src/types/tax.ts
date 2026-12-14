export const MARITAL_STATUSES = ["single", "married", "married_sep", "hoh", "qss"] as const;
export type MaritalStatus = (typeof MARITAL_STATUSES)[number];

export const REPORT_YEARS = (() => {
  const today = new Date();
  const currentYear = today.getFullYear();

  return [`${currentYear - 2}`, `${currentYear - 1}`, `${currentYear}`]
})();

export interface TaxReport {
  url: string;
  year: string
}

export type DependentRelation = "spouse" | "child" | "parent" | 'sibling' | 'foster_child' | 'cousin' | 'other';

export interface Dependent {
  id: string;
  relation: DependentRelation;
  name: string;
  age?: number;
}

export interface TaxCustomer {
  _id: string;
  name: string;
  marital: MaritalStatus;
  dmvId: string;
  docNumber: string; // back of the DMV ID
  ssn: string;
  email: string;
  phone: string;
  reports: TaxReport[];
  dependents: Dependent[];
  tags: string[];
  createdAt: string;
}

export type TaxCustomerInput = Omit<TaxCustomer, "id" | "createdAt">;

/** What the tax customer form hands to its parent on save. */
export interface TaxFormPayload {
  /** Plain customer data (reports keep their current url/fileName) */
  data: TaxCustomerInput;
  /** Newly picked files, keyed by year */
  files: Partial<Record<string, File>>;
  /** Ready-to-send multipart body (see buildTaxFormData for the field names) */
  formData: FormData;
}
