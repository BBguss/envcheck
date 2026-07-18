export type Severity = "error" | "warning";

export interface ValidationIssue {
  key: string;
  message: string;
  severity: Severity;
}

export interface Validator {
  name: string;
  /**
   * Runs the validator against the actual and expected env maps.
   * `expected` comes from .env.example, `actual` from .env.
   */
  run(actual: Record<string, string>, expected: Record<string, string>): ValidationIssue[];
}
