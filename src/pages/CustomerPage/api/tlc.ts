import type { Customer, CustomerInput } from "../../../types/customer.ts";
import { readError } from "../../../utils/common.ts";

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

export const getAllTLCCustomers = async () => {
  try {
    const response = await fetch(`${API_URL}/tlc`, {
      method: 'GET',
      credentials: 'include',
    });

    return response.json();
  } catch (e) {
    console.error(e);
  }
}

export async function saveTlcCustomer (id: string | null, payload: CustomerInput): Promise<Customer> {
  const res = await fetch(`${API_URL}/tlc${id ? `${id}` : ""}`, {
    method: id ? "PUT" : "POST",
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(await readError(res));
  return (await res.json()) as Customer;
}
