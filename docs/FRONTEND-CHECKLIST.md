# Frontend Implementation Checklist

## Overview

This checklist guides Frontend Engineer through implementing the CyberCode Portfolio design specifications. All items reference detailed specifications in the docs/ directory.

**Branch:** team-test-02  
**Primary Specifications:**
- `docs/visual-handoff.md` - Complete visual and component specifications
- `docs/design-system.md` - Design system, tokens, and principles
- `docs/component-specifications.md` - Detailed component states and markup
- `docs/responsive-layouts.md` - Responsive behavior specifications
- `docs/motion-specification.md` - Animation and motion specifications
- `docs/asset-manifest.md` - Asset integration and usage guide
- `docs/SVG-INTEGRATION-GUIDE.md` - SVG implementation patterns

---

## Phase 1: Foundation Setup

### Design Tokens Integration
- [ ] Verify `frontend/src/styles/_tokens.scss` is imported in main styles
- [ ] Confirm SCSS compilation is working
- [ ] Test that token values are accessible in components
- [ ] Verify no CSS custom properties are assumed (tokens are SCSS variables)

### Asset Configuration
- [ ] Verify `angular.json` includes SVG assets from `frontend/src/assets/portfolio/svg/`
- [ ] Test that SVG files are accessible at build time
- [ ] Confirm asset paths resolve correctly in templates
- [ ] Run build and verify assets are copied to dist/

### Color System Verification
- [ ] Background: `#080D0B` (near-black with emerald tint)
- [ ] Surface: `#101916` (raised elements)
- [ ] Accent: `#40E69A` (emerald/mint)
- [ ] Text: `#F0F7F3` (off-white)
- [ ] Text Muted: `#B8C9C0` (readable secondary)
- [ ] Border: `#547166` (decorative)

---

## Phase 2: Layout and Structure

### Navigation Header
- [ ] Implement sticky header with scroll detection (threshold: 100px)
- [ ] Default height: 5rem, compact height: 3.5rem
- [ ] Translucent background with backdrop-filter blur on scroll
- [ ] Logo badge SVG integration
- [ ] Horizontal navigation links (Desktop)
- [ ] Mobile menu toggle with aria-expanded
- [ ] Skip link to main content
- [ ] Online indicator with pulse animation (optional)
- [ ] Transition duration: 220ms

**Reference:** `docs/visual-handoff.md` Section 1, `docs/component-specifications.md` Section 1

### Hero Section
- [ ] Implement approved slogan: "FROM BLUEPRINT / TO BROWSER / WITH PURPOSE"
- [ ] "TO BROWSER" in emerald accent color
- [ ] Subline: "Clear interfaces, careful engineering, and attention to the details people use."
- [ ] Database-driven intro paragraph with placeholder
- [ ] Four feature items with icons from `feature-icons.svg`
- [ ] Primary and secondary CTA buttons
- [ ] Device mockups integration (`devices-combined.svg`)
- [ ] Floating terminal window (`terminal-window.svg`)
- [ ] About() syntax panel (optional)
- [ ] 2×2 stat tiles with glow effect
- [ ] "Let's build together" CTA
- [ ] Hero entrance animations (≤800ms total)

**Reference:** `docs/visual-handoff.md` Section 2, `docs/motion-specification.md` Section 1

### About Section
- [ ] H2: "About." with emerald period
- [ ] Database-driven bio content
- [ ] Placeholder: "Bio coming soon" when unavailable
- [ ] Max-width prose container (88rem)
- [ ] Responsive layout (two-column desktop, single mobile)

**Reference:** `docs/visual-handoff.md` Section 3

### Skills Section
- [ ] Eyebrow: "// 02 — TOOLKIT"
- [ ] H2: "Skills." with emerald period
- [ ] Skill list with pill styling
- [ ] Name + category display
- [ ] Empty state: "No skills available yet."
- [ ] Responsive flex wrap

**Reference:** `docs/visual-handoff.md` Section 4, `docs/component-specifications.md` Section 4.1

### Experience Section (Optional)
- [ ] Eyebrow: "// 03 — BACKGROUND"
- [ ] H2: "Experience." with emerald period
- [ ] Two-column grid layout (desktop)
- [ ] Role, company, summary, dates
- [ ] Empty state: "No experience available yet."
- [ ] Single column mobile layout

**Reference:** `docs/visual-handoff.md` Section 5

### Projects Section
- [ ] Eyebrow: "// 04 — SELECTED WORK"
- [ ] H2: "Projects." with emerald period
- [ ] Description: "A closer look at the work"
- [ ] Responsive grid: 1 column mobile, 2 tablet, 3 desktop, 4 wide (test with real data)
- [ ] Project cards with editor chrome
- [ ] "Fictional demo" badge (always visible when isDemo true)
- [ ] Technology tags
- [ ] "View project" links with accessible labels
- [ ] Loading state: "Loading projects…" (role="status")
- [ ] Error state with retry button
- [ ] Empty state: "No projects available yet."
- [ ] Scroll reveal animations (optional)

**Reference:** `docs/visual-handoff.md` Section 6, `docs/component-specifications.md` Section 3.1

### Project Detail Page
- [ ] Back link: "← Back to projects"
- [ ] Eyebrow: "// PROJECT DETAILS"
- [ ] "Fictional demo" badge (if isDemo)
- [ ] H1: Project title with emerald period
- [ ] Subheading: Summary
- [ ] Detail panel with editor chrome
- [ ] About section with description (pre-wrap)
- [ ] Technologies section with tags
- [ ] Live/Code buttons (only if valid HTTPS URLs)
- [ ] Loading/error states
- [ ] Min-height: 70vh

**Reference:** `docs/visual-handoff.md` Section 7

### Contact Section
- [ ] Eyebrow: "// 05 — CONTACT"
- [ ] H2: "Get in touch." with emerald period
- [ ] Primary CTA: Email link (if available)
- [ ] Social links (validated HTTPS URLs)
- [ ] Unavailable state: "Contact information is unavailable."
- [ ] No form (future consideration)

**Reference:** `docs/visual-handoff.md` Section 8

### Footer
- [ ] Border top: 1px `#273B33`
- [ ] Content: "PORTFOLIO / SELECTED WORK"
- [ ] "Back to projects ↑" link
- [ ] Monospace small text, muted color
- [ ] Responsive flex layout

**Reference:** `docs/visual-handoff.md` Section 9

### 404 Page
- [ ] Eyebrow: "// 404"
- [ ] H1: "Page not found." with emerald period
- [ ] Message: "The requested page does not exist."
- [ ] "Back to home" button (secondary style)
- [ ] Centered layout

**Reference:** `docs/visual-handoff.md` Section 10

---

## Phase 3: Components

### Buttons
- [ ] Primary button: Accent fill, dark text
- [ ] Secondary button: Transparent, border
- [ ] Min-height: 2.75rem (44px)
- [ ] Hover: Brightness 1.15, lift 1px
- [ ] Focus: Focus indicator + hover state
- [ ] Active: Press down (0 transform)
- [ ] Disabled: Opacity 0.5, no interaction
- [ ] Transition: 150ms

**Reference:** `docs/component-specifications.md` Section 2

### Project Cards
- [ ] Editor-style chrome with dots
- [ ] Filename label: `slug.project`
- [ ] Card body with index, badge, title, summary, tags, link
- [ ] Border: `#365A49` default, emerald on hover/focus
- [ ] Hover: Lift 2px, 220ms transition
- [ ] Focus-within: Same as hover
- [ ] Semantic article element
- [ ] Accessible link labels

**Reference:** `docs/component-specifications.md` Section 3.1

### Stat Tiles
- [ ] 2×2 grid layout
- [ ] Surface background, border
- [ ] Number: 2rem, bold, emerald
- [ ] Label: 0.875rem, muted, uppercase
- [ ] Glow animation (2s, no-preference)
- [ ] Placeholder: "—" for unavailable data

**Reference:** `docs/component-specifications.md` Section 3.3

### Loading/Error/Empty States
- [ ] Loading: role="status", italic text
- [ ] Error: role="alert", danger color, retry button
- [ ] Empty: Muted italic text
- [ ] Clear messaging
- [ ] Actionable retry where appropriate

**Reference:** `docs/component-specifications.md` Section 6

---

## Phase 4: Responsive Behavior

### Breakpoints
- [ ] Mobile: < 48rem (768px)
- [ ] Tablet: 48rem to < 64rem (768-1023px)
- [ ] Desktop: 64rem to < 80rem (1024-1279px)
- [ ] Wide: ≥ 80rem (1280px+)

### Mobile (< 48rem)
- [ ] 1rem gutters
- [ ] Hamburger menu
- [ ] Single column hero
- [ ] 1 project column
- [ ] Stacked sections
- [ ] Touch-optimized interactions
- [ ] Larger text, more spacing

### Tablet (48-64rem)
- [ ] 2rem gutters
- [ ] Horizontal or wrapped navigation
- [ ] Two-column hero (optional)
- [ ] 2 project columns
- [ ] Simplified floating visuals

### Desktop (≥ 64rem)
- [ ] 2rem gutters
- [ ] Max-width: 88rem
- [ ] Horizontal navigation
- [ ] Two-column hero (55/45 split)
- [ ] 3 project columns
- [ ] Full visual complexity

### Wide (≥ 80rem)
- [ ] Same as desktop
- [ ] 4 project columns (test with real data)
- [ ] Ensure cards remain readable

### Viewport Testing
- [ ] No horizontal overflow at 320px width
- [ ] Readable at 200% zoom (640px equivalent)
- [ ] Orientation changes handled
- [ ] Images scale responsively
- [ ] Text wraps, no fixed widths

**Reference:** `docs/responsive-layouts.md`, `docs/visual-handoff.md` Section "Responsive Behavior Summary"

---

## Phase 5: Animations

### Hero Entrance (≤800ms total)
- [ ] Stage 1: Hero copy (0-400ms)
- [ ] Stage 2: Hero visual (200-800ms)
- [ ] Stage 3: Stat tiles (400-800ms)
- [ ] fadeUp animation: opacity 0→1, translateY 20px→0
- [ ] Easing: cubic-bezier(0.2, 0, 0, 1)
- [ ] Default visible (progressive enhancement)
- [ ] Removed under reduced-motion

**Reference:** `docs/motion-specification.md` Section 1

### Scroll Reveals (Optional)
- [ ] IntersectionObserver setup
- [ ] Threshold: 0.1 (10% visible)
- [ ] Duration: 400ms per element
- [ ] Stagger: 100ms between items
- [ ] Runs once (doesn't repeat)
- [ ] Removed under reduced-motion
- [ ] Proper cleanup on destroy

**Reference:** `docs/motion-specification.md` Section 2

### Ambient Animations
- [ ] Floating: 3s ease-in-out infinite, 8px vertical
- [ ] Glow: 2s ease-in-out infinite, box-shadow pulse
- [ ] Pulse: 2s ease-in-out infinite, opacity 1→0.5→1
- [ ] All ≤5s duration
- [ ] Only with prefers-reduced-motion: no-preference
- [ ] Removed entirely under reduced-motion

**Reference:** `docs/motion-specification.md` Section 3

### Interaction Animations
- [ ] Buttons: 150ms, brightness + lift
- [ ] Cards: 150ms border, 220ms transform
- [ ] Links: 150ms color change
- [ ] Hover and focus states equivalent
- [ ] Active state press feedback
- [ ] Reduced-motion: Keep color feedback, remove movement

**Reference:** `docs/motion-specification.md` Section 4

### Sticky Navigation
- [ ] Scroll detection: threshold 100px
- [ ] Height transition: 5rem → 3.5rem
- [ ] Background: Solid → translucent with blur
- [ ] Transition: 220ms all properties
- [ ] Removed under reduced-motion

**Reference:** `docs/motion-specification.md` Section 5

### Smooth Scrolling
- [ ] CSS: `scroll-behavior: smooth`
- [ ] ViewportScroller.setOffset([0, 56]) for sticky header
- [ ] Fragment navigation works
- [ ] Auto under reduced-motion

**Reference:** `docs/motion-specification.md` Section 6

### Reduced Motion Override
- [ ] Global media query: `@media (prefers-reduced-motion: reduce)`
- [ ] Remove all entrance animations
- [ ] Remove all ambient animations
- [ ] Remove scroll reveals
- [ ] Keep color/border feedback
- [ ] Instant or ≤100ms transitions
- [ ] Test with OS preference enabled

**Reference:** `docs/motion-specification.md` Section 10

---

## Phase 6: Accessibility

### Semantic HTML
- [ ] Proper heading hierarchy (H1 → H2 → H3)
- [ ] Landmark regions: header, nav, main, footer, section
- [ ] Section IDs: #about, #skills, #projects, #contact
- [ ] Skip link to #main
- [ ] Article elements for project cards
- [ ] Lists for skills, experience, technologies

### Keyboard Navigation
- [ ] All interactive elements reachable via Tab
- [ ] Logical tab order (matches visual order)
- [ ] Skip link works (moves focus to main)
- [ ] Menu closes on Escape
- [ ] Fragment links work with keyboard
- [ ] No keyboard traps

### Focus Indicators
- [ ] 2px dual-color outline (dark inner, light outer)
- [ ] 2px offset from element
- [ ] Visible in all contexts
- [ ] Not clipped by containers
- [ ] Works in forced-colors mode
- [ ] Applied to all interactive elements

### ARIA Attributes
- [ ] `aria-label="Primary"` on nav
- [ ] `aria-expanded` on menu toggle
- [ ] `aria-controls` linking toggle to menu
- [ ] `aria-hidden="true"` on decorative elements
- [ ] `role="status"` on loading messages
- [ ] `role="alert"` on error messages
- [ ] `aria-describedby` on form inputs (if form added)
- [ ] `aria-invalid` on invalid inputs (if form added)

### Color & Contrast
- [ ] Verify text contrast ≥4.5:1 (normal text)
- [ ] Verify large text contrast ≥3:1
- [ ] Verify UI component contrast ≥3:1
- [ ] Verify focus indicator contrast ≥3:1
- [ ] Do not convey information by color alone
- [ ] Error states include text + icon
- [ ] Test with actual rendered colors

### Screen Readers
- [ ] Meaningful alt text for images
- [ ] Empty alt for decorative images
- [ ] Link text describes destination
- [ ] Button text describes action
- [ ] Decorative elements hidden with aria-hidden
- [ ] Status/error messages announced
- [ ] Form labels persistent and associated (if form added)

### Touch & Interaction
- [ ] Min touch target: 2.75rem (44px) both dimensions
- [ ] Adequate spacing between interactive elements
- [ ] Hover effects have keyboard equivalents
- [ ] No hover-only content
- [ ] Gestures have keyboard alternatives

### Reduced Motion
- [ ] Test with OS preference enabled
- [ ] All entrance animations removed
- [ ] All ambient animations removed
- [ ] Scroll reveals removed
- [ ] Color/border feedback preserved
- [ ] Content remains accessible

### Testing
- [ ] Manual keyboard navigation test
- [ ] Screen reader test (NVDA, JAWS, VoiceOver)
- [ ] Contrast verification (axe, Lighthouse)
- [ ] Zoom test (200%, 400%)
- [ ] Mobile device test (touch, orientation)
- [ ] Reduced motion test
- [ ] Forced colors mode test (Windows High Contrast)

**Reference:** `docs/visual-handoff.md` Section "Accessibility Requirements"

---

## Phase 7: Performance

### Optimization
- [ ] Lazy load images below fold
- [ ] Use transform/opacity for animations
- [ ] Avoid animating layout properties
- [ ] Use will-change sparingly and temporarily
- [ ] Apply CSS containment where appropriate
- [ ] Pause off-screen animations (optional)
- [ ] Monitor frame rate (≥50fps sustained)

### Metrics
- [ ] Lighthouse score >90
- [ ] LCP <2.5s
- [ ] CLS <0.1
- [ ] FID <100ms
- [ ] Hero entrance ≤800ms
- [ ] No jank or stuttering

### SVG Optimization
- [ ] Run SVGO on SVG files (optional)
- [ ] Implement lazy loading for below-fold SVGs
- [ ] Preload critical SVGs (devices-combined.svg)
- [ ] Use symbol definitions for repeated icons
- [ ] Test SVG rendering performance

**Reference:** `docs/motion-specification.md` Section 9

---

## Phase 8: Testing

### Visual Testing
- [ ] All sections render correctly
- [ ] Colors match design tokens
- [ ] Typography matches specifications
- [ ] Spacing matches scale
- [ ] Borders and radius correct
- [ ] Icons display properly
- [ ] Device mockups render correctly
- [ ] Animations run smoothly

### Functional Testing
- [ ] Navigation links work
- [ ] Fragment navigation works
- [ ] Sticky header triggers correctly
- [ ] Mobile menu opens/closes
- [ ] Project cards link to detail
- [ ] Back button works
- [ ] Loading states display
- [ ] Error states display with retry
- [ ] Empty states display
- [ ] API integration works

### Responsive Testing
- [ ] Test at 320px width (mobile)
- [ ] Test at 768px width (tablet)
- [ ] Test at 1024px width (desktop)
- [ ] Test at 1280px+ width (wide)
- [ ] Test at 200% zoom
- [ ] Test portrait/landscape orientation
- [ ] Test on real devices

### Cross-Browser Testing
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari (macOS/iOS)
- [ ] Mobile browsers (Chrome, Safari)
- [ ] Test SVG rendering
- [ ] Test animations
- [ ] Test backdrop-filter (Safari needs -webkit-)

### Accessibility Testing
- [ ] Keyboard navigation
- [ ] Screen reader (basic verification)
- [ ] Focus indicators visible
- [ ] Contrast verification
- [ ] Touch target sizes
- [ ] Reduced motion
- [ ] Forced colors mode

### Performance Testing
- [ ] Lighthouse audit
- [ ] Core Web Vitals
- [ ] Animation frame rate
- [ ] Memory usage
- [ ] Network throttling
- [ ] Mobile device performance

**Reference:** `docs/test-plan.md`

---

## Phase 9: Handoff to QA

### Documentation
- [ ] Update any implementation notes
- [ ] Document any deviations from spec
- [ ] Note any browser-specific workarounds
- [ ] List any known issues
- [ ] Provide test URLs/branches

### QA Coordination
- [ ] Notify QA Engineer implementation is complete
- [ ] Provide access to test environment
- [ ] Review acceptance criteria together
- [ ] Clarify any ambiguous requirements
- [ ] Agree on testing priorities

### Acceptance Criteria Review
- [ ] All MUST HAVE items implemented
- [ ] SHOULD HAVE items implemented where feasible
- [ ] COULD HAVE items noted for future
- [ ] Known limitations documented
- [ ] Performance targets met
- [ ] Accessibility requirements met

**Reference:** `docs/visual-handoff.md` Section "Acceptance Criteria"

---

## Completion Checklist

### Documentation
- [x] Visual handoff reviewed
- [x] Design system reviewed
- [x] Component specifications reviewed
- [x] Responsive layouts reviewed
- [x] Motion specifications reviewed
- [x] Asset manifest reviewed
- [x] SVG integration guide reviewed

### Implementation
- [ ] All sections implemented
- [ ] All components implemented
- [ ] All responsive layouts implemented
- [ ] All animations implemented
- [ ] All accessibility requirements met
- [ ] All performance targets met

### Testing
- [ ] Visual testing complete
- [ ] Functional testing complete
- [ ] Responsive testing complete
- [ ] Cross-browser testing complete
- [ ] Accessibility testing complete
- [ ] Performance testing complete

### Handoff
- [ ] QA Engineer notified
- [ ] Test environment accessible
- [ ] Documentation updated
- [ ] Known issues documented
- [ ] Ready for comprehensive QA testing

---

## Questions or Issues

If any specification is unclear or implementation challenges arise:

1. Review the detailed specification documents in `docs/`
2. Check for related examples in `docs/component-specifications.md`
3. Consult with UI/UX & Animation Specialist for design clarifications
4. Consult with Full Stack Lead Architect for technical architecture questions
5. Document any deviations from spec with rationale

---

**This checklist is a guide for systematic implementation. All items reference detailed specifications in the docs/ directory. Frontend Engineer owns implementation decisions within the approved architecture.**
