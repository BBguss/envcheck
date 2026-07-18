import { test } from "node:test";
import assert from "node:assert/strict";
import { undeclaredValidator } from "../src/validators/undeclared.js";

test("flags a key in .env not present in .env.example", () => {
  const actual = { SECRET_LOCAL_OVERRIDE: "x" };
  const expected = {};
  const issues = undeclaredValidator.run(actual, expected);

  assert.equal(issues.length, 1);
  assert.equal(issues[0].severity, "warning");
});

test("does not flag a key that is declared", () => {
  const actual = { API_KEY: "x" };
  const expected = { API_KEY: "" };
  const issues = undeclaredValidator.run(actual, expected);

  assert.equal(issues.length, 0);
});
