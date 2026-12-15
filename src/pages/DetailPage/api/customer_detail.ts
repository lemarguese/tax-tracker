const API_URL = import.meta.env.VITE_API_URL as string | undefined;

export const getTLCCustomerById = async (_id: string) => {
  try {
    const response = await fetch(`${API_URL}/tlc/${_id}`, {
      method: 'GET',
      credentials: 'include',
    });
    return response.json()
  } catch (e) {
    console.error(e);
  }
}
