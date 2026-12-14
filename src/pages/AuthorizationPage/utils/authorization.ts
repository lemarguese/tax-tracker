// Cookie-session auth endpoints. The backend should set an httpOnly cookie on /auth/login
// and answer 401 on /auth/me when there is no valid session.
const API_URL = import.meta.env.VITE_API_URL as string | undefined;

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

async function readError (res: Response) {
  const text = await res.text().catch(() => "");
  try {
    const parsed = JSON.parse(text) as { error?: string };
    if (parsed.error) return parsed.error;
  } catch {
    // not JSON
  }
  return text || `Request failed (${res.status})`;
}

async function request<T> (path: string, init: RequestInit = {}): Promise<T> {
  if (!API_URL) throw new Error("VITE_API_URL is not set");
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include", // send / receive the session cookie
    ...init,
    headers: init.body ? { "Content-Type": "application/json" } : undefined,
  });
  if (!res.ok) throw new Error(await readError(res));
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

// todo any
export const login = (email: string, password: string, remember: boolean) =>
  request<any>("/user/login", {
    method: "POST",
    body: JSON.stringify({ email, password, remember }),
    credentials: 'include'
  });

export const logout = () => request<void>("/auth/logout", { method: "POST" });

export const fetchMe = () => request<AuthUser>("/user/me");

export const requestPasswordReset = (email: string) =>
  request<void>("/auth/forgot", { method: "POST", body: JSON.stringify({ email }) });
