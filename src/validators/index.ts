import { requiredValidator } from "./required.js";
import { formatValidator } from "./format.js";
import type { Validator } from "./types.js";

/**
 * All validators that run by default.
 * To add your own: create a file in this folder implementing `Validator`,
 * then register it here. See CONTRIBUTING.md for a walkthrough.
 */
export const validators: Validator[] = [requiredValidator, formatValidator];

export type { Validator, ValidationIssue, Severity } from "./types.js";
