export type Severity = "error" | "warning";

export interface ValidationIssue {
  key: string;
  message: string;
  severity: Severity;
  /** Name of the validator that produced this issue. Set by the CLI, not by validators themselves. */
  validator?: string;
}

export interface Validator {
  name: string;
  /**
   * Runs the validator against the actual and expected env maps.
   * `expected` comes from .env.example, `actual` from .env.
   */
  run(actual: Record<string, string>, expected: Record<string, string>): ValidationIssue[];
}
