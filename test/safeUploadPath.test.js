import { test } from "node:test";
import assert from "node:assert/strict";
import path from "path";
import { resolveInsideDir } from "../utils/safeUploadPath.js";

const base = path.resolve("/srv/app/uploads/images");

test("allows a plain file name inside the folder", () => {
  assert.equal(resolveInsideDir(base, "123-truck.png"), path.join(base, "123-truck.png"));
});

test("rejects parent-folder traversal", () => {
  assert.equal(resolveInsideDir(base, "../../.env"), null);
  assert.equal(resolveInsideDir(base, ".."), null);
  assert.equal(resolveInsideDir(base, "..\\..\\.env"), null);
});

test("rejects absolute paths and sub-folders", () => {
  assert.equal(resolveInsideDir(base, "/etc/passwd"), null);
  assert.equal(resolveInsideDir(base, "sub/file.png"), null);
});

test("rejects empty, non-string and null-byte names", () => {
  assert.equal(resolveInsideDir(base, ""), null);
  assert.equal(resolveInsideDir(base, undefined), null);
  assert.equal(resolveInsideDir(base, { $ne: 1 }), null);
  assert.equal(resolveInsideDir(base, "a.png\0.txt"), null);
});
