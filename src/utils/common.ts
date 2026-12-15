export async function readError (res: Response) {
  const text = await res.text().catch(() => "");
  return text || `Request failed (${res.status})`;
}
