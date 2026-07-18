# envcheck

[![npm version](https://img.shields.io/npm/v/envcheck.svg)](https://www.npmjs.com/package/envcheck)
[![CI](https://img.shields.io/github/actions/workflow/status/BBguss/envcheck/ci.yml?branch=main)](../../actions)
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
- [Environment-specific files](#environment-specific-files)
- [JSON output](#json-output)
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
envcheck --environment production # layer .env.production on top of .env
envcheck --config custom.json     # use a config file other than .envcheckrc
envcheck --json                   # machine-readable output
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
 
`envcheck` ships with four validators enabled by default. Each one is a
small, independent module — see [Contributing](#contributing) to add your own.
 
| Validator    | Severity        | Checks                                                                                     |
| ------------ | ---------------- | --------------------------------------------------------------------------------------------- |
| `required`   | Error / Warning  | Every key in `.env.example` exists in `.env`; empty values are flagged as warnings              |
| `format`     | Error / Warning  | `*_URL` / `*_URI` look like URLs, `*_PORT` is a valid port number, `IS_*` / `ENABLE_*` are boolean-like |
| `secrets`    | Error / Warning  | Values matching common leaked-secret formats (Stripe, GitHub, AWS, Slack, PEM keys). A match in `.env.example` is an **error** (that file is usually committed); a match in `.env` is a **warning** |
| `undeclared` | Warning          | Keys present in `.env` but never declared in `.env.example`                                   |
 
## Configuration
 
Drop a `.envcheckrc` (JSON) in your project root to customize behavior —
see [`.envcheckrc.example`](./.envcheckrc.example):
 
```json
{
  "ignore": ["LEGACY_FEATURE_FLAG"],
  "rules": {
    "undeclared": "off",
    "format": "error"
  }
}
```
 
- **`ignore`** — keys to skip entirely, across every validator.
- **`rules`** — per-validator severity override. Set a validator to
  `"error"`, `"warning"`, or `"off"`.
Point to a config file elsewhere with `--config path/to/file`.
 
## Environment-specific files
 
Layer environment-specific overrides on top of your base `.env` with
`--environment <name>`, which merges in `.env.<name>` if it exists
(values there win over the base file):
 
```bash
envcheck --environment production   # merges .env + .env.production
```
 
## JSON output
 
For CI systems or scripts that want structured output instead of colored
text, pass `--json`:
 
```bash
$ envcheck --json
{
  "ok": false,
  "errorCount": 1,
  "warningCount": 1,
  "issues": [
    {
      "key": "DATABASE_URL",
      "message": "Missing from .env (declared in .env.example)",
      "severity": "error",
      "validator": "required"
    }
  ]
}
```
 
## Roadmap
 
Not yet built — contributions very welcome:
 
- [ ] Suggest a fix inline (e.g. auto-generate a `.env` stub from `.env.example`)
- [ ] Editor/IDE integration (VS Code extension surfacing issues inline)
- [ ] Plugin system for organization-specific validators
- [ ] Support for `.env` files with multiline values
Have an idea that's not listed? Open an issue — "don't quite fit the
existing validators" is exactly the kind of thing this project wants to hear
about.
 
## Contributing
 
Issues labeled
[`good first issue`](../../issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
are scoped to be approachable in a single sitting. [CONTRIBUTING.md](./CONTRIBUTING.md)
covers local setup, project structure, and a walkthrough for adding a new
validator.
 
## License
 
[MIT](./LICENSE)