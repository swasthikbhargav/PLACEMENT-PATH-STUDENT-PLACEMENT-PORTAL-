# Accessibility implementation and verification

Target: WCAG 2.2 Level AA, using the perceivable, operable, understandable and robust principles. This document is a test record, not a conformance claim.

Implemented:
- Persistent light/dark theme, system preference on first visit; shared tokens for surfaces, forms, navigation and dialogs.
- Semantic main/nav/header/footer landmarks, skip link, page-title updates, heading focus after navigation, labelled controls, native form validation and error alerts.
- Radio groups in fieldsets for quizzes, textual pass/fail results, native progress elements, chart data available as text.
- Visible keyboard focus, 44px main controls, keyboard-operable standard controls, Radix modal focus management, Escape closes mobile navigation. Hidden mobile navigation is not focusable while closed.
- Reduced-motion preference, no flashing effects, no time limit on quiz or speech answers. The 2-second coding worker limit constrains code execution, not answer entry time.
- Speech input has a typed alternative, explicit activation, permission errors, and no automatic microphone activation.
- Responsive layouts, wrapped text, scrollable data tables, and CSS support for forced colors.

Checked through source inspection and automated non-browser tests:
- Light body: 13.99:1; secondary: 6.22:1; accent on soft surface: 7.00:1.
- Dark body: 14.19:1; secondary: 8.91:1; accent on soft surface: 8.04:1.
- White button text: 7.08:1; hero body text: 5.57:1.
- Production build and curriculum / role / progress / resource behavior tests pass.

NOT verified: complete rendered contrast, screen-reader announcement behavior, keyboard focus order throughout every route, 200% zoom, 320px reflow, mobile browser interaction, or full WCAG conformance. The managed browser refused the local preview URL (ERR_BLOCKED_BY_CLIENT and browser URL policy); no alternate browser path was used.

Before a real launch, run axe or an equivalent checker, then manually test all flows with keyboard only, NVDA/VoiceOver, both themes, 200% zoom, 320 CSS-pixel width and reduced motion. Review uploaded PDFs separately: this app cannot ensure that coordinator-provided PDFs are tagged or accessible. A passing automatic audit alone does not establish full WCAG conformance.

Reference: https://www.w3.org/WAI/standards-guidelines/wcag/

## Academy revision
New public navigation, native forms, labeled task buttons, text-based progress and reduced-motion overrides are included. The new screens have not completed a browser/screen-reader audit because preview access was blocked. Earlier token contrast checks do not certify all new colors or complete WCAG conformance.
