import { readFileSync, existsSync } from "node:fs";

export interface EnvEntry {
  key: string;
  value: string;
  line: number;
}

/**
 * Parses a .env-style file into a list of key/value entries.
 * Ignores comments (#) and blank lines. Strips surrounding quotes.
 */
export function parseEnvFile(path: string): EnvEntry[] {
  if (!existsSync(path)) {
    throw new Error(`File not found: ${path}`);
  }

  const raw = readFileSync(path, "utf-8");
  const lines = raw.split(/\r?\n/);
  const entries: EnvEntry[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) return;

    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();

    // Strip matching surrounding quotes
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    entries.push({ key, value, line: index + 1 });
  });

  return entries;
}

/** Convenience: parse a file into a simple key -> value map. */
export function toMap(entries: EnvEntry[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const entry of entries) {
    map[entry.key] = entry.value;
  }
  return map;
}
