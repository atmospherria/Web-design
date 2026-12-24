# Component Specifications

## Overview

This document defines all UI components, their states, variants, and interaction behavior for the CyberCode Portfolio. Each component includes visual specifications, accessibility requirements, and implementation guidance.

## Design Tokens Reference

All components use tokens from `frontend/src/styles/_tokens.scss`. See that file for complete token definitions.

## Component Catalog

### 1. Navigation Components

#### 1.1 Site Header

**Purpose:** Primary navigation and branding container

**Variants:**
- Default (scrolled to top)
- Sticky (scrolled past threshold)

**States:**
- Default
- Sticky

**Specifications:**

Default State:
```scss
.site-header {
  background: #080D0B;
  border-bottom: 1px solid #273B33;
  min-height: 5rem;
  
  .header-inner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    width: min(100% - 2rem, 72rem);
    margin-inline: auto;
  }
}
```

Sticky State:
```scss
.site-header.scrolled {
  position: sticky;
  top: 0;
  z-index: 100;
  min-height: 3.5rem;
  background: rgba(8, 13, 11, 0.9);
  backdrop-filter: blur(12px);
  transition: min-height 220ms cubic-bezier(0.2, 0, 0, 1),
              background-color 220ms cubic-bezier(0.2, 0, 0, 1),
              backdrop-filter 220ms cubic-bezier(0.2, 0, 0, 1);
}
```

**Accessibility:**
- Landmark: `<header>` element
- Sticky header requires ViewportScroller offset configuration

#### 1.2 Brand Logo

**Purpose:** Site identity and home link

**Markup:**
```html
<a class="brand" routerLink="/" aria-label="Portfolio home">
  <span aria-hidden="true">&lt;/&gt;</span> 
  PORTFOLIO
  <span class="brand-dot">.</span>
</a>
```

**Specifications:**
```scss
.brand {
  font: 700 0.92rem/1.2 $font-mono;
  letter-spacing: 0.08em;
  text-decoration: none;
  white-space: nowrap;
  color: $color-text;
  
  > span:first-child {
    color: $color-accent;
    margin-right: 0.6rem;
  }
  
  .brand-dot {
    color: $color-accent;
  }
}
```

**States:**
- Default
- Hover: Underline
- Focus: Focus indicator

**Accessibility:**
- Descriptive aria-label
- Decorative code brackets hidden with aria-hidden

#### 1.3 Navigation Links

**Purpose:** Section navigation

**Markup:**
```html
<nav id="primary-nav" aria-label="Primary">
  <a routerLink="/" fragment="about">About</a>
  <a routerLink="/" fragment="skills">Skills</a>
  <a routerLink="/" fragment="projects">Projects</a>
  <a routerLink="/" fragment="contact">Contact</a>
</nav>
```

**Specifications:**
```scss
nav {
  display: flex;
  gap: 2rem;
  align-items: center;
  
  a {
    color: $color-text-muted;
    font-size: 0.88rem;
    text-decoration: none;
    transition: color 150ms $ease-standard;
    
    &:hover,
    &:focus-visible {
      color: $color-accent;
      text-decoration: underline;
    }
    
    &.active {
      color: $color-accent;
      border-bottom: 2px solid $color-accent;
    }
  }
}
```

**States:**
- Default: Muted color
- Hover: Accent color, underline
- Focus: Focus indicator, accent color
- Active: Accent color, bottom border (current section)

**Accessibility:**
- Landmark: `<nav aria-label="Primary">`
- Clear link text
- Visible focus indicators

#### 1.4 Mobile Menu Toggle

**Purpose:** Show/hide navigation on mobile

**Markup:**
```html
<button class="menu-toggle" 
        type="button" 
        [attr.aria-expanded]="menuOpen()" 
        aria-controls="primary-nav"
        (click)="menuOpen.set(!menuOpen())">
  {{ menuOpen() ? 'Close menu' : 'Menu' }} 
  <span aria-hidden="true">{{ menuOpen() ? '×' : '☰' }}</span>
</button>
```

**Specifications:**
```scss
.menu-toggle {
  display: none; // Hidden on desktop
  color: $color-text;
  border: 1px solid $color-border;
  background: transparent;
  border-radius: $radius-small;
  min-height: $target-min;
  padding: 0.4rem 0.8rem;
  font-weight: 700;
  cursor: pointer;
  
  &:hover {
    border-color: $color-accent;
  }
  
  &:focus-visible {
    outline: 2px solid $color-text;
    outline-offset: 2px;
    box-shadow: 0 0 0 2px $color-background;
  }
}

@media (max-width: 47.99rem) {
  .menu-toggle {
    display: inline-block;
  }
}
```

**States:**
- Collapsed (aria-expanded="false")
- Expanded (aria-expanded="true")
- Hover: Border accent
- Focus: Focus indicator

**Accessibility:**
- Type: button
- aria-expanded: true/false
- aria-controls: "primary-nav"
- Descriptive text + decorative icon

#### 1.5 Skip Link

**Purpose:** Keyboard navigation shortcut to main content

**Markup:**
```html
<a class="skip-link" href="#main">Skip to content</a>
```

**Specifications:**
```scss
.skip-link {
  position: absolute;
  z-index: 10;
  left: 1rem;
  top: -5rem;
  background: $color-accent;
  color: $color-background;
  padding: 0.7rem 1rem;
  text-decoration: none;
  border-radius: $radius-small;
  font-weight: 700;
  
  &:focus {
    top: 1rem;
  }
}
```

**States:**
- Hidden (off-screen)
- Focused (visible, positioned)

**Accessibility:**
- Always first focusable element
- Moves focus to #main on activation
- Clear descriptive text

### 2. Button Components

#### 2.1 Primary Button

**Purpose:** Primary call-to-action

**Markup:**
```html
<a class="button primary" href="...">
  Button Text
  <span aria-hidden="true">↗</span>
</a>
```

**Specifications:**
```scss
.button {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 1.5rem;
  min-height: $target-min;
  border: 1px solid $color-accent;
  border-radius: $radius-small;
  padding: 0.65rem 1rem;
  font-weight: 700;
  text-decoration: none;
  transition: filter 150ms $ease-standard,
              transform 150ms $ease-standard;
  
  &.primary {
    color: $color-on-accent;
    background: $color-accent;
    border-color: $color-accent;
  }
  
  &:hover,
  &:focus-visible {
    filter: brightness(1.15);
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    filter: none;
    transform: none;
  }
}
```

**States:**
- Default
- Hover: Brighter, lifted
- Focus: Focus indicator, brighter, lifted
- Active: Pressed down
- Disabled: Reduced opacity, no interaction

**Accessibility:**
- Min-height: 2.75rem
- Clear label text
- Decorative icons with aria-hidden
- Disabled state explained in nearby text

#### 2.2 Secondary Button

**Purpose:** Secondary actions

**Specifications:**
```scss
.button.secondary {
  color: $color-text;
  background: transparent;
  border-color: #708C7E; // Slightly lighter than default border
  
  &:hover,
  &:focus-visible {
    border-color: $color-accent;
    filter: brightness(1.15);
    transform: translateY(-1px);
  }
}
```

**States:** Same as primary button

**Accessibility:** Same as primary button

### 3. Card Components

#### 3.1 Project Card

**Purpose:** Display project summary with link to detail

**Markup:**
```html
<article class="project-card">
  <div class="editor-bar">
    <span class="dots" aria-hidden="true">
      <i></i><i></i><i></i>
    </span>
    <span>{{ project.slug }}.project</span>
    <span aria-hidden="true">↗</span>
  </div>
  <div class="card-body">
    <p class="card-index">// PROJECT</p>
    @if (project.isDemo) {
      <p class="demo-badge">Fictional demo</p>
    }
    <h3>{{ project.title }}</h3>
    <p class="card-summary">{{ project.summary }}</p>
    @if (project.technologies.length) {
      <ul class="tags" aria-label="Technologies">
        @for (tech of project.technologies; track $index) {
          <li>{{ tech }}</li>
        }
      </ul>
    }
    <a class="project-link" [routerLink]="['/projects', project.slug]">
      View project
      <span class="sr-only">: {{ project.title }}</span>
      <span aria-hidden="true"> ↗</span>
    </a>
  </div>
</article>
```

**Specifications:**
```scss
.project-card {
  background: $color-surface;
  border: 1px solid #365A49;
  border-radius: 0.6rem;
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: border-color 150ms $ease-standard,
              transform 220ms $ease-standard;
  
  &:hover,
  &:focus-within {
    border-color: $color-accent;
    transform: translateY(-2px);
  }
}

.editor-bar {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  border-bottom: 1px solid #365A49;
  padding: 0.9rem 1rem;
  color: $color-text-muted;
  font: 0.72rem $font-mono;
  overflow-wrap: anywhere;
  
  > span:last-child {
    margin-left: auto;
  }
}

.dots {
  display: inline-flex;
  gap: 0.3rem;
  flex-shrink: 0;
  
  i {
    width: 0.45rem;
    height: 0.45rem;
    background: $color-border;
    border-radius: 50%;
    
    &:first-child {
      background: $color-accent;
    }
  }
}

.card-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  flex: 1;
  
  h3 {
    font-size: 1.4rem;
    margin: 0.6rem 0;
    overflow-wrap: anywhere;
  }
}

.card-index {
  color: $color-accent;
  font: 700 0.75rem/1.5 $font-mono;
  letter-spacing: 0.12em;
  margin: 0;
}

.demo-badge {
  display: inline-block;
  align-self: flex-start;
  width: fit-content;
  background: #153C2B;
  border: 1px solid #4D9773;
  border-radius: 2rem;
  color: #CCFCE0;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.2rem 0.65rem;
  margin-bottom: 0.4rem;
}

.card-summary {
  color: $color-text-muted;
  flex: 1;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0;
  margin: 1rem 0 0 0;
  list-style: none;
  
  li {
    color: #C6ECD7;
    background: #1A3025;
    border-radius: 0.25rem;
    padding: 0.2rem 0.5rem;
    font: 0.75rem/1.5 $font-mono;
    overflow-wrap: anywhere;
  }
}

.project-link {
  color: $color-accent;
  margin-top: 1.6rem;
  width: fit-content;
  font-weight: 700;
  text-decoration: none;
  
  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
}
```

**States:**
- Default
- Hover: Accent border, lifted
- Focus-within: Accent border (when link focused)

**Accessibility:**
- Semantic: `<article>`
- Heading: `<h3>` with project title
- Link: Descriptive text including project title in sr-only span
- Demo badge: Always visible when isDemo true
- Decorative elements: aria-hidden
- Tags: `<ul aria-label="Technologies">`

#### 3.2 Detail Panel

**Purpose:** Display detailed project information

**Specifications:**
```scss
.detail-panel {
  background: $color-surface;
  border: 1px solid #365A49;
  border-radius: 0.6rem;
  margin-top: 3rem;
  
  .editor-bar {
    // Same as project card
  }
}

.detail-content {
  padding: clamp(1.5rem, 4vw, 3rem);
  
  h2 {
    font-size: 1.35rem;
    margin: 0 0 1rem;
  }
  
  .description {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: $color-text-muted;
    margin-bottom: 2rem;
  }
  
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 2rem;
  }
}
```

**Accessibility:**
- Semantic headings (H2)
- Pre-wrap preserves line breaks
- Clear button labels

#### 3.3 Stat Tile

**Purpose:** Display key metrics in hero

**Markup:**
```html
<div class="stat-tile">
  <div class="stat-number">{{ number || '—' }}</div>
  <div class="stat-label">{{ label }}</div>
</div>
```

**Specifications:**
```scss
.stat-tiles {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-top: 2rem;
}

.stat-tile {
  background: $color-surface;
  border: 1px solid #365A49;
  border-radius: $radius-card;
  padding: 1.5rem;
  text-align: center;
  
  @media (prefers-reduced-motion: no-preference) {
    animation: glow 2s ease-in-out infinite;
  }
}

@keyframes glow {
  0%, 100% {
    box-shadow: 0 0 10px rgba(64, 230, 154, 0.3);
  }
  50% {
    box-shadow: 0 0 20px rgba(64, 230, 154, 0.6);
  }
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: $color-accent;
  line-height: 1;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  color: $color-text-muted;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
```

**States:**
- Default
- Animated glow (no-preference)

**Accessibility:**
- Use "—" for unavailable data
- Clear label text
- Glow removed in reduced-motion

### 4. List Components

#### 4.1 Skill List

**Purpose:** Display skills with categories

**Markup:**
```html
<ul class="skill-list">
  <li>
    <span>{{ skill.name }}</span>
    <small>{{ skill.category }}</small>
  </li>
</ul>
```

**Specifications:**
```scss
.skill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  padding: 0;
  margin: 0;
  list-style: none;
  
  li {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    background: $color-surface;
    border: 1px solid #365A49;
    border-radius: $radius-small;
    padding: 0.75rem 1rem;
    max-width: 100%;
    flex-wrap: wrap;
    
    span {
      color: $color-text;
    }
    
    small {
      color: $color-text-muted;
      font-size: 0.875rem;
    }
  }
}
```

**Accessibility:**
- Semantic list
- Clear text labels
- Wraps naturally

#### 4.2 Experience List

**Purpose:** Display work experience

**Markup:**
```html
<ul class="experience-list">
  <li>
    <div>
      <h3>{{ item.roleTitle }}</h3>
      <p class="accent">{{ item.company }}</p>
    </div>
    <div>
      <p>{{ item.summary }}</p>
      <p class="muted">{{ item.startDate }} — {{ item.endDate || 'Present' }}</p>
    </div>
  </li>
</ul>
```

**Specifications:**
```scss
.experience-list {
  padding: 0;
  margin: 0;
  list-style: none;
  
  li {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 2rem;
    padding: 1.5rem 0;
    border-bottom: 1px solid #273B33;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  h3 {
    margin-bottom: 0.3rem;
  }
  
  p {
    margin-bottom: 0.5rem;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
}

@media (max-width: 47.99rem) {
  .experience-list li {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
}
```

**Accessibility:**
- Semantic list
- Heading hierarchy (H3)
- Clear date format

### 5. Form Components

**Note:** Contact form not currently implemented. Specifications provided for future reference.

#### 5.1 Text Input (Future)

**Specifications:**
```scss
.form-group {
  margin-bottom: 1.5rem;
}

.form-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 700;
  color: $color-text;
}

.form-input {
  width: 100%;
  min-height: $target-min;
  padding: 0.65rem 1rem;
  background: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-small;
  color: $color-text;
  font-family: inherit;
  font-size: 1rem;
  
  &:hover {
    border-color: $color-accent;
  }
  
  &:focus {
    outline: 2px solid $color-text;
    outline-offset: 2px;
    box-shadow: 0 0 0 2px $color-background;
    border-color: $color-accent;
  }
  
  &[aria-invalid="true"] {
    border-color: $color-danger;
  }
}

.form-error {
  color: $color-danger;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}
```

**Accessibility:**
- Persistent labels
- aria-describedby for errors
- aria-invalid for invalid fields
- Clear error messages

### 6. Feedback Components

#### 6.1 Loading State

**Markup:**
```html
<p role="status">Loading projects…</p>
```

**Specifications:**
```scss
[role="status"] {
  color: $color-text-muted;
  font-style: italic;
}
```

**Accessibility:**
- role="status" announces to screen readers
- Clear loading message

#### 6.2 Error State

**Markup:**
```html
<div class="error-state">
  <p role="alert">{{ errorMessage }}</p>
  <button class="button secondary" type="button" (click)="retry()">
    Retry {{ resourceName }}
  </button>
</div>
```

**Specifications:**
```scss
.error-state {
  padding: 2rem;
  text-align: center;
  
  [role="alert"] {
    color: $color-danger;
    margin-bottom: 1rem;
  }
}
```

**Accessibility:**
- role="alert" announces errors
- Clear error message
- Actionable retry button
- No sensitive error details

#### 6.3 Empty State

**Markup:**
```html
<p class="muted">No projects available yet.</p>
```

**Specifications:**
```scss
.muted {
  color: $color-text-muted;
  font-style: italic;
}
```

**Accessibility:**
- Clear empty state message
- Honest about unavailable content

### 7. Decorative Components

#### 7.1 Eyebrow Label

**Purpose:** Section labels and metadata

**Markup:**
```html
<p class="eyebrow">// 02 — TOOLKIT</p>
```

**Specifications:**
```scss
.eyebrow {
  color: $color-accent;
  font: 700 0.75rem/1.5 $font-mono;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin: 0 0 0.5rem 0;
}
```

#### 7.2 Accent Dot

**Purpose:** Visual accent in text

**Markup:**
```html
<span class="accent">.</span>
```

**Specifications:**
```scss
.accent {
  color: $color-accent;
}
```

#### 7.3 Online Indicator

**Purpose:** Status indicator in header

**Markup:**
```html
<span class="online-indicator">
  <span aria-hidden="true">●</span> ONLINE
</span>
```

**Specifications:**
```scss
.online-indicator {
  color: $color-text-muted;
  font: 0.75rem $font-mono;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  span:first-child {
    color: $color-accent;
    
    @media (prefers-reduced-motion: no-preference) {
      animation: pulse 2s ease-in-out infinite;
    }
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

**Accessibility:**
- Decorative dot with aria-hidden
- Text label "ONLINE" for meaning

### 8. Focus Indicators

**Global Focus Style:**

```scss
a:focus-visible,
button:focus-visible,
input:focus-visible,
textarea:focus-visible,
[tabindex]:focus-visible {
  outline: 2px solid $color-focus-outer;
  outline-offset: 2px;
  box-shadow: 0 0 0 2px $color-focus-inner;
}

@media (forced-colors: active) {
  a:focus-visible,
  button:focus-visible,
  input:focus-visible,
  textarea:focus-visible,
  [tabindex]:focus-visible {
    outline: 2px solid Highlight;
    box-shadow: none;
  }
}
```

**Requirements:**
- Visible in all contexts
- 2px width minimum
- Dual-color for contrast
- Not clipped by containers
- Forced-colors mode support

### 9. Utility Components

#### 9.1 Screen Reader Only

**Purpose:** Visually hidden but available to screen readers

**Markup:**
```html
<span class="sr-only">Additional context</span>
```

**Specifications:**
```scss
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

#### 9.2 Section Container

**Purpose:** Max-width content container

**Specifications:**
```scss
.wrap {
  width: min(100% - 2rem, 72rem);
  margin-inline: auto;
}

@media (min-width: 48rem) {
  .wrap {
    width: min(100% - 4rem, 72rem);
  }
}
```

#### 9.3 Section Spacing

**Purpose:** Consistent section padding

**Specifications:**
```scss
.section {
  padding: 5rem 0;
  border-top: 1px solid #273B33;
  scroll-margin-top: 4rem; // Offset for sticky header
  
  &:first-of-type {
    border-top: none;
  }
}

@media (max-width: 47.99rem) {
  .section {
    padding: 3.5rem 0;
  }
}
```

## Component State Matrix

| Component | Default | Hover | Focus | Active | Disabled | Error | Loading |
|-----------|---------|-------|-------|--------|----------|-------|---------|
| Primary Button | ✓ | ✓ | ✓ | ✓ | ✓ | — | — |
| Secondary Button | ✓ | ✓ | ✓ | ✓ | ✓ | — | — |
| Nav Link | ✓ | ✓ | ✓ | ✓ | — | — | — |
| Project Card | ✓ | ✓ | ✓ | — | — | — | — |
| Text Input | ✓ | ✓ | ✓ | — | ✓ | ✓ | — |
| Menu Toggle | ✓ | ✓ | ✓ | — | — | — | — |
| Skip Link | ✓ | — | ✓ | — | — | — | — |

## Implementation Checklist

### For Each Component:
- [ ] Markup structure follows specification
- [ ] All states implemented
- [ ] Hover effects work
- [ ] Focus indicators visible
- [ ] Keyboard navigation works
- [ ] Touch targets ≥44px
- [ ] Color contrast verified
- [ ] ARIA attributes correct
- [ ] Screen reader tested
- [ ] Responsive behavior works
- [ ] Reduced motion respected
- [ ] Forced colors mode tested

### Cross-Component:
- [ ] Consistent spacing
- [ ] Consistent colors
- [ ] Consistent typography
- [ ] Consistent borders/radius
- [ ] Consistent transitions
- [ ] Consistent focus style
- [ ] Consistent error handling

## Testing Scenarios

### Interactive Components:
1. Tab through all interactive elements
2. Activate with Enter/Space
3. Test with screen reader
4. Test on touch device
5. Test with keyboard only
6. Test in forced colors mode
7. Test with reduced motion
8. Test at 200% zoom

### Visual Components:
1. Verify colors match tokens
2. Verify spacing matches scale
3. Verify typography matches scale
4. Test with long content
5. Test with missing content
6. Test responsive behavior
7. Test in different browsers

---

**This specification defines all UI components for Frontend Engineer implementation. All measurements and colors reference design tokens. QA Engineer will verify component behavior and states.**
