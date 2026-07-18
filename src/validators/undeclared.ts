import type { Validator, ValidationIssue } from "./types.js";

/**
 * Flags keys that exist in .env but were never declared in .env.example.
 * Usually harmless (leftover from an old feature, or machine-specific
 * overrides), but worth a nudge — either add it to .env.example so the
 * next person knows it exists, or remove it if it's stale.
 */
export const undeclaredValidator: Validator = {
    name: "undeclared",
    run(actual, expected): ValidationIssue[] {
        const issues: ValidationIssue[] = [];

        for (const key of Object.keys(actual)) {
            if (!(key in expected)) {
                issues.push({
                    key,
                    message: `Present in .env but not declared in .env.example`,
                    severity: "warning",
                });
            }
        }

        return issues;
    },
};