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
