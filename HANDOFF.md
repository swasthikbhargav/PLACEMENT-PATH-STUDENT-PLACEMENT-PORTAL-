# PlacementPath — current handoff

This ZIP includes the final requested practice/layout revision dated 24 September 2026. It supersedes the earlier v3 ZIP. See CHANGES-V4.md before merging with work done separately in AntiGravity. The copies do not automatically synchronize.

## Current formats
| Subject | Practice | Study |
|---|---|---|
| DSA | Coding only | Concepts, examples, reference code |
| Aptitude | 15 mixed sets of 50 MCQs | Arithmetic/reasoning notes and PDF |
| CN, CC, OOPs, OS | 50 MCQs per subject set | 50 short definitions, real examples and diagrams each |
| SQL | 25 query tasks + 25 MCQs per set | 50 illustrated concepts, including DDL/DML/joins |
| English/HR | Microphone recording, playback/download, optional transcription | 12 speaking prompts and structured practice tips |

CN, CC, OOPs and OS practice never renders a code/query editor or typed-answer form. MCQ results show explanations after checking. DSA and SQL use browser workers; Python, JavaScript and SQLite run locally. Java/C/C++ require the configured remote compiler. Aptitude questions use 25 parameterized question types; 750 items do not mean 750 unique algorithms or verified PYQs.

## Student experience
Public scrolling homepage, resume-first onboarding, conservative resume extraction and profile fill, topic-based roadmap, numbered study-card paths, practice set navigator, downloadable handbooks, assessments and percentage certificates. The dashboard uses asymmetrical feature blocks, two-column sections and card grids inspired by the user's layout image. Light/dark modes and reduced-motion support are retained.

Resume extraction retains complete extracted text and unclassified content. It does not guarantee perfect parsing; scanned PDFs need OCR outside this implementation. Missing academic data is not invented. Certificates are client-scored self-practice records, not accredited/proctored credentials.

## Coordinator experience
Seven department cards (CSE, AIML, CSD, IT, AIDS, EEE, ECE) drill into student names, register numbers, academic fields and edit/remove controls. There are 63 sample registrations, nine per department on fresh seed. Older unchanged sample department assignments are migrated; custom records are preserved. Companies/drives, resource uploads/edits/removal, homepage/section controls, learning-note controls and custom MCQ authoring remain available.

## Runtime and verification
The published Site is a localStorage demo; Express/Mongoose source is included but not running on Sites. MongoDB, external AI and Judge0 credentials have not been supplied. No paid API is automatically enabled. See START-HERE.md and .env.example for connected MERN setup.

Production builds and automated tests pass. Tests cover 750 aptitude items with 25-topic balance, 250 concepts, four MCQ-only CS banks, DSA code-only tasks, SQL mixed formats and actual state-changing queries, Python execution, role guards, profile parsing, set/certificate persistence and seven-department schema acceptance. PDF handbooks are generated and representative pages rendered/visually checked with embedded fonts.

A full browser interaction, microphone, mobile and WCAG/screen-reader audit remains unverified because managed preview browser access was blocked earlier. Live MongoDB and real external compiler/AI calls also require integration testing with configured services. Automated tests are not a claim that every UI flow or all educational content has been independently reviewed.

## Source notes
- shared/concepts.js: 250 original micro-lessons and conceptual relationships.
- shared/aptitude.js: 15 mixed aptitude sets.
- shared/academy.js: format routing, SQL task fixtures, progress and resume helpers.
- client/src/AcademyUI.jsx: lessons, practice, assessments and certificates.
- client/src/StudentOverview.jsx / StudentManager.jsx: final dashboard and department directory.
- client/src/VoicePractice.jsx: real audio capture and optional transcription.
- scripts/build-diagrams.mjs and build-guides.py: illustrated asset generation. PDF regeneration requires Python/reportlab and the documented Linux DejaVu fonts; generated assets are already included.
- tests/final-formats.test.mjs: latest format/SQL/progress checks.

All recruiting dates, packages and criteria are sample data. Verified company PYQs need source attribution and permission. Secrets, node_modules, dist and internal hosting configuration are omitted from the user ZIP. The root package.json and lockfile are included.
