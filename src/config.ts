import { readFileSync, existsSync } from "node:fs";
import type { ValidationIssue, Severity } from "./validators/types.js";

export interface EnvCheckConfig {
    /** Keys to skip entirely, across all validators. */
    ignore: string[];
    /** Per-validator severity override. "off" disables the validator's issues entirely. */
    rules: Record<string, Severity | "off">;
}

const DEFAULT_CONFIG: EnvCheckConfig = { ignore: [], rules: {} };

/**
 * Loads .envcheckrc (JSON) from the given path, if it exists.
 * Returns the default (empty) config if the file is absent.
 * Throws if the file exists but isn't valid JSON — a broken config
 * should fail loudly rather than silently behave as "no config".
 */
export function loadConfig(path = ".envcheckrc"): EnvCheckConfig {
    if (!existsSync(path)) return DEFAULT_CONFIG;

    let parsed: unknown;
    try {
        parsed = JSON.parse(readFileSync(path, "utf-8"));
    } catch (err) {
        throw new Error(`Could not parse ${path} as JSON: ${(err as Error).message}`);
    }

    const obj = (parsed ?? {}) as Partial<EnvCheckConfig>;
    return {
        ignore: Array.isArray(obj.ignore) ? obj.ignore : [],
        rules: typeof obj.rules === "object" && obj.rules !== null ? obj.rules : {},
    };
}

/**
 * Applies an EnvCheckConfig to a list of issues:
 *  - drops issues for ignored keys
 *  - drops issues from validators set to "off"
 *  - overrides severity for validators with an explicit error/warning rule
 *
 * Issues must already be tagged with `validator` (the CLI does this when
 * collecting results — see cli.ts).
 */
export function applyConfig(
    issues: ValidationIssue[],
    config: EnvCheckConfig
): ValidationIssue[] {
    return issues
        .filter((issue) => !config.ignore.includes(issue.key))
        .filter((issue) => config.rules[issue.validator!] !== "off")
        .map((issue) => {
            const override = config.rules[issue.validator!];
            if (override && override !== "off") {
                return { ...issue, severity: override };
            }
            return issue;
        });
}