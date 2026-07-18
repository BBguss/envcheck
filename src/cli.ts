#!/usr/bin/env node
import { parseArgs } from "node:util";
import { parseEnvFile, toMap } from "./parser.js";
import { validators } from "./validators/index.js";
import { report, reportJson, exitCode } from "./reporter.js";
import { loadConfig, applyConfig } from "./config.js";
import type { ValidationIssue } from "./validators/index.js";

function printHelp(): void {
  console.log(`envprowl — validate your .env against .env.example

Usage:
  envprowl [options]

Options:
  --env <path>          Path to your actual env file (default: .env)
  --example <path>      Path to your example env file (default: .env.example)
  --environment <name>  Layer .env.<name> on top of --env (e.g. "production" -> .env.production)
  --config <path>       Path to your config file (default: .envprowlrc)
  --json                Print machine-readable JSON instead of colored text
  -h, --help            Show this help message
`);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      env: { type: "string", default: ".env" },
      example: { type: "string", default: ".env.example" },
      environment: { type: "string" },
      config: { type: "string", default: ".envprowlrc" },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });

  if (values.help) {
    printHelp();
    return;
  }

  let expectedEntries;
  try {
    expectedEntries = parseEnvFile(values.example as string);
  } catch (err) {
    console.error(`Could not read example file: ${(err as Error).message}`);
    process.exitCode = 1;
    return;
  }

  // Base .env — missing file is valid (if incomplete) state, treat as empty.
  let actual: Record<string, string> = {};
  try {
    actual = toMap(parseEnvFile(values.env as string));
  } catch {
    actual = {};
  }

  // Optional .env.<environment> layer — its values override the base file,
  // mirroring the common dotenv-flow convention.
  if (values.environment) {
    const envSpecificPath = `.env.${values.environment}`;
    try {
      const overrides = toMap(parseEnvFile(envSpecificPath));
      actual = { ...actual, ...overrides };
    } catch {
      console.error(
        `Warning: --environment "${values.environment}" was set but ${envSpecificPath} was not found. Continuing with ${values.env} only.`
      );
    }
  }

  const expected = toMap(expectedEntries);

  let config;
  try {
    config = loadConfig(values.config as string);
  } catch (err) {
    console.error((err as Error).message);
    process.exitCode = 1;
    return;
  }

  const rawIssues = validators.flatMap((v) =>
    v.run(actual, expected).map((issue): ValidationIssue => ({ ...issue, validator: v.name }))
  );
  const issues = applyConfig(rawIssues, config);

  if (values.json) {
    reportJson(issues);
  } else {
    report(issues);
  }
  process.exitCode = exitCode(issues);
}

main();
