# envcheck

[![npm version](https://img.shields.io/npm/v/envcheck.svg)](https://www.npmjs.com/package/envcheck)
[![CI](https://img.shields.io/github/actions/workflow/status/USERNAME/envcheck/ci.yml?branch=main)](../../actions)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

**Catch missing or malformed environment variables before your app crashes on startup.**

Most projects ship a `.env.example`, but nothing actually enforces that a
developer's local `.env` matches it. `envcheck` closes that gap — one
command, zero config, zero runtime dependencies.

```console
$ envcheck
Errors (2)
  ✖ DATABASE_URL — Missing from .env (declared in .env.example)
  ✖ SERVER_PORT — Expected a valid port number (got "abc")

Warnings (1)
  ⚠ API_KEY — Present but empty

2 error(s) found.
```

---

## Table of contents

- [Why envcheck](#why-envcheck)
- [Installation](#installation)
- [Usage](#usage)
- [CI / pre-run integration](#ci--pre-run-integration)
- [Validators](#validators)
- [Configuration](#configuration)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Why envcheck

Every team eventually hits the same failure mode: someone pulls the repo,
forgets to fill in a required variable, and gets a confusing runtime error
ten layers deep instead of a clear message up front. `envcheck` turns that
into a five-second, human-readable check that runs *before* your app does:

- **No forgotten variables.** Anything declared in `.env.example` is
  verified present and non-empty in `.env`.
- **No silent type mistakes.** Common patterns (`*_URL`, `*_PORT`,
  `IS_*` / `ENABLE_*`) are checked against sane formats.
- **No new dependencies.** Built on Node's built-in `fs` and `util`
  modules only — nothing to audit, nothing to update.
- **CI-friendly.** Exits non-zero on error, so it fails builds the same
  way a linter would.

## Installation

```bash
npm install --save-dev envcheck
```

Or run it without installing, via `npx`:

```bash
npx envcheck
```

Requires Node.js 18 or later.

## Usage

```bash
envcheck                          # reads .env and .env.example from the cwd
envcheck --env .env.local         # point to a different actual-values file
envcheck --example .env.sample    # point to a different example/template file
envcheck --help                   # show all options
```

Exit codes:

| Code | Meaning                          |
| ---- | --------------------------------- |
| `0`  | No errors (warnings may still print) |
| `1`  | One or more errors found          |

## CI / pre-run integration

Because `envcheck` exits non-zero on error, it drops cleanly into existing
scripts and pipelines.

**npm scripts:**

```json
{
  "scripts": {
    "predev": "envcheck",
    "prestart": "envcheck",
    "dev": "next dev",
    "start": "node server.js"
  }
}
```

**GitHub Actions:**

```yaml
- name: Validate environment configuration
  run: npx envcheck --example .env.example --env .env.ci
```

## Validators

`envcheck` ships with two validators enabled by default. Each one is a
small, independent module — see [Contributing](#contributing) to add your own.

| Validator  | Severity | Checks                                                              |
| ---------- | -------- | -------------------------------------------------------------------- |
| `required` | Error / Warning | Every key in `.env.example` exists in `.env`; empty values are flagged as warnings |
| `format`   | Error / Warning | `*_URL` / `*_URI` look like URLs, `*_PORT` is a valid port number, `IS_*` / `ENABLE_*` are boolean-like |

## Configuration

`envcheck` is intentionally config-free for now — behavior is inferred from
your existing `.env` / `.env.example` files and variable naming conventions.
A `.envcheckrc` config format (custom rules, ignored keys, severity overrides)
is on the [roadmap](#roadmap) and would make a great first contribution.

## Roadmap

Not yet built — contributions very welcome:

- [ ] `.envcheckrc` for custom rules and severity overrides
- [ ] Detect values that look like leaked secrets (e.g. `sk-live-...`)
- [ ] Warn on keys present in `.env` but undeclared in `.env.example`
- [ ] Support `.env.<environment>` file variants
- [ ] JSON output mode for machine-readable CI integration

## Contributing

Issues labeled
[`good first issue`](../../issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
are scoped to be approachable in a single sitting. [CONTRIBUTING.md](./CONTRIBUTING.md)
covers local setup, project structure, and a walkthrough for adding a new
validator.

## License

[MIT](./LICENSE)