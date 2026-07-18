import { test } from "node:test";
import assert from "node:assert/strict";
import { requiredValidator } from "../src/validators/required.js";

test("flags a key missing from .env", () => {
  const expected = { API_KEY: "xxx" };
  const actual = {};
  const issues = requiredValidator.run(actual, expected);

  assert.equal(issues.length, 1);
  assert.equal(issues[0].key, "API_KEY");
  assert.equal(issues[0].severity, "error");
});

test("warns on a present but empty value", () => {
  const expected = { API_KEY: "xxx" };
  const actual = { API_KEY: "" };
  const issues = requiredValidator.run(actual, expected);

  assert.equal(issues.length, 1);
  assert.equal(issues[0].severity, "warning");
});

test("passes when everything is set", () => {
  const expected = { API_KEY: "xxx" };
  const actual = { API_KEY: "real-value" };
  const issues = requiredValidator.run(actual, expected);

  assert.equal(issues.length, 0);
});
