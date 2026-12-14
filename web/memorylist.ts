// Settings › Memory (Memory.tsx), pure: the notes list filter and sort. Tests: memorylist.test.ts.
import type { MemoryNoteMeta, MemoryType } from "./api.ts";
import { fold } from "./find.ts";

export type TypeFilter = MemoryType | "all";

/** The notes that match the search words (all words, in name, description or type) and the type filter, newest first. */
export function filterNotes(notes: MemoryNoteMeta[], q: string, type: TypeFilter = "all"): MemoryNoteMeta[] {
  const words = fold(q).split(/\s+/).filter(Boolean);
  const hit = (n: MemoryNoteMeta) => {
    const text = fold(`${n.name} ${n.description} ${n.type ?? ""}`);
    return words.every((w) => text.includes(w));
  };
  return notes.filter((n) => (type === "all" || n.type === type) && hit(n)).sort((a, b) => b.mtimeMs - a.mtimeMs);
}
