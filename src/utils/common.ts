import { TLC_TAG_COLORS } from "./customer.ts";
import { TAX_TAG_COLORS } from "./tax.ts";

export async function readError (res: Response) {
  const text = await res.text().catch(() => "");
  return text || `Request failed (${res.status})`;
}

export type TagColor = { bg: string; text: string; border: string };

// Names used by both lists (New, In progress, Docs missing) have identical colors in each,
// so merging them into one lookup is safe.
const ALL: Record<string, TagColor> = {
  ...TLC_TAG_COLORS,
  ...TAX_TAG_COLORS,
  // old tag still saved on some customers
  "Needs review": TAX_TAG_COLORS["Review"],
};

const FALLBACK: TagColor = { bg: "#e2e8f0", text: "#334155", border: "#cbd5e1" };

// unknown tags fall back to grey
export const getTagColor = (tag: string): TagColor => ALL[tag] ?? FALLBACK;
