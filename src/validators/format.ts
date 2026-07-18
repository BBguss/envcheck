import type { Validator, ValidationIssue } from "./types.js";

/**
 * Infers an expected format from the variable name (heuristic, not magic)
 * and flags values that clearly don't match. Intentionally conservative:
 * it only checks a few common naming conventions so it doesn't produce
 * noisy false positives.
 *
 * This is a good place to add new heuristics — see CONTRIBUTING.md.
 */
export const formatValidator: Validator = {
  name: "format",
  run(actual): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (const [key, value] of Object.entries(actual)) {
      if (value.trim() === "") continue;
      const upperKey = key.toUpperCase();

      if (upperKey.endsWith("_URL") || upperKey.endsWith("_URI")) {
        if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(value)) {
          issues.push({
            key,
            message: `Looks like it should be a URL (got "${value}")`,
            severity: "warning",
          });
        }
      }

      if (upperKey.endsWith("_PORT")) {
        const num = Number(value);
        if (!Number.isInteger(num) || num < 1 || num > 65535) {
          issues.push({
            key,
            message: `Expected a valid port number (got "${value}")`,
            severity: "error",
          });
        }
      }

      if (upperKey.startsWith("IS_") || upperKey.startsWith("ENABLE_")) {
        if (!["true", "false", "1", "0"].includes(value.toLowerCase())) {
          issues.push({
            key,
            message: `Expected a boolean-like value (got "${value}")`,
            severity: "warning",
          });
        }
      }
    }

    return issues;
  },
};
