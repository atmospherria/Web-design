# Visual Handoff: CyberCode Portfolio

## Document Status

This is a design specification and implementation reference for Frontend Engineer. No implementation, testing, or accessibility verification has been performed. All visual assets are original generated artwork stored in `frontend/src/assets/portfolio/`.

**Branch:** team-test-02  
**Target:** Angular standalone SCSS frontend  
**API Contracts:** GET /api/v1/portfolio, /api/v1/projects, /api/v1/projects/{slug} (database-backed, no changes)

## Design Objective

Transform the current flat dark portfolio interface into a modern, futuristic "CyberCode" aesthetic with:
- Bold italic hero headline: "FROM BLUEPRINT / TO BROWSER / WITH PURPOSE" (TO BROWSER in emerald)
- Subline: "Clear interfaces, careful engineering, and attention to the details people use."
- Responsive device mockups showing portfolio screens
- Floating decorative terminal and code panels
- Subtle network/code background texture
- Four inline feature icons with labels
- Editor-style project cards with chrome dots
- Glowing stat tiles and prominent CTA
- Sticky compact navigation with scroll behavior
- Comprehensive responsive layouts for all sections
- Smooth animations with reduced-motion support

## Visual Language

### Color Palette
Defined in `frontend/src/styles/_tokens.scss`:

| Role | Token | Value | Usage |
|------|-------|-------|-------|
| Background | `$color-background` | `#080D0B` | Page base, near-black with blue-emerald tint |
| Surface | `$color-surface` | `#101916` | Cards, panels, raised elements |
| Accent | `$color-accent` | `#40E69A` | Primary actions, highlights, emerald/mint |
| Text | `$color-text` | `#F0F7F3` | Primary content |
| Muted | `$color-text-muted` | `#B8C9C0` | Secondary text, descriptions |
| Border | `$color-border` | `#547166` | Decorative borders |
| Danger | `$color-danger` | `#FFB4AB` | Errors (with text, never color alone) |
| On Accent | `$color-on-accent` | `#080D0B` | Text on accent backgrounds |

### Typography
- **Sans:** System stack (already defined in tokens)
- **Mono:** System monospace for labels, filenames, code-like ornament
- **Body:** 1rem / 1.6 line-height
- **Small:** 0.875rem
- **Heading:** `clamp(1.75rem, 3vw, 2.75rem)` / 1.1 line-height
- **Hero:** `clamp(2.5rem, 6vw, 5rem)` / 1.05 line-height, bold italic, letter-spacing -0.055em

### Spacing & Layout
- **Scale:** 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6 rem (tokens $space-1 through $space-24)
- **Max width:** 88rem content container
- **Gutters:** 1rem mobile, 2rem tablet+
- **Radius:** 0.375rem controls, 0.75rem cards, 9999px pills
- **Target size:** 2.75rem minimum for interactive controls

### Breakpoints (min-width)
- **Mobile:** < 48rem (768px)
- **Tablet:** 48rem to < 64rem (768px - 1023px)
- **Desktop:** ≥ 64rem (1024px+)

## Section Specifications

### 1. Navigation (All Pages)

**Desktop (≥64rem):**
- Full-height header ~5rem, horizontal layout
- Left: Logo badge (optional SVG icon) + "</> PORTFOLIO." text
- Right: Horizontal nav links (About, Skills, Projects, Contact) + "● ONLINE" indicator
- Background: `#080D0B` with 1px bottom border `#273B33`
- Links: muted color, emerald on hover, underline on hover

**Sticky Behavior (all sizes):**
- After ~100px scroll, header becomes sticky with:
  - Reduced height ~3.5rem
  - Backdrop blur: `backdrop-filter: blur(12px)`
  - Semi-transparent background: `rgba(8, 13, 11, 0.9)`
  - Smooth transition 220ms
- Highlights current section based on scroll position (emerald underline or color)
- Frontend implements with Angular ViewportScroller.setOffset and IntersectionObserver

**Tablet (48-64rem):**
- Same layout, slightly reduced spacing

**Mobile (<48rem):**
- Logo left, hamburger menu button right (☰ / ×)
- Menu button: 2.75rem min-height, border, emerald on focus
- Expanded menu: full-width vertical list below header
- Menu closes on: link selection, Escape key, outside click
- Smooth expand/collapse animation (max-height or transform)
- Menu items: full-width touch targets, 0.75rem vertical padding

**Accessibility:**
- Skip link: "Skip to content" → #main, visible on focus
- Menu button: `aria-expanded`, `aria-controls="primary-nav"`
- Nav: `<nav aria-label="Primary">`
- Logo: appropriate alt text or aria-label
- Focus indicators: 2px dual-color (dark inner, light outer) with 2px offset

### 2. Hero Section

**Layout - Desktop (≥64rem):**
```
[Hero Copy: 55%]                    [Hero Visual: 45%]
- Eyebrow: "● DIGITAL PORTFOLIO / 01"
- H1: "FROM BLUEPRINT / TO BROWSER / WITH PURPOSE"
  (three lines, "TO BROWSER" in emerald)
- Subline: "Clear interfaces, careful engineering..."
- Intro paragraph (API: profile.bio or placeholder)
- Four inline feature items with icons:
  ⚡ Fast & Scalable
  🛡️ Clean & Secure
  📦 Modern Stack
  👥 Client Focused
- Two buttons: "Explore projects" (primary),
  "Get in touch" (secondary)

[Laptop mockup showing responsive portfolio views
 with floating terminal left, About() syntax panel 
 right, 2×2 stat tiles below, all with perspective/tilt]
```

**Hero Copy:**
- H1: Bold italic, hero font size, white/emerald/white split
  - Line 1: "FROM BLUEPRINT" (white)
  - Line 2: "TO BROWSER" (emerald `$color-accent`)
  - Line 3: "WITH PURPOSE" (white)
  - Ending period in emerald
- Subline: 1.2-1.65rem, normal weight, `$color-text`: "Clear interfaces, careful engineering, and attention to the details people use."
- Intro: Max-width 38rem, `$color-text-muted`
- Feature items: Horizontal flex wrap, gap 1.5rem
  - Icon: 24-32px, emerald color
  - Label: Small bold text, emerald or white
  - Use SVG symbols from `frontend/src/assets/portfolio/svg/feature-icons.svg`
- Buttons: Stacked horizontally, gap 0.75rem, wrap on narrow

**Hero Visual:**
- Primary: Laptop mockup image (`laptop-mockup.png`)
  - Perspective tilt ~5-10deg
  - Subtle drop shadow or glow
  - Screen shows responsive portfolio interface (desktop view of this site)
  - Emphasize showing the portfolio's own responsive design
- Floating left: Terminal window (`terminal-window.png`)
  - Semi-transparent, slight tilt
  - Positioned overlapping laptop left edge
  - Z-index layering
- Floating right: About() syntax panel (`about-syntax-panel.png`)
  - Slight opposite tilt
  - Positioned near laptop right
- Below laptop: 2×2 grid of stat tiles
  - Each tile: dark surface, emerald accent number, label
  - Placeholder stats: "—" or "Bio coming soon"
  - Glowing border effect (box-shadow with emerald)
  - Example: "5+ / Years" "20+ / Projects" "—" "—"
- CTA below stats: "Let's build together" button or link

**Tablet (48-64rem):**
- Stack vertically or reduce visual complexity
- Maintain laptop mockup showing responsive portfolio views
- Simplify floating elements

**Mobile (<48rem):**
- Single column, copy first
- H1 remains bold italic, responsive font size
- Feature items: 2×2 grid or vertical list
- Visual: Phone mockup showing mobile version of portfolio, simplified
- Remove or minimize floating decorative elements
- Stat tiles: 2×2 or single column

**Animation (prefers-reduced-motion: no-preference):**
- Staggered entrance: Hero copy fades up 400ms, visual 600ms, stats 800ms
- Total sequence ≤800ms, all elements visible by default if JS fails
- Floating elements: subtle hover tilt or float (transform 3-5px, 2-3s ease-in-out infinite)
- Stat tiles: subtle glow pulse on emerald border (opacity 0.5-1, 2s ease-in-out infinite)
- Buttons: 150ms color/transform on hover/focus

**Reduced Motion:**
- Immediate visibility, no entrance animations
- Remove floating/pulse animations
- Preserve hover/focus feedback (instant or ≤100ms)

### 3. About Section

**Layout:**
- Section ID: `#about` (may combine with hero or separate)
- H2: "About." with emerald period
- Content: Profile bio from API (`profile.bio`) or "Bio coming soon"
- Optional: About() syntax panel as decorative element (aria-hidden)
- Max-width prose container

**Responsive:**
- Desktop: Two-column if content + visual
- Tablet/Mobile: Single column

### 4. Skills Section

**Layout:**
- Section ID: `#skills`
- Eyebrow: "// 02 — TOOLKIT"
- H2: "Skills." with emerald period
- Description: "Tools & technologies"
- Skill list: Flex wrap, gap 0.7rem
  - Each skill: Pill or card with name + category
  - Background: `$color-surface`, border, padding 0.75rem 1rem
  - Name: Primary text, Category: Muted small text
- Empty state: "No skills available yet."

**Responsive:**
- Wraps naturally, maintains readability
- Mobile: Ensure pills don't overflow, wrap text

### 5. Experience Section

**Layout:**
- Section ID: `#experience` (optional, only if API provides data)
- Eyebrow: "// 03 — BACKGROUND"
- H2: "Experience." with emerald period
- List: Grid or timeline layout
  - Each item: Role title (H3), Company (emerald), Summary, Dates
  - Desktop: Two-column grid (dates left, content right)
  - Mobile: Single column, dates below content
- Empty state: "No experience available yet."

**Responsive:**
- Desktop: 1fr 2fr grid
- Mobile: Single column, reduced spacing

### 6. Projects Section

**Layout:**
- Section ID: `#projects`
- Eyebrow: "// 04 — SELECTED WORK"
- H2: "Projects." with emerald period
- Description: "A closer look at the work"
- Project grid: Responsive columns

**Project Cards:**
- Editor-style chrome:
  - Top bar: Three dots (emerald, gray, gray) + filename label + arrow
  - Dots: 0.45rem circles, flex gap 0.3rem
  - Filename: Monospace, small, `slug.project`
  - Border bottom on bar
- Card body:
  - Index: "// PROJECT" eyebrow
  - Badge: "Fictional demo" (always visible, emerald background, rounded)
  - H3: Project title
  - Summary: Muted text, flex-grow
  - Tech tags: Horizontal wrap, small monospace pills
  - Link: "View project ↗" emerald, bottom of card
- States:
  - Default: Border `#365A49`
  - Hover: Border emerald, 150ms transition
  - Focus-within: Border emerald (for keyboard nav)
- Aspect ratio: Maintain consistent card heights or min-height

**Grid Responsive:**
- Desktop (≥64rem): 3 columns (4 columns if content fits, test with real data)
- Tablet (48-64rem): 2 columns
- Mobile (<48rem): 1 column

**Empty/Error States:**
- Loading: "Loading projects…" with role="status"
- Error: Error message + "Retry projects" button
- Empty: "No projects available yet."

**Animation:**
- Hover: Border color 150ms, optional subtle lift (transform translateY(-2px))
- Entrance: Optional staggered fade-in on scroll (IntersectionObserver)
- Reduced motion: Immediate visibility, instant hover feedback

### 7. Project Detail Page

**Layout:**
- Back link: "← Back to projects" (links to /#projects)
- Eyebrow: "// PROJECT DETAILS"
- Badge: "Fictional demo" (if isDemo)
- H1: Project title with emerald period
- Subheading: Summary (hero-headline size)
- Detail panel (editor chrome):
  - Top bar: dots + filename
  - Content area:
    - H2: "About this project"
    - Description: Pre-wrap, `$color-text-muted`
    - H2: "Technologies"
    - Tech tags
    - Buttons: "Live project ↗" (if valid URL), "Source code ↗" (if valid URL)
    - Only show buttons if URLs exist and are valid HTTPS
- Min-height: 70vh

**Responsive:**
- Desktop: Centered max-width container (88rem)
- Mobile: Full-width with gutters, reduced padding

**States:**
- Loading: "Loading project…"
- Error: Error message + "Retry project" button
- Ready: Full content

### 8. Contact Section

**Layout:**
- Section ID: `#contact`
- Eyebrow: "// 05 — CONTACT"
- H2: "Get in touch." with emerald period
- Primary CTA: "Email [Name] ↗" button (if email available)
  - Uses `profile.contactEmail` from API
  - Validates as safe email (safeEmail helper)
- Social links: Horizontal list with icons/labels
  - Each link: Label + arrow, opens in new tab
  - Validates URLs (safeHttpsUrl helper)
- Unavailable state: "Email contact is not available." or "Contact information is unavailable."

**Responsive:**
- Desktop: Horizontal social links
- Mobile: Wrap or vertical list

**No Form:**
- Contact form is optional and requires separate approval
- Current spec: Direct email link only
- If form added later: Requires validation, submission service, privacy policy

### 9. Footer (All Pages)

**Layout:**
- Border top: 1px `#273B33`
- Padding: 2rem vertical
- Content: "PORTFOLIO / SELECTED WORK" + "Back to projects ↑" link
- Monospace small text, muted color
- Flex justify-between, wrap on mobile

**Responsive:**
- Desktop: Horizontal space-between
- Mobile: Vertical stack or wrap

### 10. 404 Page

**Layout:**
- Eyebrow: "// 404"
- H1: "Page not found." with emerald period
- Message: "The requested page does not exist."
- Button: "Back to home" (secondary style, links to /)

**Responsive:**
- Centered content, max-width container (88rem)

## Animation & Motion Specifications

### Principles
- **Purpose:** Enhance comprehension, feedback, hierarchy, engagement
- **Performance:** Prefer transform/opacity, avoid layout thrashing
- **Accessibility:** Respect `prefers-reduced-motion: reduce`
- **Fallback:** All content visible by default if JS fails

### Hero Entrance (no-preference)
```scss
// Staggered fade-up animation
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-copy {
  animation: fadeUp 400ms cubic-bezier(0.2, 0, 0, 1) forwards;
}

.hero-visual {
  animation: fadeUp 600ms cubic-bezier(0.2, 0, 0, 1) 200ms forwards;
  opacity: 0; // Initial state
}

.stat-tiles {
  animation: fadeUp 800ms cubic-bezier(0.2, 0, 0, 1) 400ms forwards;
  opacity: 0; // Initial state
}
```

### Ambient Animations (no-preference, bounded)
```scss
// Floating terminal/panels - subtle vertical float
@keyframes float {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-8px) rotate(-2deg); }
}

.terminal-window {
  animation: float 3s ease-in-out infinite;
}

// Stat tile glow pulse
@keyframes glow {
  0%, 100% { box-shadow: 0 0 10px rgba(64, 230, 154, 0.3); }
  50% { box-shadow: 0 0 20px rgba(64, 230, 154, 0.6); }
}

.stat-tile {
  animation: glow 2s ease-in-out infinite;
}

// Online indicator pulse
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.online-indicator {
  animation: pulse 2s ease-in-out infinite;
}

// Terminal typing cursor (optional)
@keyframes blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}

.cursor {
  animation: blink 1s step-end infinite;
}
```

### Scroll Reveals (no-preference, optional)
```typescript
// IntersectionObserver for project cards
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      entry.target.style.animation = `fadeUp 400ms cubic-bezier(0.2, 0, 0, 1) ${index * 100}ms forwards`;
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.project-card').forEach(card => {
  card.style.opacity = '0';
  observer.observe(card);
});
```

### Hover/Focus Transitions (all motion preferences)
```scss
// Project cards
.project-card {
  transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1),
              transform 220ms cubic-bezier(0.2, 0, 0, 1);
  
  &:hover, &:focus-within {
    border-color: $color-accent;
    transform: translateY(-2px);
  }
}

// Buttons
.button {
  transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1),
              border-color 150ms cubic-bezier(0.2, 0, 0, 1),
              transform 150ms cubic-bezier(0.2, 0, 0, 1);
  
  &:hover, &:focus-visible {
    filter: brightness(1.15);
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
}

// Navigation links
nav a {
  transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
  
  &:hover, &:focus-visible {
    color: $color-accent;
  }
}
```

### Sticky Navigation Transition
```scss
.site-header {
  transition: height 220ms cubic-bezier(0.2, 0, 0, 1),
              background-color 220ms cubic-bezier(0.2, 0, 0, 1),
              backdrop-filter 220ms cubic-bezier(0.2, 0, 0, 1);
  
  &.scrolled {
    height: 3.5rem;
    background-color: rgba(8, 13, 11, 0.9);
    backdrop-filter: blur(12px);
  }
}
```

### Smooth Scrolling
```scss
html {
  scroll-behavior: smooth;
}

// Offset for sticky header (Angular ViewportScroller)
// Frontend implements: viewportScroller.setOffset([0, 56]); // 3.5rem
```

### Route Transitions (optional, Angular)
```typescript
// Soft fade transition between routes
export const routeTransition = trigger('routeTransition', [
  transition('* <=> *', [
    query(':enter, :leave', [
      style({
        position: 'absolute',
        width: '100%',
        opacity: 0
      })
    ], { optional: true }),
    query(':enter', [
      animate('300ms ease-in', style({ opacity: 1 }))
    ], { optional: true })
  ])
]);
```

### Reduced Motion Override
```scss
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  
  // Preserve essential feedback with instant transitions
  .project-card:hover,
  .button:hover,
  nav a:hover {
    transition-duration: 0ms;
  }
  
  // Remove ambient animations
  .terminal-window,
  .stat-tile,
  .online-indicator,
  .cursor {
    animation: none !important;
  }
}
```

### Performance Considerations
- Use `will-change` sparingly, only during active animations
- Prefer `transform` and `opacity` (GPU-accelerated)
- Avoid animating `width`, `height`, `top`, `left` (layout thrashing)
- Use `contain: layout` or `contain: paint` where appropriate
- Test on mobile devices, not just desktop
- Monitor frame rate with DevTools Performance panel
- Lazy-load images and defer non-critical animations
- Pause animations when elements are off-screen (IntersectionObserver)

## Accessibility Requirements

### Semantic Structure
- Proper heading hierarchy (H1 → H2 → H3)
- Landmark regions: `<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`
- Section IDs for fragment navigation: #about, #skills, #projects, #contact
- Skip link to #main, visible on focus

### Keyboard Navigation
- All interactive elements reachable via Tab
- Logical tab order (matches visual order)
- Visible focus indicators (2px dual-color, 2px offset)
- Menu closes on Escape key
- Smooth scroll respects reduced-motion
- No keyboard traps

### Focus Management
- Skip link moves focus to main content
- Menu toggle manages aria-expanded
- Modal/disclosure patterns (if added) manage focus properly
- Focus returns to trigger after closing menu

### ARIA Attributes
- `aria-label` on navigation: "Primary"
- `aria-expanded` on menu toggle
- `aria-controls` linking toggle to menu
- `aria-hidden="true"` on decorative elements (dots, arrows, background textures)
- `role="status"` on loading messages
- `role="alert"` on error messages
- `aria-describedby` on form inputs (if form added)
- `aria-invalid` on invalid inputs (if form added)

### Color & Contrast
- Target WCAG 2.2 AA:
  - Normal text: ≥4.5:1
  - Large text: ≥3:1
  - UI components: ≥3:1
- Verify actual rendered contrast (not just token values)
- Do not convey information by color alone
- Provide text labels for all icons
- Error states include text, not just color
- Focus indicators meet 3:1 contrast against adjacent colors

**Contrast Calculations (provisional, verify in context):**
- `#F0F7F3` on `#080D0B`: ~15:1 ✓
- `#B8C9C0` on `#080D0B`: ~9:1 ✓
- `#40E69A` on `#080D0B`: ~8:1 ✓
- `#080D0B` on `#40E69A`: ~8:1 ✓ (buttons)
- Borders `#547166` on `#080D0B`: ~3.5:1 ✓ (decorative only)

### Screen Readers
- Meaningful alt text for images (or empty alt for decorative)
- Link text describes destination ("View project: [title]" not just "View")
- Button text describes action ("Retry projects" not just "Retry")
- Decorative elements hidden with aria-hidden
- Status and error messages announced with role attributes
- Form labels persistent and associated (if form added)

### Touch & Interaction
- Minimum touch target: 2.75rem (44px) in both dimensions
- Adequate spacing between interactive elements
- Hover effects have keyboard equivalents
- No hover-only content (mobile users can't hover)
- Gestures have keyboard alternatives

### Reduced Motion
- Respect `prefers-reduced-motion: reduce`
- Remove entrance animations, floating effects, pulses
- Preserve instant hover/focus feedback
- Content remains accessible without animation
- No auto-playing videos or animations

### Testing Requirements
- Manual keyboard navigation test
- Screen reader test (NVDA, JAWS, VoiceOver)
- Contrast verification with tools (axe, Lighthouse)
- Zoom test (200%, 400%)
- Mobile device test (touch, orientation)
- Reduced motion test
- Forced colors mode test (Windows High Contrast)

**No accessibility verification has been performed by this document. QA & Testing Engineer owns test execution.**

## Responsive Behavior Summary

### Desktop (≥64rem)
- Max-width 88rem content container, 2rem gutters
- Horizontal navigation, full header
- Hero: Two-column (copy 55%, visual 45%)
- Projects: 3-4 columns
- Experience: Two-column grid
- All sections visible, full visual complexity

### Tablet (48-64rem)
- 2rem gutters
- Horizontal navigation (may wrap)
- Hero: Two-column or stacked
- Projects: 2 columns
- Experience: Two-column or stacked
- Simplified floating visuals

### Mobile (<48rem)
- 1rem gutters
- Hamburger menu, vertical navigation
- Hero: Single column, copy first
- Projects: 1 column
- Experience: Single column
- Minimal decorative elements
- Touch-optimized interactions
- Larger text, more spacing

### Viewport Considerations
- No horizontal overflow at 320px width
- Readable at 200% zoom (640px equivalent)
- Orientation changes handled gracefully
- Images scale responsively (srcset, object-fit)
- Text wraps, no fixed widths on content

## Asset Integration

### File Locations
All assets in `frontend/src/assets/portfolio/`:

**Generated Images (PNG):**
- `devices/laptop-mockup.png` (showing responsive portfolio views)
- `devices/tablet-mockup.png` (showing responsive portfolio views)
- `devices/phone-mockup.png` (showing responsive portfolio views)
- `decorative/terminal-window.png`
- `decorative/about-syntax-panel.png`
- `decorative/logo-badge.png`
- `decorative/network-texture.png`
- `icons/feature-icons.png`
- `projects/project-placeholder-1.png`
- `projects/project-placeholder-2.png`
- `projects/project-placeholder-3.png`

**Editable SVG Sources:**
- `svg/logo-badge.svg`
- `svg/feature-icons.svg` (symbol definitions)
- `svg/network-texture.svg`

### Angular Configuration
Frontend Engineer will configure in `angular.json`:

```json
{
  "projects": {
    "portfolio": {
      "architect": {
        "build": {
          "options": {
            "assets": [
              "src/favicon.ico",
              "src/assets",
              {
                "glob": "**/*",
                "input": "src/assets/portfolio",
                "output": "/assets/portfolio"
              }
            ]
          }
        }
      }
    }
  }
}
```

### Usage in Templates

**Device Mockups:**
```html
<img src="assets/portfolio/devices/laptop-mockup.png" 
     alt="Portfolio interface responsive design on laptop" 
     loading="lazy"
     width="800" height="600">
```

**Feature Icons (SVG symbols):**
```html
<!-- Include symbol definitions once in index.html or app component -->
<svg style="display: none;">
  <use href="assets/portfolio/svg/feature-icons.svg#icon-lightning"></use>
</svg>

<!-- Use in template -->
<svg class="feature-icon" width="24" height="24" aria-hidden="true">
  <use href="#icon-lightning"></use>
</svg>
<span>Fast & Scalable</span>
```

**Background Texture (CSS):**
```scss
.hero {
  background-image: url('/assets/portfolio/decorative/network-texture.png');
  background-repeat: repeat;
  background-size: 400px 400px;
  opacity: 0.3; // Very subtle
}
```

**Decorative Elements:**
```html
<img src="assets/portfolio/decorative/terminal-window.png" 
     class="floating-terminal" 
     aria-hidden="true"
     loading="lazy">
```

### Optimization Tasks (Frontend)
1. Convert PNG to WebP with PNG fallback
2. Generate responsive image sizes (srcset)
3. Optimize file sizes (target <100KB per device mockup)
4. Implement lazy loading
5. Add appropriate caching headers (DevOps)
6. Test loading performance (Lighthouse)

## Placeholder Content Specifications

### When Real Data Unavailable

**Profile:**
- Display name: "Portfolio Owner" or "Developer"
- Headline: "Clear interfaces, careful engineering, and attention to the details people use."
- Bio: "Bio coming soon"
- Email: Show "Email contact is not available."

**Skills:**
- Empty state: "No skills available yet."
- Do not show placeholder skill items

**Experience:**
- Empty state: "No experience available yet."
- Do not show placeholder experience items

**Projects:**
- Empty state: "No projects available yet."
- If showing demo projects, always include "Fictional demo" badge
- Placeholder images: Use abstract geometric visuals from `projects/` directory
- Placeholder text: "Project description coming soon"

**Stats:**
- Use "—" for unavailable numbers
- Or omit stat tiles entirely if no data

**Social Links:**
- Only show links with valid HTTPS URLs
- Validate with `safeHttpsUrl` helper (already in api.ts)

### isDemo Flag
- When `project.isDemo === true`, always show "Fictional demo" badge
- Badge visible on both card and detail page
- Badge style: Emerald background, rounded, bold small text
- Never claim fictional projects are real work

### Loading States
- "Loading portfolio…" (role="status")
- "Loading projects…" (role="status")
- "Loading project…" (role="status")
- Show immediately, replace with content or error

### Error States
- Clear error message: "[Resource] unavailable. [Reason if safe]"
- Retry button: "Retry [resource]" (secondary style)
- Preserve entered data if form involved
- Do not expose sensitive error details
- Example: "Projects unavailable. Please try again."

## Implementation Handoff

### Frontend Engineer Responsibilities
1. **Review this specification** and existing Angular app structure
2. **Integrate visual assets** into Angular asset pipeline
3. **Update component templates** (app.ts) with new markup
4. **Update styles** (styles.scss, _tokens.scss) with new design
5. **Implement responsive layouts** per breakpoint specs
6. **Add animation CSS/JS** per motion specifications
7. **Implement sticky navigation** with scroll detection
8. **Add IntersectionObserver** for scroll reveals and section highlighting
9. **Configure ViewportScroller.setOffset** for sticky header
10. **Optimize images** (WebP, srcset, lazy loading)
11. **Test responsive behavior** across viewports
12. **Verify keyboard navigation** and focus indicators
13. **Test with screen reader** (basic verification)
14. **Coordinate with QA** for comprehensive testing

### QA & Testing Engineer Responsibilities
1. **Visual regression testing** against this specification
2. **Responsive testing** (mobile, tablet, desktop, zoom)
3. **Accessibility testing** (keyboard, screen reader, contrast, reduced motion)
4. **Cross-browser testing** (Chrome, Firefox, Safari, Edge)
5. **Performance testing** (Lighthouse, Core Web Vitals)
6. **Animation testing** (smooth, performant, respects preferences)
7. **Error state testing** (API failures, retries, empty states)
8. **Loading state testing** (network throttling)

### Lead Architect Coordination
- Confirm max-width 88rem throughout
- Approve motion specifications and animation approach
- Review any new dependencies (if GSAP or other libraries proposed)
- Confirm asset optimization strategy

### DevOps Coordination
- Configure asset caching headers
- Optimize image delivery (CDN if available)
- Ensure build process includes asset optimization

## Acceptance Criteria

### MUST HAVE (blocking)
1. ✓ All sections present and navigable: Hero, About, Skills, Experience (if data), Projects, Contact
2. ✓ Hero headline exactly: "FROM BLUEPRINT / TO BROWSER / WITH PURPOSE" (TO BROWSER emerald)
3. ✓ Subline exactly: "Clear interfaces, careful engineering, and attention to the details people use."
4. ✓ Four feature items with icons and labels visible
5. ✓ "Fictional demo" badge visible on all demo project cards and detail pages
6. ✓ Sticky navigation with compact behavior after scroll
7. ✓ Responsive layouts work at mobile (320px), tablet (768px), desktop (1024px+)
8. ✓ Max-width 88rem applied to content containers
9. ✓ Device mockups show responsive versions of the portfolio interface
10. ✓ No horizontal overflow at 320px width or 200% zoom
11. ✓ Keyboard navigation works, all interactive elements reachable
12. ✓ Visible focus indicators on all interactive elements
13. ✓ Skip link present and functional
14. ✓ Loading, error, and empty states display correctly
15. ✓ Retry buttons work for failed API calls
16. ✓ Section IDs work for fragment navigation (#about, #skills, #projects, #contact)
17. ✓ Reduced motion preference removes animations, preserves functionality
18. ✓ All decorative elements have aria-hidden or empty alt
19. ✓ All interactive elements have accessible names
20. ✓ Color contrast meets WCAG AA for text and UI components (verify in context)

### SHOULD HAVE (important)
1. ✓ Device mockups (laptop, tablet, phone) integrated in hero showing portfolio
2. ✓ Floating terminal and syntax panel in hero (desktop)
3. ✓ Stat tiles with glowing effect
4. ✓ Editor-style project cards with chrome dots
5. ✓ Smooth scroll behavior (respects reduced-motion)
6. ✓ Hover/focus transitions on cards and buttons
7. ✓ Staggered hero entrance animation (no-preference)
8. ✓ Scroll reveals for project cards (no-preference, optional)
9. ✓ Navigation highlights current section
10. ✓ Mobile menu closes on selection/Escape
11. ✓ Images optimized and lazy-loaded
12. ✓ WebP with PNG fallback

### COULD HAVE (nice to have)
1. ✓ Ambient floating animation on decorative elements
2. ✓ Stat tile glow pulse
3. ✓ Online indicator pulse
4. ✓ Background network texture (very subtle)
5. ✓ Route transition animations
6. ✓ Advanced scroll-triggered effects (parallax, etc.)
7. ✓ Terminal typing animation

### FUTURE (defer)
1. Contact form (requires validation, submission service, privacy policy)
2. Project filtering/search
3. Dark/light theme toggle
4. Advanced 3D effects (Three.js)
5. GSAP timeline animations (unless specifically needed)

## Known Limitations & Assumptions

### Assumptions
- Angular standalone component architecture (verified in app.ts)
- SCSS support configured (verified in angular.json)
- API contracts stable: GET /api/v1/portfolio, /api/v1/projects, /api/v1/projects/{slug}
- No backend, database, or API contract changes required
- Frontend Engineer has write access to repository
- Build and deployment pipeline already configured

### Limitations
- No user research or usability testing performed
- No accessibility audit performed (QA will test)
- No performance testing performed (QA will test)
- Contrast calculations provisional (verify in actual rendering)
- Animation performance not tested on real devices
- Generated images are illustrative (may need refinement)
- No actual project data or client work included
- Placeholder content used throughout

### Not Included
- Backend implementation
- Database schema changes
- API endpoint modifications
- Authentication/authorization
- Form submission handling
- Analytics integration
- SEO optimization (beyond semantic HTML)
- Internationalization
- Content management system
- Admin interface

## Questions for Product/Stakeholders

1. **Content:** Actual bio, skills, experience, project data?
2. **Contact:** Preferred contact method (email, form, other)?
3. **Stats:** Real numbers for stat tiles or remove them?
4. **Projects:** Real project images and descriptions?
5. **Social:** Which social links to include?
6. **Branding:** Specific logo design or use generated badge?
7. **Domain:** Final domain name for deployment?
8. **Analytics:** Google Analytics or other tracking?
9. **Privacy:** Privacy policy required for contact form?
10. **Timeline:** Target launch date?

## Version History

- **v1.0** - Initial visual handoff specification
- **v1.1** - Updated hero headline, subline, and max-width to 88rem, clarified device mockup content
- Branch: team-test-02
- Commit: [Will be added after commit]
- Author: UI/UX & Animation Specialist
- Date: 2024-12-24

## Related Documents

- `docs/design-system.md` - Design system reference (max-width 88rem confirmed)
- `frontend/src/styles/_tokens.scss` - Design tokens (updated consistently)
- `frontend/src/app/app.ts` - Angular application (existing structure)
- `frontend/src/assets/portfolio/README.md` - Asset inventory and usage
- `docs/test-plan.md` - QA testing plan (to be updated by QA)

---

**This specification is complete and ready for implementation. Frontend Engineer may proceed with integration. All visual assets are original generated artwork. No stock, third-party, or remote assets used.**