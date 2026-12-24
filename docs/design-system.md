# Design system: interactive portfolio

## Status and scope

This is a written design and implementation reference that supports the primary specification in `visual-handoff.md`. At the initial inspection of `team-test-02`, the repository contained only a README headed "Interactive Portfolio"; no frontend framework, build setup, component library, or existing design system was available to inspect. The accompanying `frontend/src/styles/_tokens.scss` is a standalone proposed SCSS partial, not wired into an application. The frontend engineer should confirm SCSS support and integration within the approved stack; do not add a dependency solely for this document.

**Primary specification:** Refer to `visual-handoff.md` for complete CyberCode Portfolio visual requirements, component specifications, animation details, and implementation guidance. This document provides foundational token definitions and design system principles that support the primary specification.

**Stakeholder direction:** black-and-emerald futuristic interface; background `#080D0B`, surface `#101916`, accent `#40E69A`, text `#F0F7F3`; responsive hero with device mockups and floating elements, about, skills, projects and contact; editor-style cards; visible "Fictional demo" text on cards and detail views. Visual assets are provided in `frontend/src/assets/portfolio/`. No verified project content was supplied.

**Assumptions:** a portfolio with projects that can be opened to view more detail. Final copy, project data, detail presentation, contact destination, and technology remain unconfirmed. Do not imply fictional projects are real clients or results.

## Priority

- **MUST:** semantic page structure; responsive sections; readable contrast and visible keyboard focus; project cards and details visibly labeled "Fictional demo"; usable project and contact actions; reduced-motion support; meaningful empty/error states when applicable; hero device mockups, floating elements, and stat tiles as specified in `visual-handoff.md`; sticky navigation behavior.
- **SHOULD:** cohesive editor-inspired card chrome, consistent spacing, restrained interactive feedback; hero entrance animations, scroll reveals, ambient effects (floating, glow, pulse), and smooth scrolling as detailed in the primary specification.
- **COULD:** subtle nonessential decorative grid or glow, if it does not obscure content or impair performance.
- **FUTURE:** richer 3D effects only if separately justified and approved; never required for core content.

## Tokens and visual language

The SCSS partial is the source for the following provisional values. It emits no CSS; import or forward it using the project's supported Sass setup when known. All values are `!default` for deliberate consumer overrides. Do not assume CSS custom properties are emitted.

| Role | SCSS token | Value / use |
| --- | --- | --- |
| Page | `$color-background` | `#080d0b` |
| Raised surface | `$color-surface` | `#101916` |
| Accent | `$color-accent` | `#40e69a`; links, selected details and primary action fill |
| Primary text | `$color-text` | `#f0f7f3` |
| Secondary text | `$color-text-muted` | `#b8c9c0`; readable supporting text, not disabled-by-default |
| Border | `$color-border` | `#547166`; decorative borders unless tested as a required control boundary |
| Error | `$color-danger` | `#ffb4ab`; accompany with text and icon, never color alone |
| On accent | `$color-on-accent` | `#080d0b` |
| Focus | `$color-focus-inner`, `$color-focus-outer` | `#080d0b`, `#f0f7f3`; two-color focus treatment described below |

System sans for prose and headings; system monospace for short labels, filenames and code-like ornament. Body `1rem` / `1.6`; small `0.875rem`; heading `clamp(1.75rem, 3vw, 2.75rem)`; hero `clamp(2.5rem, 6vw, 5rem)` with heading line-height `1.1`. Use real text, not text embedded in imagery. Avoid using editor syntax coloring as the sole means of conveying meaning.

Spacing scale in rem: 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6 (`$space-1` through `$space-24` as defined in the partial). Proposed card radius `0.75rem`, small control radius `0.375rem`, pill radius `9999px`; max content width `72rem`; gutters `1rem` mobile and `2rem` at tablet and above. Proposed target size `2.75rem` minimum in both dimensions for controls. Use `box-sizing: border-box` in the application if consistent with its existing reset.

## Page and components

- **Navigation:** recognizable site identity and links to section IDs. Provide a skip link to main content. Use `<nav aria-label="Primary">` and normal links; do not apply menu roles to ordinary navigation. If a compact disclosure is needed, use a real button with `aria-expanded` and `aria-controls`; toggle its controlled navigation, preserve logical focus, and close it after a destination is selected. Do not hide navigation without an available control. Navigation should use sticky positioning behavior as detailed in `visual-handoff.md`.
- **Hero:** one H1 identifying the portfolio and a concise introduction. Primary action links to projects; secondary action links to contact. Includes device mockups showcasing work (using assets from `frontend/src/assets/portfolio/`), floating decorative elements, and stat tiles displaying key metrics as specified in the primary specification. Avoid fabricated achievements or metrics.
- **About:** H2, brief plain-language introduction and optional supporting facts. Use actual approved content when available.
- **Skills:** H2 and meaningful grouped lists. Use text labels rather than proficiency percentages unless supported by real data.
- **Projects:** H2 followed by a semantic list of `<article>` cards. Each card has a heading, brief summary, optional technology list, a plainly visible "Fictional demo" label, and a clearly named link to its detail (for example, "View project: [title]"). Editor-style chrome may include a filename-like caption and decorative window dots; mark decorative elements hidden from assistive technology. Do not nest interactive elements or make an entire card a button containing links.
- **Project detail:** preserve a visible "Fictional demo" label near the title, describe the concept without invented results, and provide a clear return to projects. A real link to a detail route is the default proposal; if an in-page disclosure is chosen instead, use a button with `aria-expanded` and `aria-controls`, keep the content in document order and ensure focus remains predictable. Actual routing/data behavior requires frontend and product agreement.
- **Contact:** H2, a concise invitation and an actionable contact link when a verified destination exists. If no destination is configured, show an honest unavailable message rather than a dead control. A form is optional and requires agreed delivery, validation and privacy behavior; do not simulate successful submission.

Editor styling is a visual metaphor, not a code editor: use readable prose, clear heading hierarchy, subtle borders and limited green accents. Avoid fake browser/system controls that appear clickable.

## Responsive behavior

These min-width thresholds are provisional and match the partial: mobile below `48rem`, tablet `48rem` to below `64rem`, desktop `64rem` and up. Adapt earlier if content needs it, without horizontal page overflow at 320 CSS pixels or 200% zoom.

- **Mobile:** one column, 1rem gutters, stacked hero actions when needed, cards full width, navigation wraps or uses an accessible disclosure. Keep text, labels and actions visible without hover.
- **Tablet:** 2rem gutters; use two project columns when cards remain readable, otherwise one; hero and about may split into two columns when content fits.
- **Desktop:** center content within 72rem, 2rem gutters; use a balanced hero split and up to three project columns when card content fits. Keep reading order identical to DOM order. Avoid fixed card heights that clip translated or enlarged text.

## Interactions and states

- Use anchors for navigation and destinations; buttons for state changes. Tab order follows the document; every control has an accessible name. Links must remain recognizable without color alone, for example through underlines or an adjacent textual cue.
- Primary action: accent fill and dark text; secondary action: distinguishable outline/text. Provide default, hover (pointer devices), `:focus-visible`, active and disabled states. Disabled actions must have an explanatory reason in nearby text where useful; never rely on opacity alone to communicate status. Preserve text contrast in each enabled state.
- Inputs, if a contact form is later approved: persistent associated labels, instructions and specific inline error text linked via `aria-describedby`; indicate invalid fields with `aria-invalid`. On submit, announce errors in a concise summary and move focus there; preserve entered data. Represent pending, success and failure only when the actual submission service reports them, with retry guidance on failure and no sensitive error details.
- Project lists: if dynamic data is later introduced, provide meaningful loading, empty and error messages; keep any retry action keyboard accessible. No data loading mechanism is assumed.

## Focus, contrast and motion

**Focus recommendation:** use a continuous two-color indicator, for example a 2px dark inner ring and a 2px light outer ring, separated from the control by a 2px offset where practical; never remove the browser focus indication without an equivalent replacement. Ensure the indicator is not clipped by containers, remains visible in forced-colors mode (use a system-color outline), and is distinguishable from the unfocused state. Test each actual combination against its adjacent colors; two colors alone do not guarantee contrast in every context. The token values for width and offset are `$focus-width: 2px` and `$focus-offset: 2px`.

Target WCAG 2.2 AA where applicable: normal text at least 4.5:1, large text at least 3:1, and necessary control boundaries and focus indicators at least 3:1 against adjacent colors. Validate actual rendered colors, including hover, focus, disabled-context decisions, translucent overlays and gradients; no contrast calculation or compliance test has been performed for these proposed colors. Disabled controls have specific WCAG exceptions, but should remain legible and their purpose understandable. Avoid conveying errors, status or selection by color alone.

**Motion recommendation:** The CyberCode Portfolio specification includes expressive animations to enhance the futuristic interface experience. Hero entrance animations introduce content on page load; scroll-reveal animations progressively disclose sections as the user navigates; ambient effects such as floating, glow, and pulse add subtle life to decorative elements; smooth scrolling provides polished navigation transitions. On hover or keyboard focus, a card border or action may change color over `$duration-fast` (150ms), and an optional small transform may settle over `$duration-standard` (220ms) with `$ease-standard: cubic-bezier(0.2, 0, 0, 1)`. The resting state is fully visible; exit returns to rest with the same timing. Apply the same essential feedback at all viewport sizes without relying on hover. Refer to `visual-handoff.md` for comprehensive animation specifications, timing details, and implementation guidance. Under `prefers-reduced-motion: reduce`, remove movement and nonessential transitions; retain immediate focus, hover and state changes with instant or significantly reduced timing. Prefer transform/opacity where movement is used, avoid permanent `will-change`, and profile actual rendering on representative devices rather than assuming acceleration.

## Handoff and acceptance criteria

Frontend owns implementation and integration; product confirms copy, real project/contact destinations and detail behavior. QA owns execution of tests. Lead Architect confirms the stack if needed. No UI, build, accessibility or performance checks are claimed by this document. Refer to `visual-handoff.md` for detailed component specifications and visual requirements.

1. All five sections are reachable by keyboard and have appropriate headings; skip link and focus indicators are visible and usable.
2. Each project card and its corresponding detail visibly says "Fictional demo"; destinations and return behavior work with keyboard and pointer, without nested controls.
3. At mobile, tablet and desktop widths, content remains readable and reachable, with no page-level horizontal overflow at 320 CSS pixels or at 200% zoom; verify on representative browsers and devices.
4. Check enabled text, required control boundaries and focus indicators against the contrast targets in every rendered state; manually test keyboard order, forced colors, screen-reader names and form errors if present. Test rather than infer WCAG conformance.
5. With reduced motion enabled, content and state feedback remain available immediately without nonessential movement. Check actual performance and visual behavior rather than assuming a result.
6. The SCSS partial is integrated only if supported by the agreed frontend setup; verify compilation and any consumer-specific overrides. This artifact by itself does not style the application.
7. Hero device mockups, floating elements, and stat tiles are implemented using assets from `frontend/src/assets/portfolio/` and follow specifications in `visual-handoff.md`.
8. Sticky navigation behavior functions as specified; animations and ambient effects enhance the experience without blocking content access.