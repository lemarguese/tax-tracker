export interface Customer {
  _id: string;
  firstName: string;
  lastName: string;
  tlcLicenseNumber: string;
  fhvLicenseNumber: string;
  phone: string;
  email: string;
  tags: string[];
  createdAt: string; // YYYY-MM-DD
}

export type CustomerInput = Omit<Customer, "_id" | "createdAt">;
export type TextKey = Exclude<keyof CustomerInput, "tags">;
export type FormErrors = Partial<Record<TextKey, string>>;
export type SortKey = "newest" | "name";
