# Contributing to recon-math

Issues and PRs welcome. This library is intentionally narrow — pure peptide reconstitution and pharmacokinetic math, zero dependencies — so contributions should fit that scope.

## What's in scope

- Bug fixes to existing calculations
- New pure math functions related to peptide reconstitution or pharmacokinetics (e.g., specific multi-dose regimens, additional decay models)
- Test coverage improvements
- Documentation, README clarifications, or worked examples

## What's out of scope

- UI components, React hooks, or framework integrations (use this library inside your own UI)
- Compound-specific data (half-life tables, drug databases) — this library is math, not data
- Any runtime dependencies — the library must remain dependency-free
- Medical advice, dosage recommendations, or compound endorsements

## Development setup

```bash
git clone https://github.com/Coolpress/recon-math.git
cd recon-math
npm install
npm test
```

## Before opening a PR

1. **Tests pass**: `npm test`
2. **Type check passes**: `npm run typecheck`
3. **Build succeeds**: `npm run build`
4. **New code has tests** — every new function or branch should have at least one test case in `tests/`
5. **No new dependencies** unless absolutely justified (and even then, the answer is probably "no")

## Reporting calculation bugs

Calculation bugs get priority. When opening an issue:

1. Use the "Calculation bug" issue template
2. Include the exact inputs (vial strength, bac water volume, dose, syringe type)
3. Include the expected output and the actual output
4. If possible, cite a source (FDA prescribing info, pharmacy reference, research paper) supporting the expected value

## Coding style

- TypeScript strict mode, no `any`
- Pure functions where possible
- Validate inputs at function boundaries; throw descriptive errors
- JSDoc comments on every exported function with at least one `@example`

## License

By contributing, you agree your contributions will be licensed under the MIT License (same as the project).
