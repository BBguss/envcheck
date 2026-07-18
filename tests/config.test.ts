import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, unlinkSync } from "node:fs";
import { loadConfig, applyConfig } from "../src/config.js";
import type { ValidationIssue } from "../src/validators/types.js";

test("loadConfig returns empty defaults when file is absent", () => {
  const config = loadConfig("/tmp/does-not-exist.envprowlrc");
  assert.deepEqual(config, { ignore: [], rules: {} });
});

test("loadConfig parses ignore and rules from a real file", () => {
  const path = "/tmp/envprowl-test.envprowlrc";
  writeFileSync(path, JSON.stringify({ ignore: ["FOO"], rules: { format: "off" } }));

  const config = loadConfig(path);
  assert.deepEqual(config.ignore, ["FOO"]);
  assert.deepEqual(config.rules, { format: "off" });

  unlinkSync(path);
});

test("applyConfig drops ignored keys", () => {
  const issues: ValidationIssue[] = [
    { key: "FOO", message: "m", severity: "error", validator: "required" },
    { key: "BAR", message: "m", severity: "error", validator: "required" },
  ];
  const result = applyConfig(issues as any, { ignore: ["FOO"], rules: {} });

  assert.equal(result.length, 1);
  assert.equal(result[0].key, "BAR");
});

test("applyConfig drops issues from validators set to off", () => {
  const issues: ValidationIssue[] = [
    { key: "FOO", message: "m", severity: "warning", validator: "undeclared" },
  ];
  const result = applyConfig(issues as any, { ignore: [], rules: { undeclared: "off" } });

  assert.equal(result.length, 0);
});

test("applyConfig overrides severity per validator", () => {
  const issues: ValidationIssue[] = [
    { key: "FOO", message: "m", severity: "warning", validator: "format" },
  ];
  const result = applyConfig(issues as any, { ignore: [], rules: { format: "error" } });

  assert.equal(result.length, 1);
  assert.equal(result[0].severity, "error");
});
