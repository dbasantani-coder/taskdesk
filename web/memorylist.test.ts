import { test } from "node:test";
import assert from "node:assert/strict";
import type { MemoryNoteMeta } from "./api.ts";
import { filterNotes } from "./memorylist.ts";

const note = (name: string, description: string, more: Partial<MemoryNoteMeta> = {}): MemoryNoteMeta => ({
  name,
  file: `${name}.md`,
  description,
  type: "reference",
  updated: null,
  source: null,
  project: null,
  mtimeMs: 1,
  bytes: 10,
  ...more,
});

test("filterNotes: a Turkish İ or ı in a note is found however the query is typed", () => {
  const istanbul = note("office-address", "İstanbul office address", { mtimeMs: 2 });
  const kirmizi = note("button-color", "Kırmızı button", { mtimeMs: 1 });
  const byName = note("İstanbul-notu", "Main location", { mtimeMs: 3 });
  const notes = [kirmizi, istanbul, byName];

  for (const typed of ["istanbul", "İstanbul", "ISTANBUL", "ıstanbul"]) {
    assert.deepEqual(
      filterNotes(notes, typed).map((n) => n.name),
      ["İstanbul-notu", "office-address"],
      typed,
    );
  }
  assert.deepEqual(
    filterNotes(notes, "istanbul office").map((n) => n.name),
    ["office-address"],
  );
  assert.deepEqual(
    filterNotes(notes, "kirmizi").map((n) => n.name),
    ["button-color"],
  );
  assert.deepEqual(
    filterNotes(notes, "KIRMIZI").map((n) => n.name),
    ["button-color"],
  );
  assert.deepEqual(filterNotes(notes, "ankara"), []);
});

test("filterNotes: keeps type filter and newest-first order", () => {
  const older = note("note-old", "İstanbul old note", { type: "project", mtimeMs: 10 });
  const newer = note("note-new", "İstanbul new note", { type: "project", mtimeMs: 20 });
  const other = note("note-ref", "İstanbul ref note", { type: "reference", mtimeMs: 30 });

  assert.deepEqual(
    filterNotes([older, newer, other], "istanbul", "project").map((n) => n.name),
    ["note-new", "note-old"],
  );
  assert.deepEqual(
    filterNotes([older, newer, other], "  ").map((n) => n.name),
    ["note-ref", "note-new", "note-old"],
  );
});
