# Changes since the AntiGravity handoff

This version connects the formerly unintegrated academy modules to main.jsx. Keep your AntiGravity changes in a separate branch and review diffs before merging.

- New Homepage.jsx and ContentManager.jsx; expanded shared lavender/dark responsive styles.
- AcademyUI.jsx: Learn, practical 50-task bank, topic roadmap, assessments and certificate list.
- CodeStudio/runner.worker: Python, JavaScript and SQLite; module-worker build configuration fixed.
- pdf.js/pdfFonts.js: downloadable notes and certificates with embedded font subsets.
- Preparation.jsx: complete extracted text review, conservative profile fill, handbook library, PDF download and material edits.
- shared/academy.js: measured overall progress, custom-note overrides and resume candidate mapping.
- api.js: demo content APIs, handbook migration, resource edits and persistence.
- server/models.js/index.js/seed.js: content persistence, new student fields, material edits and PDF seed resources.
- server/runner.js: optional Judge0 transport with limits, polling, server-only keys and explicit errors.
- .env.example: optional compiler configuration. No service credentials included.
- tests/academy.test.mjs and updated baseline tests.

Next AntiGravity work: prioritize actual browser QA, accessibility, content depth, live MERN integration and configured compiler/AI tests. Read HANDOFF.md for exact limitations. The public source ZIP intentionally omits dist, node_modules, .git, .openai and real environment files.
