# Contributing to Markdown Studio

**Imprint / Publication:** TedCraft, a product of Edulis Secure Systems Hub Limited
**License:** Edulis Source-Available License (ESAL-1.0) (`LicenseRef-Edulis-Source-Available-1.0`)
**Contact:** ted@tedcraft.dev (https://tedcraft.dev)

Thank you for your interest in Markdown Studio. All participants are expected to follow our [Code of Conduct](CODE_OF_CONDUCT.md) and report security vulnerabilities privately via [SECURITY.md](SECURITY.md).

---

## 1. Licensing & Contribution Terms

This repository is source-available under the Edulis Source-Available License (`ESAL-1.0`). Community bug fixes, documentation improvements, and pull requests are welcome. By submitting any pull request, patch, issue, or suggestion, you grant Edulis Secure Systems Hub Limited a perpetual, worldwide, non-exclusive, irrevocable, royalty-free, sublicensable license to use, modify, distribute, and relicense your contribution under any license tier (including `EPCL-1.0`), as set forth in Section 2 of `LICENSE_AGREEMENT.md`.

---

## 2. Branching & Pull Request Workflow

1. **Isolate Your Work**: Create a dedicated working branch from `staging` (or `main` if the repository uses single-branch flow) using `feat/<topic>`, `fix/<topic>`, `sec/<topic>`, or `docs/<topic>`. Never commit directly to protected branches (`staging`, `beta/unstable-nightly`, `main`).
2. **Keep Changes Atomic**: Limit each pull request to a single clear objective, and ship tests and documentation updates alongside the change.
3. **Commit Format**: Use concise imperative subjects (`type(scope): summary <= 72 chars`) with a short `Why:` and `Trade-off:` body explaining architectural intent.
4. **Zero Secret Leaks**: Never commit credentials, `.env` files, session cookies, unredacted `.har` captures, or local scratch artifacts.

---

## 3. Verification Before Opening a PR

Before requesting review:

- Confirm syntax checks, linters, and offline unit/selftest suites pass cleanly.
- Preserve all copyright, SPDX, and `NOTICE` attributions verbatim.
- Verify no third-party code is introduced without compatible licensing and attribution in `NOTICE`.

For commercial licensing inquiries, enterprise integration support, or custom agreements with Edulis Secure Systems Hub Limited, contact **ted@tedcraft.dev (https://tedcraft.dev)**.
