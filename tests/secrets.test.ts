import { test } from "node:test";
import assert from "node:assert/strict";
import { secretsValidator } from "../src/validators/secrets.js";

test("flags a real-looking Stripe key in .env.example as an error", () => {
  const expected = { STRIPE_KEY: "sk_live_51H8x9aBcDeFgHiJkLmN" };
  const issues = secretsValidator.run({}, expected);

  assert.equal(issues.length, 1);
  assert.equal(issues[0].severity, "error");
});

test("flags a real-looking token in .env as a warning", () => {
  const actual = { GH_TOKEN: "ghp_1234567890abcdefghijklmnopqrstuv" };
  const issues = secretsValidator.run(actual, {});

  assert.equal(issues.length, 1);
  assert.equal(issues[0].severity, "warning");
});

test("does not flag placeholder-looking values", () => {
  const expected = { STRIPE_KEY: "your-stripe-key-here" };
  const issues = secretsValidator.run({}, expected);

  assert.equal(issues.length, 0);
});
