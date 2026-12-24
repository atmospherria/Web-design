# Responsive Layout Specifications

## Overview

This document provides detailed responsive layout specifications for all sections of the CyberCode Portfolio. These specifications complement the visual-handoff.md document with precise layout measurements and behavior.

## Breakpoint Strategy

### Breakpoints (min-width)
- **Mobile:** 0 - 767px (< 48rem)
- **Tablet:** 768px - 1023px (48rem - 63.99rem)
- **Desktop:** 1024px+ (≥ 64rem)

### Container Behavior
- **Max-width:** 72rem (1152px)
- **Gutters:** 
  - Mobile: 1rem (16px)
  - Tablet+: 2rem (32px)
- **Calculation:** `width: min(100% - [gutters], 72rem)`

## Navigation Layouts

### Desktop (≥1024px)
```
┌─────────────────────────────────────────────────────────────┐
│ [Logo Badge] </> PORTFOLIO.    About Skills Projects Contact │
│ 24px         flex-grow         gap: 2rem          ● ONLINE   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
Height: 5rem (80px) default
Height: 3.5rem (56px) when scrolled (sticky)
```

**Layout:**
- Display: flex, justify-content: space-between, align-items: center
- Logo: flex-shrink: 0
- Nav: flex, gap: 2rem, align-items: center
- Links: font-size: 0.88rem, color: muted, hover: accent

**Sticky Behavior:**
- Trigger: scroll > 100px
- Position: sticky, top: 0, z-index: 100
- Background: rgba(8, 13, 11, 0.9)
- Backdrop-filter: blur(12px)
- Transition: 220ms cubic-bezier(0.2, 0, 0, 1)

### Tablet (768-1023px)
Same as desktop, may reduce spacing slightly if needed.

### Mobile (<768px)
```
┌─────────────────────────────────────────────────┐
│ </> PORTFOLIO.                    [☰ Menu]      │
│                                                  │
│ ┌──────────────────────────────────────────┐   │
│ │ About                                     │   │
│ │ Skills                                    │   │
│ │ Projects                                  │   │
│ │ Contact                                   │   │
│ └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

**Layout:**
- Header: flex-wrap: wrap, padding: 0.75rem 1rem
- Logo + Menu button: justify-content: space-between
- Menu button: 2.75rem min-height, border, emerald focus
- Nav: flex-basis: 100%, flex-direction: column, gap: 0
- Nav links: padding: 0.75rem 0, full-width
- Menu animation: max-height or transform transition

## Hero Section Layouts

### Desktop (≥1024px)
```
┌───────────────────────────────────────────────────────────────────────┐
│                                                                        │
│  ● DIGITAL PORTFOLIO / 01                    [Laptop Mockup]          │
│                                              /                    \    │
│  I TURN                                   [Terminal]          [About()]│
│  IDEAS INTO                                  \                    /    │
│  INTERFACES.                                                           │
│                                              [2×2 Stat Tiles]          │
│  Thoughtful software, from the                                         │
│  first sketch to the final click.            [CTA Button]             │
│                                                                        │
│  ⚡ Fast      🛡️ Clean     📦 Modern    👥 Client                     │
│                                                                        │
│  [Explore projects] [Get in touch]                                    │
│                                                                        │
└───────────────────────────────────────────────────────────────────────┘
Grid: 1.1fr 0.9fr (55% / 45%)
Gap: 5rem (80px)
Padding: 7rem 0 (112px top/bottom)
Min-height: 35rem (560px)
```

**Hero Copy (Left Column):**
- Eyebrow: 0.75rem mono, emerald, letter-spacing: 0.12em
- H1: clamp(2.8rem, 6vw, 5.6rem), line-height: 1.05, letter-spacing: -0.055em
  - Bold italic
  - Line 1: "I TURN" (white)
  - Line 2: "IDEAS INTO" (emerald)
  - Line 3: "INTERFACES" (white)
  - Period: emerald
- Subline: clamp(1.2rem, 2vw, 1.65rem), line-height: 1.4
- Intro: max-width: 38rem, color: muted
- Feature items: flex wrap, gap: 1.5rem
  - Icon: 24-32px, emerald
  - Label: 0.875rem, bold
- Buttons: flex wrap, gap: 0.75rem, margin-top: 2rem

**Hero Visual (Right Column):**
- Laptop: width: ~600px, perspective tilt
- Terminal: position: absolute, left: -50px, top: 20%, width: 200px
- About panel: position: absolute, right: -30px, top: 30%, width: 180px
- Stat tiles: 2×2 grid, gap: 1rem, margin-top: 2rem
  - Each tile: padding: 1.5rem, border, glow effect
  - Number: 2rem, bold, emerald
  - Label: 0.875rem, muted
- CTA: margin-top: 1.5rem, centered

### Tablet (768-1023px)
```
┌─────────────────────────────────────────────┐
│                                              │
│  ● DIGITAL PORTFOLIO / 01                   │
│                                              │
│  I TURN                                     │
│  IDEAS INTO                                 │
│  INTERFACES.                                │
│                                              │
│  Thoughtful software, from the              │
│  first sketch to the final click.           │
│                                              │
│  ⚡ Fast    🛡️ Clean    📦 Modern  👥 Client │
│                                              │
│  [Explore projects] [Get in touch]          │
│                                              │
│  [Laptop Mockup]                            │
│  [2×2 Stat Tiles]                           │
│                                              │
└─────────────────────────────────────────────┘
Grid: 1fr (stacked)
Gap: 2rem
Padding: 5rem 0
```

**Changes:**
- Single column, copy first
- Laptop: width: 100%, max-width: 500px, centered
- Remove or simplify floating terminal/panel
- Feature items: 2×2 grid or wrap
- Stat tiles: 2×2 grid maintained

### Mobile (<768px)
```
┌───────────────────────────────┐
│                                │
│  ● DIGITAL PORTFOLIO / 01     │
│                                │
│  I TURN                       │
│  IDEAS INTO                   │
│  INTERFACES.                  │
│                                │
│  Thoughtful software, from    │
│  the first sketch to the      │
│  final click.                 │
│                                │
│  ⚡ Fast & Scalable           │
│  🛡️ Clean & Secure            │
│  📦 Modern Stack              │
│  👥 Client Focused            │
│                                │
│  [Explore projects]           │
│  [Get in touch]               │
│                                │
│  [Phone Mockup]               │
│                                │
│  [2×2 Stat Tiles]             │
│                                │
└───────────────────────────────┘
Grid: 1fr
Padding: 4rem 0
```

**Changes:**
- H1: Smaller responsive size
- Feature items: Vertical list, full labels
- Buttons: Stack vertically if needed
- Visual: Phone mockup instead of laptop
- Stat tiles: 2×2 or single column if too cramped
- Remove floating decorative elements

## Skills Section Layouts

### Desktop (≥1024px)
```
┌─────────────────────────────────────────────────────────────┐
│  // 02 — TOOLKIT                                             │
│  Skills.                        Tools & technologies         │
│                                                               │
│  [TypeScript] [Angular] [React] [Node.js] [PostgreSQL]      │
│  [Docker] [AWS] [Git] [SCSS] [REST API] [GraphQL]           │
│  [Jest] [Cypress] [Figma] [Responsive Design]               │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

**Layout:**
- Section heading: flex, justify-content: space-between, align-items: end
- Skill list: flex wrap, gap: 0.7rem
- Each skill: padding: 0.75rem 1rem, border, background: surface
  - Name: primary text
  - Category: small muted text
  - Display: flex, gap: 0.8rem, align-items: center

### Tablet & Mobile
Same layout, wraps naturally. Ensure pills don't overflow container.

## Projects Section Layouts

### Desktop (≥1024px) - 3 Columns
```
┌─────────────────────────────────────────────────────────────────┐
│  // 04 — SELECTED WORK                                          │
│  Projects.                      A closer look at the work       │
│                                                                  │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐                        │
│  │●●● file │  │●●● file │  │●●● file │                        │
│  ├─────────┤  ├─────────┤  ├─────────┤                        │
│  │PROJECT  │  │PROJECT  │  │PROJECT  │                        │
│  │Demo     │  │Demo     │  │Demo     │                        │
│  │Title    │  │Title    │  │Title    │
│  │Summary  │  │Summary  │  │Summary  │                        │
│  │[tags]   │  │[tags]   │  │[tags]   │                        │
│  │View ↗   │  │View ↗   │  │View ↗   │                        │
│  └─────────┘  └─────────┘  └─────────┘                        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
Grid: repeat(3, minmax(0, 1fr))
Gap: 1rem
```

**Card Structure:**
- Editor bar: padding: 0.9rem 1rem, border-bottom
  - Dots: 0.45rem circles, gap: 0.3rem
  - Filename: 0.72rem mono
  - Arrow: margin-left: auto
- Card body: padding: 1.5rem, flex column
  - Index: 0.75rem mono, emerald
  - Demo badge: inline-block, padding: 0.2rem 0.65rem, emerald bg
  - H3: 1.4rem, margin: 0.6rem 0
  - Summary: flex: 1, muted
  - Tags: flex wrap, gap: 0.5rem, margin-top: 1rem
  - Link: margin-top: 1.6rem, emerald, bold

### Tablet (768-1023px) - 2 Columns
```
┌───────────────────────────────────────┐
│  // 04 — SELECTED WORK                │
│  Projects.                             │
│  A closer look at the work            │
│                                        │
│  ┌─────────┐  ┌─────────┐            │
│  │●●● file │  │●●● file │            │
│  ├─────────┤  ├─────────┤            │
│  │PROJECT  │  │PROJECT  │            │
│  │...      │  │...      │            │
│  └─────────┘  └─────────┘            │
│                                        │
│  ┌─────────┐  ┌─────────┐            │
│  │●●● file │  │●●● file │            │
│  └─────────┘  └─────────┘            │
│                                        │
└───────────────────────────────────────┘
Grid: repeat(2, minmax(0, 1fr))
Gap: 1rem
```

### Mobile (<768px) - 1 Column
```
┌─────────────────────────┐
│  // 04 — SELECTED WORK  │
│  Projects.              │
│  A closer look at the   │
│  work                   │
│                          │
│  ┌─────────────────┐   │
│  │●●● file.project │   │
│  ├─────────────────┤   │
│  │// PROJECT       │   │
│  │Fictional demo   │   │
│  │Project Title    │   │
│  │Summary text...  │   │
│  │[tag] [tag]      │   │
│  │View project ↗   │   │
│  └─────────────────┘   │
│                          │
│  ┌─────────────────┐   │
│  │...              │   │
│  └─────────────────┘   │
│                          │
└─────────────────────────┘
Grid: 1fr
Gap: 1rem
```

## Experience Section Layouts

### Desktop (≥1024px)
```
┌─────────────────────────────────────────────────────────────┐
│  // 03 — BACKGROUND                                          │
│  Experience.                                                 │
│                                                               │
│  ┌──────────────┬────────────────────────────────────────┐  │
│  │ Role Title   │ Summary of responsibilities and         │  │
│  │ Company      │ achievements in this role.              │  │
│  │              │ 2020 — 2023                             │  │
│  ├──────────────┼────────────────────────────────────────┤  │
│  │ Role Title   │ Summary...                              │  │
│  │ Company      │ 2018 — 2020                             │  │
│  └──────────────┴────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
Grid: 1fr 2fr
Gap: 2rem
```

**List Item:**
- Display: grid, grid-template-columns: 1fr 2fr, gap: 2rem
- Padding: 1.5rem 0
- Border-bottom: 1px solid #273B33
- Left column: Role (H3), Company (emerald)
- Right column: Summary, Dates (muted)

### Tablet (768-1023px)
May maintain 2-column or switch to stacked depending on content width.

### Mobile (<768px)
```
┌─────────────────────────────┐
│  // 03 — BACKGROUND         │
│  Experience.                │
│                              │
│  ─────────────────────────  │
│  Role Title                 │
│  Company                    │
│  Summary of role...         │
│  2020 — 2023                │
│  ─────────────────────────  │
│  Role Title                 │
│  Company                    │
│  Summary...                 │
│  2018 — 2020                │
│  ─────────────────────────  │
│                              │
└─────────────────────────────┘
Grid: 1fr
Gap: 0.5rem
```

## Contact Section Layouts

### Desktop (≥1024px)
```
┌─────────────────────────────────────────────────────────────┐
│  // 05 — CONTACT                                             │
│  Get in touch.                                               │
│                                                               │
│  [Email Developer Name ↗]                                    │
│                                                               │
│  GitHub ↗    LinkedIn ↗    Twitter ↗    Portfolio ↗         │
│                                                               │
└─────────────────────────────────────────────────────────────┘
Padding: 5rem 0 7rem 0
```

**Layout:**
- H2: margin-bottom: 1.5rem
- Email button: Primary style, margin-bottom: 1.5rem
- Social links: flex wrap, gap: 1.5rem

### Mobile (<768px)
Same layout, links wrap to multiple lines or stack vertically.

## Project Detail Page Layouts

### Desktop (≥1024px)
```
┌─────────────────────────────────────────────────────────────┐
│  ← Back to projects                                          │
│                                                               │
│  // PROJECT DETAILS                                          │
│  Fictional demo                                              │
│  Project Title.                                              │
│  Brief summary of the project concept                        │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ ●●● project-slug.project                               │ │
│  ├────────────────────────────────────────────────────────┤ │
│  │                                                         │ │
│  │  About this project                                    │ │
│  │  Detailed description of the project, its goals,       │ │
│  │  challenges, and outcomes. Multiple paragraphs.        │ │
│  │                                                         │ │
│  │  Technologies                                          │ │
│  │  [tag] [tag] [tag] [tag] [tag]                        │ │
│  │                                                         │ │
│  │  [Live project ↗]  [Source code ↗]                    │ │
│  │                                                         │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
└─────────────────────────────────────────────────────────────┘
Padding: 4rem 0 7rem 0
Min-height: 70vh
```

**Layout:**
- Back link: margin-bottom: 3rem, emerald
- H1: margin-top: 0.7rem
- Detail panel: margin-top: 3rem
  - Editor bar: same as project cards
  - Content: padding: clamp(1.5rem, 4vw, 3rem)
  - H2: 1.35rem, margin: 0 0 1rem
  - Description: white-space: pre-wrap, margin-bottom: 2rem
  - Tags: margin-bottom: 2rem
  - Buttons: flex wrap, gap: 0.75rem

### Mobile (<768px)
Same structure, reduced padding, full-width with gutters.

## 404 Page Layout

### All Sizes
```
┌─────────────────────────────┐
│                              │
│  // 404                     │
│  Page not found.            │
│  The requested page does    │
│  not exist.                 │
│                              │
│  [Back to home]             │
│                              │
└─────────────────────────────┘
Centered, max-width: 40rem
Padding: 4rem 0 7rem 0
Min-height: 70vh
```

## Footer Layout

### All Sizes
```
┌─────────────────────────────────────────────────────────────┐
│  PORTFOLIO / SELECTED WORK          Back to projects ↑      │
└─────────────────────────────────────────────────────────────┘
Border-top: 1px
Padding: 2rem 0
Flex: justify-content: space-between, wrap
```

**Mobile:** May stack vertically or wrap naturally.

## Spacing Scale Reference

```scss
$space-1:  0.25rem  // 4px
$space-2:  0.5rem   // 8px
$space-3:  0.75rem  // 12px
$space-4:  1rem     // 16px
$space-6:  1.5rem   // 24px
$space-8:  2rem     // 32px
$space-12: 3rem     // 48px
$space-16: 4rem     // 64px
$space-24: 6rem     // 96px
```

## Typography Scale Reference

```scss
// Body
$font-size-small: 0.875rem  // 14px
$font-size-body:  1rem      // 16px

// Headings
$font-size-heading: clamp(1.75rem, 3vw, 2.75rem)  // 28-44px
$font-size-hero:    clamp(2.5rem, 6vw, 5rem)      // 40-80px

// Hero specific
H1 hero: clamp(2.8rem, 6vw, 5.6rem)  // 44.8-89.6px, bold italic
Subline: clamp(1.2rem, 2vw, 1.65rem) // 19.2-26.4px

// Line heights
$line-height-body:    1.6
$line-height-heading: 1.1
Hero H1:              1.05
```

## Z-Index Scale

```scss
$z-skip-link:    10
$z-header:       100
$z-menu:         90
$z-floating:     5
$z-modal:        200  // If modals added
```

## Implementation Notes

### CSS Grid
```scss
// Desktop hero
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 5rem;
  align-items: center;
}

// Project grid
.project-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

// Responsive
@media (max-width: 63.99rem) {
  .project-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 47.99rem) {
  .hero {
    grid-template-columns: 1fr;
  }
  .project-grid {
    grid-template-columns: 1fr;
  }
}
```

### Flexbox
```scss
// Navigation
nav {
  display: flex;
  gap: 2rem;
  align-items: center;
}

// Feature items
.feature-items {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}

// Buttons
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
```

### Container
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

## Testing Checklist

### Viewport Sizes
- [ ] 320px (iPhone SE)
- [ ] 375px (iPhone X)
- [ ] 768px (iPad portrait)
- [ ] 1024px (iPad landscape)
- [ ] 1280px (Laptop)
- [ ] 1920px (Desktop)

### Zoom Levels
- [ ] 100%
- [ ] 200%
- [ ] 400% (WCAG AAA)

### Orientation
- [ ] Portrait
- [ ] Landscape

### Content Overflow
- [ ] Long project titles
- [ ] Long descriptions
- [ ] Many tags
- [ ] Long URLs
- [ ] Translated text (longer than English)

### Edge Cases
- [ ] Empty states (no projects, no skills)
- [ ] Single item (one project)
- [ ] Many items (20+ projects)
- [ ] Very long content in detail page
- [ ] Missing images

---

**This specification provides precise layout measurements for Frontend Engineer implementation. All measurements are provisional and may be adjusted based on actual content and testing.**
