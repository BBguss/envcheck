import { requiredValidator } from "./required.js";
import { formatValidator } from "./format.js";
import { secretsValidator } from "./secrets.js";
import { undeclaredValidator } from "./undeclared.js";
import type { Validator } from "./types.js";

/**
 * All validators that run by default.
 * To add your own: create a file in this folder implementing `Validator`,
 * then register it here. See CONTRIBUTING.md for a walkthrough.
 */
export const validators: Validator[] = [
    requiredValidator,
    formatValidator,
    secretsValidator,
    undeclaredValidator,
];

export type { Validator, ValidationIssue, Severity } from "./types.js";
