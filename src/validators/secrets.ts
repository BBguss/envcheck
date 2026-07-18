import type { Validator, ValidationIssue, Severity } from "./types.js";

/**
 * Known secret/token shapes worth flagging. This is intentionally a
 * shortlist of common, high-signal patterns (not a general secret
 * scanner) to keep false positives low. Add more providers as needed —
 * see CONTRIBUTING.md.
 */
const SECRET_PATTERNS: { name: string; pattern: RegExp }[] = [
    { name: "Stripe secret key", pattern: /^sk_(live|test)_[A-Za-z0-9]{10,}$/ },
    { name: "GitHub token", pattern: /^gh[pousr]_[A-Za-z0-9]{20,}$/ },
    { name: "AWS access key ID", pattern: /^AKIA[0-9A-Z]{16}$/ },
    { name: "Slack token", pattern: /^xox[baprs]-[A-Za-z0-9-]{10,}$/ },
    { name: "OpenAI-style API key", pattern: /^sk-[A-Za-z0-9]{20,}$/ },
    { name: "PEM private key block", pattern: /-----BEGIN (RSA |EC |)PRIVATE KEY-----/ },
];

function matchSecret(value: string): string | null {
    const trimmed = value.trim();
    for (const { name, pattern } of SECRET_PATTERNS) {
        if (pattern.test(trimmed)) return name;
    }
    return null;
}

function scan(
    map: Record<string, string>,
    source: string,
    severity: Severity,
    issues: ValidationIssue[]
): void {
    for (const [key, value] of Object.entries(map)) {
        if (!value) continue;
        const match = matchSecret(value);
        if (match) {
            issues.push({
                key,
                message:
                    source === ".env.example"
                        ? `Looks like a real ${match} — .env.example is typically committed to git`
                        : `Looks like a real ${match} — make sure .env is gitignored`,
                severity,
            });
        }
    }
}

/**
 * Flags values matching common secret/token formats.
 * A match in .env.example is an error (that file is usually committed);
 * a match in .env is a warning (reminder to double check .gitignore).
 */
export const secretsValidator: Validator = {
    name: "secrets",
    run(actual, expected): ValidationIssue[] {
        const issues: ValidationIssue[] = [];
        scan(expected, ".env.example", "error", issues);
        scan(actual, ".env", "warning", issues);
        return issues;
    },
};
