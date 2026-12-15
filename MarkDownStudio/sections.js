(() => {
  const S = (id, category, title, headingMatch, guidance, lines) => ({
    id,
    category,
    title,
    headingMatch,
    guidance,
    markdown: lines.join('\n')
  });

  window.MarkDownStudioSections = [
    // ── README Sections (26) ──
    S('title-description', 'readme', 'Title & Description', 'project name',
      'Open with a 1-sentence value proposition and who the project helps.',
      [
        '# Project Name',
        '',
        '> One-sentence value proposition describing what this project does.',
        '',
        '**Project Name** is a lightweight tool that solves **X** for **Y** by doing **Z**.',
        '',
        '## Why this exists',
        '- **Problem**: Describe the friction.',
        '- **Solution**: Explain what this project provides.',
        '- **Outcome**: What users get immediately.'
      ]),
    S('badges', 'readme', 'Badges', 'badges',
      'Surface CI status, license, and package version at the top of a README.',
      [
        '## Badges',
        '',
        '![CI](https://img.shields.io/github/actions/workflow/status/OWNER/REPO/ci.yml?branch=main)',
        '![License](https://img.shields.io/github/license/OWNER/REPO)',
        '![Version](https://img.shields.io/npm/v/PACKAGE_NAME)',
        '![Downloads](https://img.shields.io/npm/dw/PACKAGE_NAME)',
        '',
        '> Replace `OWNER/REPO` and `PACKAGE_NAME` to match your project.'
      ]),
    S('features', 'readme', 'Features', 'features',
      'Highlight 3–5 concrete capabilities with short, scannable bullets.',
      [
        '## Features',
        '',
        '- **Local-first**: Runs completely offline with zero telemetry.',
        '- **Fast setup**: Single command from clone to working build.',
        '- **Deterministic output**: Reproducible artifacts across environments.'
      ]),
    S('installation', 'readme', 'Installation', 'installation',
      'List runtime prerequisites first, then exact copy-paste install commands.',
      [
        '## Installation',
        '',
        '### Requirements',
        '- Node.js 18+ (or your runtime requirements)',
        '- npm / pnpm / yarn',
        '',
        '### Install',
        '',
        '```bash',
        'git clone https://github.com/OWNER/REPO.git',
        'cd REPO && npm install',
        '```'
      ]),
    S('usage', 'readme', 'Usage / Examples', 'usage',
      'Show the shortest working command or code snippet before advanced flags.',
      [
        '## Usage',
        '',
        '### Basic usage',
        '',
        '```bash',
        'npm run dev',
        '```',
        '',
        '### Example (API)',
        '',
        '```ts',
        'import { createClient } from "your-library";',
        '',
        'const client = createClient({ mode: "local" });',
        'const result = await client.run({ input: "hello" });',
        'console.log(result);',
        '```'
      ]),
    S('api-reference', 'readme', 'API Reference', 'api reference',
      'Summarize public endpoints or exported functions with parameters.',
      [
        '## API Reference',
        '',
        '### `GET /api/health`',
        '',
        'Returns service readiness and active version metadata.',
        '',
        '```json',
        '{ "status": "ok", "version": "1.0.0" }',
        '```'
      ]),
    S('configuration', 'readme', 'Configuration', 'configuration',
      'Document config files, defaults, and how to override them.',
      [
        '## Configuration',
        '',
        'Copy `.env.example` to `.env` and adjust the defaults:',
        '',
        '```toml',
        '[server]',
        'host = "127.0.0.1"',
        'port = 8787',
        '```'
      ]),
    S('environment-variables', 'readme', 'Environment Variables', 'environment variables',
      'List required and optional environment variables with safe defaults.',
      [
        '## Environment Variables',
        '',
        '| Variable | Required | Default | Description |',
        '| --- | --- | --- | --- |',
        '| `APP_ENV` | No | `local` | Target deployment (`local`, `staging`, `prod`) |',
        '| `LOG_LEVEL` | No | `info` | Output verbosity (`info`, `debug`) |'
      ]),
    S('screenshots', 'readme', 'Screenshots', 'screenshots',
      'Show key screens or CLI output with concise captions.',
      [
        '## Screenshots',
        '',
        '![Main Workspace](docs/assets/screenshot-main.png)',
        '',
        '*Main workspace showing split-pane Markdown authoring.*'
      ]),
    S('demo', 'readme', 'Demo', 'demo',
      'Link to a live sandbox, video walkthrough, or reproducible example.',
      [
        '## Demo',
        '',
        'Try the live demo or run the bundled sample locally:',
        '',
        '```bash',
        'npm run demo',
        '```'
      ]),
    S('tech-stack', 'readme', 'Tech Stack', 'tech stack',
      'Summarize core languages, frameworks, and runtime dependencies.',
      [
        '## Tech Stack',
        '',
        '- **Runtime**: Chromium Manifest V3 / Vanilla JS',
        '- **Parser**: `markdown-it` + `highlight.js` + `KaTeX` + `Mermaid`',
        '- **Storage**: Browser `IndexedDB` (zero external calls)'
      ]),
    S('roadmap', 'readme', 'Roadmap', 'roadmap',
      'Share upcoming milestones and completed capabilities at a glance.',
      [
        '## Roadmap',
        '',
        '- [x] Core local-first parser and split view',
        '- [x] Offline Mermaid & KaTeX rendering',
        '- [ ] Custom theme presets and keyboard palette'
      ]),
    S('contributing', 'readme', 'Contributing', 'contributing',
      'Set expectations for PR scope, tests, and formatting checks.',
      [
        '## Contributing',
        '',
        'Contributions are welcome!',
        '',
        '### Guidelines',
        '- Keep PRs focused and include a clear description.',
        '- Add or update tests when behavior changes.',
        '- Run `npm run lint` and `npm test` before submitting.'
      ]),
    S('license', 'readme', 'License', 'license',
      'State the exact SPDX license and link to the LICENSE file.',
      [
        '## License',
        '',
        'Distributed under the MIT License. See `LICENSE` for details.'
      ]),
    S('authors', 'readme', 'Authors', 'authors',
      'Credit primary maintainers and link to their profiles.',
      [
        '## Authors',
        '',
        '- **Maintainer Name** — [@handle](https://github.com/handle)'
      ]),
    S('acknowledgements', 'readme', 'Acknowledgements', 'acknowledgements',
      'Thank upstream libraries, inspirations, or contributors.',
      [
        '## Acknowledgements',
        '',
        '- Built on open-source Markdown, KaTeX, and Mermaid ecosystems.'
      ]),
    S('faq', 'readme', 'FAQ', 'faq',
      'Answer recurring setup, compatibility, or troubleshooting questions.',
      [
        '## FAQ',
        '',
        '### Does this send any data over the network?',
        'No. Everything runs locally in your browser with zero external requests.'
      ]),
    S('support', 'readme', 'Support', 'support',
      'Point users to issues, discussions, or security reporting channels.',
      [
        '## Support',
        '',
        'Open an issue in the repository tracker with your OS, version, and reproduction steps.'
      ]),
    S('changelog', 'readme', 'Changelog', 'changelog',
      'Summarize notable changes per version or link to CHANGELOG.md.',
      [
        '## Changelog',
        '',
        '### `v1.0.0`',
        '- Initial release with split editing, outline navigation, and PDF export.'
      ]),
    S('related-projects', 'readme', 'Related Projects', 'related projects',
      'Link companion tools or complementary packages in your ecosystem.',
      [
        '## Related Projects',
        '',
        '- [Project A](https://example.com) — Short description of companion tool.'
      ]),
    S('run-locally', 'readme', 'Run Locally', 'run locally',
      'Provide exact local dev commands from clone to live server.',
      [
        '## Run Locally',
        '',
        '```bash',
        'git clone https://github.com/OWNER/REPO.git',
        'cd REPO',
        'npm install && npm run dev',
        '```'
      ]),
    S('deployment', 'readme', 'Deployment', 'deployment',
      'Document build artifacts and production deployment steps.',
      [
        '## Deployment',
        '',
        '```bash',
        'npm run build',
        '```',
        '',
        'Deploy the generated `dist/` bundle to your static host or container.'
      ]),
    S('testing', 'readme', 'Testing', 'testing',
      'Show how to run unit, integration, and end-to-end test suites.',
      [
        '## Testing',
        '',
        '```bash',
        'npm test',
        '```'
      ]),
    S('security', 'readme', 'Security', 'security',
      'Explain threat boundaries and responsible vulnerability disclosure.',
      [
        '## Security',
        '',
        'Report security issues privately to the maintainers rather than opening a public issue.'
      ]),
    S('performance', 'readme', 'Performance', 'performance',
      'Share measured benchmarks, memory budgets, or optimization notes.',
      [
        '## Performance',
        '',
        '- Cold boot: `< 50ms`',
        '- Network payload: `0 KB` (100% local assets)'
      ]),
    S('custom-blank', 'readme', 'Custom Section (Blank)', 'new section',
      'Insert a clean heading and placeholder paragraph to author from scratch.',
      [
        '## New Section',
        '',
        'Write your content here...'
      ]),

    // ── Technical Documentation Sections (10) ──
    S('overview', 'docs', 'Overview', 'overview',
      'Define system scope, intended audience, and architectural boundaries.',
      [
        '## Overview',
        '',
        'This specification defines the local-first data flow, storage boundaries, and invariants for the module.'
      ]),
    S('prerequisites', 'docs', 'Prerequisites', 'prerequisites',
      'List required tools, permissions, and system versions before starting.',
      [
        '## Prerequisites',
        '',
        '- Chromium 120+ or compatible browser',
        '- Python 3.11+ (for standalone bundle generation)'
      ]),
    S('quick-start', 'docs', 'Quick Start', 'quick start',
      'Give operators the fastest path to a verified working state.',
      [
        '## Quick Start',
        '',
        '1. Open `chrome://extensions` and enable **Developer mode**.',
        '2. Click **Load unpacked** and select the extension directory.'
      ]),
    S('architecture', 'docs', 'Architecture', 'architecture',
      'Describe major components and how state moves between them.',
      [
        '## Architecture',
        '',
        '- **Input Layer**: Reads local files via the Browser File API.',
        '- **Renderer**: Parses Markdown and sanitizes SVG/HTML output.',
        '- **Persistence**: Stores drafts in `IndexedDB`.'
      ]),
    S('data-models', 'docs', 'Data Models', 'data models',
      'Document core schemas, field types, and persistence keys.',
      [
        '## Data Models',
        '',
        '```json',
        '{',
        '  "id": "doc-uuid",',
        '  "name": "README.md",',
        '  "updatedAt": 1734240000000',
        '}',
        '```'
      ]),
    S('endpoints', 'docs', 'Endpoints', 'endpoints',
      'List HTTP routes, methods, auth headers, and status codes.',
      [
        '## Endpoints',
        '',
        '- `GET /api/status` — `200 OK` session state.',
        '- `POST /api/runs` — `201 Created` or `409 Conflict` if active.'
      ]),
    S('error-handling', 'docs', 'Error Handling', 'error handling',
      'Explain failure modes, retry rules, and operator recovery steps.',
      [
        '## Error Handling',
        '',
        '> All mutating requests return structured JSON errors with actionable remediation.'
      ]),
    S('authentication', 'docs', 'Authentication', 'authentication',
      'Detail token headers, session lifetimes, and origin checks.',
      [
        '## Authentication',
        '',
        'Pass the per-session CSRF token in `X-Session-Token` for all mutating requests.'
      ]),
    S('rate-limiting', 'docs', 'Rate Limiting', 'rate limiting',
      'Document request quotas, burst limits, and backoff headers.',
      [
        '## Rate Limiting',
        '',
        'Clients exceeding `60 req/min` receive `429 Too Many Requests` with a `Retry-After` header.'
      ]),
    S('glossary', 'docs', 'Glossary', 'glossary',
      'Define domain terms and acronyms so readers share exact vocabulary.',
      [
        '## Glossary',
        '',
        '- **Local-first**: Execution and storage occur strictly on-device without remote servers.',
        '- **Scroll Spy**: Automatic outline highlighting synchronized to the active viewport heading.'
      ]),

    // ── AI / LLM Sections (7) ──
    S('system-prompt', 'ai', 'System Prompt Template', 'system prompt',
      'Capture role, constraints, and refusal rules for repeatable agent runs.',
      [
        '## System Prompt Template',
        '',
        '```text',
        'Role: Senior Systems Reviewer',
        'Constraints: Cite only observed files and tool output.',
        '```'
      ]),
    S('few-shot', 'ai', 'Few-Shot Examples', 'few-shot',
      'Provide 2–3 input/output pairs to anchor formatting and edge cases.',
      [
        '## Few-Shot Examples',
        '',
        '- **Input**: `status=409`',
        '- **Expected Output**: Surface recovery banner with Reset action.'
      ]),
    S('context-window', 'ai', 'Context Window Notes', 'context window',
      'Document token budgets, chunking rules, and truncation priorities.',
      [
        '## Context Window Notes',
        '',
        '- Reserve `20%` of context budget for tool outputs and verification logs.',
        '- Summarize long files by symbol table before reading full bodies.'
      ]),
    S('model-comparison', 'ai', 'Model Comparison Table', 'model comparison',
      'Compare latency, context limits, and accuracy trade-offs per model.',
      [
        '## Model Comparison Table',
        '',
        '| Tier | Best For | Latency |',
        '| --- | --- | --- |',
        '| Fast | Extraction & UI scaffolding | Low |',
        '| Deep | Multi-file architecture & audits | Medium |'
      ]),
    S('prompt-variables', 'ai', 'Prompt Variables', 'prompt variables',
      'List template placeholders, types, and fallback values.',
      [
        '## Prompt Variables',
        '',
        '- `{{PROJECT_NAME}}` — Target repository or module name.',
        '- `{{TARGET_ENV}}` — Execution environment (`local`, `staging`).'
      ]),
    S('output-spec', 'ai', 'Output Format Spec', 'output format',
      'Pin the exact JSON keys or Markdown structure expected downstream.',
      [
        '## Output Format Spec',
        '',
        '```json',
        '{ "status": "pass", "checks": [], "summary": "..." }',
        '```'
      ]),
    S('chain-of-thought', 'ai', 'Chain of Thought Notes', 'chain of thought',
      'Record reasoning checkpoints, verification gates, and stop conditions.',
      [
        '## Chain of Thought Notes',
        '',
        '1. Verify preconditions before mutating state.',
        '2. Cross-check outputs against schema constraints.',
        '3. Report only directly observed results.'
      ])
  ];
})();
