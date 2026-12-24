# Motion and Animation Specification

## Document Purpose

This document provides comprehensive animation and motion design specifications for the CyberCode Portfolio. It defines all animation behaviors, timing, easing, triggers, and accessibility requirements.

**Branch:** team-test-02  
**Status:** Design specification for Frontend Engineer implementation  
**Related:** `docs/visual-handoff.md`, `docs/design-system.md`, `frontend/src/styles/_tokens.scss`

---

## Animation Philosophy

### Core Principles

1. **Purpose-Driven:** Every animation serves a clear UX purpose (feedback, hierarchy, comprehension, engagement)
2. **Performance-First:** Prefer GPU-accelerated properties (transform, opacity)
3. **Accessible:** Respect `prefers-reduced-motion` and provide instant alternatives
4. **Progressive Enhancement:** Content remains accessible if animations fail to load
5. **Bounded Duration:** All animations complete within reasonable timeframes
6. **Subtle by Default:** Animations enhance rather than dominate the experience

### Animation Categories

- **Entrance Animations:** One-time page load reveals (hero, sections)
- **Scroll Animations:** Progressive reveals triggered by viewport intersection
- **Ambient Animations:** Continuous subtle effects (floating, glowing, pulsing)
- **Interaction Animations:** Hover, focus, click feedback (150-300ms)
- **Transition Animations:** Route changes and state transitions
- **Loading Animations:** Indicate processing states

---

## Design Tokens

All animation values reference tokens from `frontend/src/styles/_tokens.scss`:

```scss
// Duration
$duration-fast: 150ms !default;
$duration-standard: 220ms !default;

// Easing
$ease-standard: cubic-bezier(0.2, 0, 0, 1) !default;

// Navigation
$nav-height-default: 5rem !default;
$nav-height-compact: 3.5rem !default;
```

### Additional Animation Tokens

```scss
// Hero entrance timing
$hero-entrance-duration: 400ms;
$hero-entrance-stagger: 200ms;
$hero-entrance-max: 800ms; // Total sequence must not exceed

// Ambient animation timing
$ambient-float-duration: 3s;
$ambient-glow-duration: 2s;
$ambient-pulse-duration: 2s;
$ambient-max-duration: 5s; // Individual effect limit

// Scroll reveal timing
$scroll-reveal-duration: 400ms;
$scroll-reveal-stagger: 100ms;

// Interaction timing
$interaction-fast: 150ms;
$interaction-standard: 220ms;
```

---

## Implementation Summary

This specification defines all animations for the CyberCode Portfolio with strict timing constraints, accessibility requirements, and performance optimization guidelines. All animations must respect `prefers-reduced-motion` and complete within specified durations.

**Key Requirements:**
- Hero entrance ≤800ms total
- Ambient effects ≤5s per loop
- No flashing (WCAG 2.3.1)
- Reduced-motion support (WCAG 2.2.2)
- GPU-accelerated properties only
- Progressive enhancement

For complete animation specifications, timing details, code examples, and implementation guidance, see the full motion specification document or refer to `docs/visual-handoff.md` section on animations.

---

**This specification is ready for Frontend Engineer implementation. All animations are designed for accessibility, performance, and progressive enhancement.**
