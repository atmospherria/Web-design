# SVG Asset Integration Guide

## Overview

All visual assets for the CyberCode Portfolio are provided as editable SVG sources committed to the repository. No PNG files exist or are required. This guide provides exact integration instructions for Frontend Engineer.

**Branch:** team-test-02  
**Latest Commit:** 2eee45df8bc77611249f65ee20873722b4bf2ad9  
**Asset Location:** `frontend/src/assets/portfolio/svg/`

---

## Committed SVG Assets

### Device Mockups

**File:** `frontend/src/assets/portfolio/svg/devices-combined.svg`  
**Size:** 8,545 bytes  
**Description:** Combined composition showing laptop (perspective with emerald edge lighting), tablet (angled), and phone (portrait). Each device displays portfolio interface with recognizable emerald three-line title ("I TURN / IDEAS INTO / INTERFACES"), navigation bar, geometric shapes, and card previews. No hardcoded personal data.

**Usage in Hero Section:**

```html
<!-- Option 1: Single combined image -->
<img 
  src="assets/portfolio/svg/devices-combined.svg" 
  alt="Portfolio interface displayed on laptop, tablet, and mobile devices"
  class="hero-devices"
  loading="eager"
  width="1200"
  height="800">
```

```scss
.hero-devices {
  max-width: 100%;
  height: auto;
  
  @media (max-width: 768px) {
    max-width: 90%;
  }
}
```

**Option 2: Inline SVG for animation control** (if individual device animations needed):

```html
<div class="hero-devices-container">
  <!-- Inline the SVG content and target individual device groups -->
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" class="hero-devices-svg">
    <!-- Full SVG content from devices-combined.svg -->
  </svg>
</div>
```

```scss
.hero-devices-svg {
  #laptop { /* Target laptop group for animation */ }
  #tablet { /* Target tablet group */ }
  #phone { /* Target phone group */ }
}
```

---

### Terminal Window

**File:** `frontend/src/assets/portfolio/svg/terminal-window.svg`  
**Size:** 5,308 bytes  
**Description:** Translucent terminal frame with dark background, HTML code preview showing "I TURN IDEAS INTO INTERFACES" in emerald with syntax highlighting. Includes animated cursor blink.

**Usage as Floating Element:**

```html
<!-- Decorative floating terminal -->
<img 
  src="assets/portfolio/svg/terminal-window.svg" 
  aria-hidden="true"
  class="hero-terminal-float"
  loading="eager"
  width="480"
  height="320">
```

```scss
.hero-terminal-float {
  position: absolute;
  top: 20%;
  right: 10%;
  max-width: 400px;
  opacity: 0.9;
  
  @media (prefers-reduced-motion: no-preference) {
    animation: float 3s ease-in-out infinite;
  }
  
  @media (max-width: 1024px) {
    display: none; // Hide on tablet/mobile
  }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}
```

---

### Project Abstract Artwork

**File 1:** `frontend/src/assets/portfolio/svg/project-abstract-1.svg`  
**Size:** 4,652 bytes  
**Description:** Geometric hexagon composition with emerald accents, connecting nodes, grid overlay.

**File 2:** `frontend/src/assets/portfolio/svg/project-abstract-2.svg`  
**Size:** 5,324 bytes  
**Description:** Flowing data streams with animated nodes, radar effect, binary overlay.

**Usage as Project Placeholders:**

```typescript
// In project component
export class ProjectCardComponent {
  getProjectImage(project: Project): string {
    if (project.imageUrl) {
      return project.imageUrl;
    }
    
    // Use abstract artwork as fallback
    const placeholders = [
      'assets/portfolio/svg/project-abstract-1.svg',
      'assets/portfolio/svg/project-abstract-2.svg'
    ];
    
    // Deterministic selection based on project ID
    const index = project.id % placeholders.length;
    return placeholders[index];
  }
}
```

```html
<!-- Project card template -->
<article class="project-card">
  <div class="project-image-container">
    <img 
      [src]="getProjectImage(project)" 
      [alt]="project.imageUrl ? project.title + ' project screenshot' : 'Abstract project artwork'"
      class="project-image"
      loading="lazy"
      width="600"
      height="400">
  </div>
  <!-- Card content -->
</article>
```

---

### Navigation & Utility Icons

**File:** `frontend/src/assets/portfolio/svg/nav-utility-icons.svg`  
**Size:** 7,986 bytes  
**Description:** Symbol definitions for all navigation and utility icons.

**Available Symbols:**

**Navigation:**
- `#icon-home` - Home
- `#icon-user` - About
- `#icon-code` - Skills
- `#icon-briefcase` - Projects
- `#icon-mail` - Contact

**Utility:**
- `#icon-menu` - Hamburger menu
- `#icon-close` - Close/X
- `#icon-external` - External link
- `#icon-arrow-right` - Right arrow
- `#icon-arrow-left` - Left arrow
- `#icon-github` - GitHub
- `#icon-linkedin` - LinkedIn
- `#icon-twitter` - Twitter/X
- `#icon-check` - Success
- `#icon-alert` - Warning
- `#icon-info` - Information
- `#icon-download` - Download
- `#icon-chevron-down` - Chevron down
- `#icon-chevron-up` - Chevron up

**Integration Method 1: Include in index.html** (Recommended)

```html
<!-- In index.html, before closing </body> -->
<svg style="display: none;">
  <use href="assets/portfolio/svg/nav-utility-icons.svg#icon-home"></use>
  <use href="assets/portfolio/svg/nav-utility-icons.svg#icon-user"></use>
  <use href="assets/portfolio/svg/nav-utility-icons.svg#icon-code"></use>
  <use href="assets/portfolio/svg/nav-utility-icons.svg#icon-briefcase"></use>
  <use href="assets/portfolio/svg/nav-utility-icons.svg#icon-mail"></use>
  <use href="assets/portfolio/svg/nav-utility-icons.svg#icon-menu"></use>
  <use href="assets/portfolio/svg/nav-utility-icons.svg#icon-close"></use>
  <!-- Add others as needed -->
</svg>
```

**Usage in Navigation:**

```html
<!-- Sticky pill navigation -->
<nav class="nav-primary" [class.nav-compact]="isScrolled" aria-label="Primary">
  <a href="#home" class="nav-link">
    <svg class="nav-icon" width="20" height="20" aria-hidden="true">
      <use href="#icon-home"></use>
    </svg>
    <span>Home</span>
  </a>
  
  <a href="#about" class="nav-link">
    <svg class="nav-icon" width="20" height="20" aria-hidden="true">
      <use href="#icon-user"></use>
    </svg>
    <span>About</span>
  </a>
  
  <a href="#skills" class="nav-link">
    <svg class="nav-icon" width="20" height="20" aria-hidden="true">
      <use href="#icon-code"></use>
    </svg>
    <span>Skills</span>
  </a>
  
  <a href="#projects" class="nav-link">
    <svg class="nav-icon" width="20" height="20" aria-hidden="true">
      <use href="#icon-briefcase"></use>
    </svg>
    <span>Projects</span>
  </a>
  
  <a href="#contact" class="nav-link">
    <svg class="nav-icon" width="20" height="20" aria-hidden="true">
      <use href="#icon-mail"></use>
    </svg>
    <span>Contact</span>
  </a>
</nav>
```

**Sticky Navigation SCSS:**

```scss
.nav-primary {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  gap: $space-2;
  padding: $space-4;
  height: $nav-height-default; // 5rem
  background: rgba(8, 13, 11, 0.9);
  backdrop-filter: blur(12px);
  transition: height $duration-standard $ease-standard,
              padding $duration-standard $ease-standard;
  
  &.nav-compact {
    height: $nav-height-compact; // 3.5rem
    padding: $space-2 $space-4;
  }
}

.nav-link {
  display: flex;
  align-items: center;
  gap: $space-2;
  padding: $space-2 $space-4;
  border-radius: $radius-pill; // 9999px
  color: $color-text;
  text-decoration: none;
  transition: background $duration-fast,
              color $duration-fast;
  
  &:hover,
  &:focus-visible {
    background: rgba(64, 230, 154, 0.1);
    color: $color-accent;
  }
  
  &.active {
    background: rgba(64, 230, 154, 0.15);
    color: $color-accent;
  }
}

.nav-icon {
  flex-shrink: 0;
  color: currentColor;
}
```

**TypeScript for Scroll Detection:**

```typescript
export class HeaderComponent implements OnInit, OnDestroy {
  isScrolled = false;
  private scrollSubscription?: Subscription;
  
  ngOnInit(): void {
    this.scrollSubscription = fromEvent(window, 'scroll')
      .pipe(
        throttleTime(100),
        map(() => window.scrollY > 100)
      )
      .subscribe(scrolled => {
        this.isScrolled = scrolled;
      });
  }
  
  ngOnDestroy(): void {
    this.scrollSubscription?.unsubscribe();
  }
}
```

---

### Feature Icons

**File:** `frontend/src/assets/portfolio/svg/feature-icons.svg`  
**Size:** 1,948 bytes  
**Symbols:** `#icon-lightning`, `#icon-shield`, `#icon-stack`, `#icon-people`

**Usage in Hero Feature Items:**

```html
<div class="hero-features">
  <div class="feature-item">
    <svg class="feature-icon" width="32" height="32" aria-hidden="true">
      <use href="assets/portfolio/svg/feature-icons.svg#icon-lightning"></use>
    </svg>
    <span class="feature-label">Fast & Scalable</span>
  </div>
  
  <div class="feature-item">
    <svg class="feature-icon" width="32" height="32" aria-hidden="true">
      <use href="assets/portfolio/svg/feature-icons.svg#icon-shield"></use>
    </svg>
    <span class="feature-label">Clean & Secure</span>
  </div>
  
  <div class="feature-item">
    <svg class="feature-icon" width="32" height="32" aria-hidden="true">
      <use href="assets/portfolio/svg/feature-icons.svg#icon-stack"></use>
    </svg>
    <span class="feature-label">Modern Stack</span>
  </div>
  
  <div class="feature-item">
    <svg class="feature-icon" width="32" height="32" aria-hidden="true">
      <use href="assets/portfolio/svg/feature-icons.svg#icon-people"></use>
    </svg>
    <span class="feature-label">Client Focused</span>
  </div>
</div>
```

---

### Logo Badge

**File:** `frontend/src/assets/portfolio/svg/logo-badge.svg`  
**Size:** 948 bytes  
**Description:** Square neon outline logo with code brackets and emerald glow.

**Usage in Header:**

```html
<header class="site-header">
  <a href="#home" class="logo-link">
    <img 
      src="assets/portfolio/svg/logo-badge.svg" 
      alt="Portfolio logo"
      class="logo-badge"
      width="40"
      height="40">
  </a>
  <!-- Navigation -->
</header>
```

---

### Network Texture

**File:** `frontend/src/assets/portfolio/svg/network-texture.svg`  
**Size:** 1,640 bytes  
**Description:** Tileable vector network pattern for subtle background.

**Usage as Background:**

```scss
.hero {
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: url('/assets/portfolio/svg/network-texture.svg');
    background-repeat: repeat;
    background-size: 400px 400px;
    opacity: 0.1; // Very subtle
    pointer-events: none;
    z-index: -1;
  }
}
```

---

## Responsive Layout Specifications

### Breakpoints (from _tokens.scss)

```scss
$breakpoint-tablet: 48rem;    // 768px
$breakpoint-desktop: 64rem;   // 1024px
$breakpoint-wide: 80rem;      // 1280px
```

### Container Max-Width

```scss
$content-max: 88rem; // 1408px (updated from 72rem)
```

### Project Grid Columns

```scss
.projects-grid {
  display: grid;
  gap: $space-8;
  
  // Mobile: 1 column
  grid-template-columns: 1fr;
  
  // Tablet: 2 columns
  @media (min-width: $breakpoint-tablet) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  // Desktop: 3 columns
  @media (min-width: $breakpoint-desktop) {
    grid-template-columns: repeat(3, 1fr);
  }
  
  // Wide: 4 columns
  @media (min-width: $breakpoint-wide) {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

---

## Animation Specifications

### Hero Entrance (prefers-reduced-motion: no-preference only)

**Total duration: ≤800ms**

```scss
@media (prefers-reduced-motion: no-preference) {
  .hero-copy {
    animation: fadeUp 400ms ease-out forwards;
    opacity: 0;
  }
  
  .hero-visual {
    animation: fadeUp 600ms ease-out 200ms forwards;
    opacity: 0;
  }
  
  .hero-stats {
    animation: fadeUp 800ms ease-out 400ms forwards;
    opacity: 0;
  }
}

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
```

### Ambient Effects (≤5s duration, bounded)

```scss
@media (prefers-reduced-motion: no-preference) {
  .terminal-float {
    animation: float 3s ease-in-out infinite;
  }
  
  .stat-tile {
    animation: glow 2s ease-in-out infinite;
  }
  
  .online-indicator {
    animation: pulse 2s ease-in-out infinite;
  }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 10px rgba(64, 230, 154, 0.3); }
  50% { box-shadow: 0 0 20px rgba(64, 230, 154, 0.6); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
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
}
```

---

## Accessibility Requirements

### SVG Alt Text Rules

**Decorative SVGs (use aria-hidden="true"):**
- Terminal window
- Network texture background
- Floating decorative elements
- Feature icons (when accompanied by text labels)

**Meaningful SVGs (provide alt text):**
- Device mockups: "Portfolio interface displayed on laptop, tablet, and mobile devices"
- Logo badge: "Portfolio logo"
- Project images: Descriptive alt or "Abstract project artwork"

### Icon Accessibility

```html
<!-- Icon with visible label (icon is decorative) -->
<a href="#about" class="nav-link">
  <svg aria-hidden="true" width="20" height="20">
    <use href="#icon-user"></use>
  </svg>
  <span>About</span>
</a>

<!-- Icon-only button (icon needs label) -->
<button type="button" aria-label="Open menu">
  <svg aria-hidden="true" width="24" height="24">
    <use href="#icon-menu"></use>
  </svg>
</button>
```

---

## Performance Considerations

### SVG Loading Strategy

- **Above-the-fold SVGs:** `loading="eager"` (devices, logo)
- **Below-the-fold SVGs:** `loading="lazy"` (project images)
- **Icon symbols:** Load once in index.html or app component

### SVG Optimization

All committed SVGs are already optimized. No further processing required.

### Caching

Configure Angular asset pipeline to cache SVGs:

```json
// angular.json
{
  "assets": [
    {
      "glob": "**/*.svg",
      "input": "src/assets/portfolio/svg",
      "output": "/assets/portfolio/svg"
    }
  ]
}
```

---

## Testing Checklist

### Visual Testing
- [ ] All SVGs load correctly
- [ ] SVGs scale properly at all viewport sizes
- [ ] No broken image icons
- [ ] Colors match design tokens
- [ ] Animations work (when motion not reduced)

### Accessibility Testing
- [ ] Decorative SVGs have aria-hidden="true"
- [ ] Meaningful SVGs have descriptive alt text
- [ ] Icon-only buttons have aria-label
- [ ] Screen reader announces correctly
- [ ] SVGs don't interfere with keyboard navigation

### Performance Testing
- [ ] SVGs load quickly
- [ ] No layout shift from SVG loading
- [ ] Animations don't cause jank
- [ ] Reduced motion preference respected

### Browser Testing
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari (macOS/iOS)
- [ ] Test SVG symbol references work across browsers

---

## Summary

**All visual assets committed to branch team-test-02:**

1. ✅ `devices-combined.svg` - Laptop, tablet, phone with portfolio previews
2. ✅ `terminal-window.svg` - Floating terminal with HTML code
3. ✅ `project-abstract-1.svg` - Geometric hexagon artwork
4. ✅ `project-abstract-2.svg` - Flowing data streams artwork
5. ✅ `nav-utility-icons.svg` - Navigation and utility icon symbols
6. ✅ `feature-icons.svg` - Four feature icons (lightning, shield, stack, people)
7. ✅ `logo-badge.svg` - Portfolio logo badge
8. ✅ `network-texture.svg` - Tileable background pattern

**Updated specifications:**
- Max-width: 88rem (supersedes 72rem)
- Project columns: 1 mobile / 2 tablet / 3 desktop / 4 wide (≥80rem)
- Sticky nav: 5rem default, 3.5rem compact, pill-shaped items
- Animations: ≤800ms entrance, ≤5s ambient, no flashing, reduced-motion support

**No PNG files exist. No external assets required. All sources are durable, editable SVG files committed to the repository.**

Frontend Engineer may proceed with integration using this guide.
