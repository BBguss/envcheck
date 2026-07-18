import type { Validator, ValidationIssue } from "./types.js";

/**
 * Flags any key present in .env.example but missing (or empty) in .env.
 * This is the core "did you forget to set this up" check.
 */
export const requiredValidator: Validator = {
  name: "required",
  run(actual, expected): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (const key of Object.keys(expected)) {
      if (!(key in actual)) {
        issues.push({
          key,
          message: `Missing from .env (declared in .env.example)`,
          severity: "error",
        });
      } else if (actual[key].trim() === "") {
        issues.push({
          key,
          message: `Present but empty`,
          severity: "warning",
        });
      }
    }

    return issues;
  },
};
