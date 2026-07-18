import { test } from "node:test";
import assert from "node:assert/strict";
import { formatValidator } from "../src/validators/format.js";

test("flags a malformed URL", () => {
  const issues = formatValidator.run({ DATABASE_URL: "not-a-url" }, {});
  assert.equal(issues.length, 1);
  assert.equal(issues[0].severity, "warning");
});

test("accepts a well-formed URL", () => {
  const issues = formatValidator.run({ DATABASE_URL: "postgres://localhost:5432/app" }, {});
  assert.equal(issues.length, 0);
});

test("flags an invalid port", () => {
  const issues = formatValidator.run({ SERVER_PORT: "99999" }, {});
  assert.equal(issues.length, 1);
  assert.equal(issues[0].severity, "error");
});

test("flags a non-boolean-like flag value", () => {
  const issues = formatValidator.run({ ENABLE_CACHE: "yes-please" }, {});
  assert.equal(issues.length, 1);
});
