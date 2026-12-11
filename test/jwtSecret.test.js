import { test } from "node:test";
import assert from "node:assert/strict";
import { getJwtSecret } from "../utils/jwtSecret.js";

test("returns the configured secret", () => {
  const saved = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "unit-test-secret";
  try {
    assert.equal(getJwtSecret(), "unit-test-secret");
  } finally {
    if (saved === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = saved;
  }
});

test("throws instead of falling back to a default", () => {
  const saved = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  try {
    assert.throws(() => getJwtSecret(), /JWT_SECRET is not set/);
  } finally {
    if (saved !== undefined) process.env.JWT_SECRET = saved;
  }
});
