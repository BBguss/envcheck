import type { ValidationIssue } from "./validators/index.js";

const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const GREEN = "\x1b[32m";
const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";

export function report(issues: ValidationIssue[]): void {
  if (issues.length === 0) {
    console.log(`${GREEN}✔ All environment variables look good.${RESET}`);
    return;
  }

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");

  if (errors.length > 0) {
    console.log(`${BOLD}${RED}Errors (${errors.length})${RESET}`);
    for (const issue of errors) {
      console.log(`  ${RED}✖ ${issue.key}${RESET} — ${issue.message}`);
    }
  }

  if (warnings.length > 0) {
    if (errors.length > 0) console.log("");
    console.log(`${BOLD}${YELLOW}Warnings (${warnings.length})${RESET}`);
    for (const issue of warnings) {
      console.log(`  ${YELLOW}⚠ ${issue.key}${RESET} — ${issue.message}`);
    }
  }

  console.log("");
  console.log(
    errors.length > 0
      ? `${RED}${errors.length} error(s) found.${RESET}`
      : `${YELLOW}${warnings.length} warning(s) found.${RESET}`
  );
}

/** Machine-readable output for CI tooling — one JSON object, no color codes. */
export function reportJson(issues: ValidationIssue[]): void {
  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");

  console.log(
    JSON.stringify(
      {
        ok: errors.length === 0,
        errorCount: errors.length,
        warningCount: warnings.length,
        issues,
      },
      null,
      2
    )
  );
}

/** Exit code helper: non-zero if there are any errors. */
export function exitCode(issues: ValidationIssue[]): number {
  return issues.some((i) => i.severity === "error") ? 1 : 0;
}