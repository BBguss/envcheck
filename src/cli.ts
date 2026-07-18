#!/usr/bin/env node
import { parseArgs } from "node:util";
import { parseEnvFile, toMap, type EnvEntry } from "./parser.js";
import { validators } from "./validators/index.js";
import { report, exitCode } from "./reporter.js";
import type { ValidationIssue } from "./validators/index.js";

function printHelp(): void {
  console.log(`envcheck — validate your .env against .env.example

Usage:
  envcheck [options]

Options:
  --env <path>       Path to your actual env file (default: .env)
  --example <path>    Path to your example env file (default: .env.example)
  -h, --help          Show this help message
`);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      env: { type: "string", default: ".env" },
      example: { type: "string", default: ".env.example" },
      help: { type: "boolean", short: "h", default: false },
    },
  });

  if (values.help) {
    printHelp();
    return;
  }

  let actualEntries: EnvEntry[];
  let expectedEntries: EnvEntry[];

  try {
    expectedEntries = parseEnvFile(values.example as string);
  } catch (err) {
    console.error(`Could not read example file: ${(err as Error).message}`);
    process.exitCode = 1;
    return;
  }

  try {
    actualEntries = parseEnvFile(values.env as string);
  } catch {
    // No .env yet is a valid (if incomplete) state — treat as empty.
    actualEntries = [];
  }

  const actual = toMap(actualEntries);
  const expected = toMap(expectedEntries);

  const issues: ValidationIssue[] = validators.flatMap((v) => v.run(actual, expected));

  report(issues);
  process.exitCode = exitCode(issues);
}

main();
