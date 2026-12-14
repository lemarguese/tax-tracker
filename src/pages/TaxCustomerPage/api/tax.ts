import { REPORT_YEARS, type TaxCustomer, type TaxFormPayload } from "../../../types/tax.ts";
import { newId } from "../../../utils/tax.ts";
import type { IPagination } from "../../../types/common.ts";

// Set VITE_API_URL (e.g. "https://api.example.com") to talk to the real backend.
// Without it the app keeps working locally and files become temporary blob URLs.

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

async function readError (res: Response) {
  const text = await res.text().catch(() => "");
  return text || `Request failed (${res.status})`;
}

/**
 * Creates (id = null) or updates (id = "...") a tax customer.
 * Sends multipart/form-data; the backend should answer with the saved TaxCustomer as JSON.
 */
export async function saveTaxCustomer (id: string | null, payload: TaxFormPayload): Promise<TaxCustomer> {
  if (API_URL) {
    const res = await fetch(`${API_URL}/tax${id ? `${id}` : ""}`, {
      method: id ? "PUT" : "POST",
      credentials: 'include',
      // Do NOT set Content-Type: the browser adds the multipart boundary itself.
      body: payload.formData,
    });

    if (!res.ok) throw new Error(await readError(res));
    return (await res.json()) as TaxCustomer;
  }

  // ---- local fallback (no backend configured) ----
  const reports = REPORT_YEARS.map((y: string) => {
    const file = payload.files[y];
    const current = payload.data.reports.find(r => r.year === y);
    return {
      url: file ? URL.createObjectURL(file) : current ? current.url : '',
      year: y
    };
  }) as TaxCustomer["reports"];

  return {
    ...payload.data,
    reports,
    _id: id ?? newId(),
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export async function getTaxCustomers () {
  try {
    const res = await fetch(`${API_URL}/tax`, {
      method: "GET",
      credentials: 'include',
    });

    if (!res.ok) throw new Error(await readError(res));
    return (await res.json()) as IPagination<TaxCustomer>;
  } catch (e) {
    console.error(e);
  }
}
