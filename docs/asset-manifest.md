# Asset Manifest and Integration Guide

**IMPORTANT UPDATE: All device mockups, terminal window, and project artwork are now provided as editable SVG sources committed to the repository. Previous references to PNG files are superseded. No PNG bytes are available. Frontend Engineer should integrate SVG files directly.**

## Generated Visual Assets

All visual assets have been generated using AI image generation and converted to editable SVG format. The SVG files are committed to the repository and ready for direct integration. No PNG downloads or external assets required.

## Asset Inventory

### Device Mockups

#### devices-combined.svg
- **Description:** Combined composition showing laptop (perspective view with emerald edge lighting), tablet (angled), and phone (portrait orientation), each displaying portfolio interface with recognizable emerald three-line title, navigation elements, geometric shapes, and card previews. No hardcoded personal data.
- **Format:** SVG (scalable vector graphics)
- **Usage:** Hero section, can be used as single asset or extract individual devices if needed
- **Location:** `frontend/src/assets/portfolio/svg/devices-combined.svg`
- **Alt text:** "Portfolio interface displayed on laptop, tablet, and mobile devices"
- **Editable:** Yes, modify colors, layouts, screen content in SVG editor

### Decorative Elements

#### terminal-window.svg
- **Description:** Translucent terminal frame with dark background, HTML code showing "I TURN IDEAS INTO INTERFACES" in emerald color, monospace font with syntax highlighting
- **Format:** SVG (scalable vector graphics)
- **Usage:** Hero section, floating accent element
- **Location:** `frontend/src/assets/portfolio/svg/terminal-window.svg`
- **Alt text:** Empty (decorative, use aria-hidden="true")
- **Editable:** Yes, modify text, colors, transparency, code content

#### about-syntax-panel.png
- **Description:** Dark code syntax panel with About() function, monospace font, emerald and white text, slightly tilted perspective
- **Format:** PNG with transparency (legacy reference - consider converting to SVG)
- **Usage:** Hero section, optional floating accent
- **Location:** `frontend/src/assets/portfolio/decorative/about-syntax-panel.png`
- **Alt text:** Empty (decorative, use aria-hidden="true")

#### logo-badge.svg
- **Description:** Square neon outline logo badge with </> code brackets, emerald glowing outline
- **Dimensions:** Scalable (recommend 100×100px default)
- **Format:** SVG
- **Usage:** Header branding
- **Location:** `frontend/src/assets/portfolio/svg/logo-badge.svg`
- **Alt text:** "Portfolio logo" (when used in header)
- **Editable:** Yes, modify colors, size, glow effects

#### network-texture.svg
- **Description:** Seamless tileable background texture with fine vertical code characters, thin network lines, small mint dots, very dark near-black base
- **Format:** SVG (tileable pattern)
- **Usage:** Page background (very subtle, low opacity)
- **Location:** `frontend/src/assets/portfolio/svg/network-texture.svg`
- **Alt text:** N/A (CSS background)
- **Editable:** Yes, modify pattern density, colors, opacity

### Icons

#### feature-icons.svg
- **Description:** Four feature icons in minimal line art style with emerald color: lightning bolt, shield with checkmark, layered squares, two people
- **Format:** SVG with symbol definitions
- **Usage:** Hero section feature items
- **Location:** `frontend/src/assets/portfolio/svg/feature-icons.svg`
- **Alt text:** Empty (decorative, text labels provide meaning)
- **Symbols:**
  - `#icon-lightning` - Fast & Scalable
  - `#icon-shield` - Clean & Secure
  - `#icon-stack` - Modern Stack
  - `#icon-people` - Client Focused
- **Editable:** Yes, modify icon designs, colors, stroke widths

#### nav-utility-icons.svg
- **Description:** Symbol definitions for navigation icons (home, user, code, briefcase, mail) and utility icons (menu, close, external, arrows, social, check, alert, info, download, chevrons)
- **Format:** SVG with symbol definitions
- **Usage:** Inline SVG with `<use>` elements throughout application
- **Location:** `frontend/src/assets/portfolio/svg/nav-utility-icons.svg`
- **Alt text:** Empty (decorative, context provides meaning)
- **Symbols:**
  - Navigation: `#icon-home`, `#icon-user`, `#icon-code`, `#icon-briefcase`, `#icon-mail`
  - Utility: `#icon-menu`, `#icon-close`, `#icon-external`
  - Arrows: `#icon-arrow-right`, `#icon-arrow-left`
  - Social: `#icon-github`, `#icon-linkedin`, `#icon-twitter`
  - Status: `#icon-check`, `#icon-alert`, `#icon-info`
  - Actions: `#icon-download`, `#icon-chevron-down`, `#icon-chevron-up`
- **Editable:** Yes, modify icon designs, add new symbols

### Project Placeholders

#### project-abstract-1.svg
- **Description:** Geometric hexagon composition with emerald accents, nodes, and connecting lines
- **Format:** SVG (scalable vector graphics)
- **Usage:** Project card placeholder when no image available
- **Location:** `frontend/src/assets/portfolio/svg/project-abstract-1.svg`
- **Alt text:** "Abstract project artwork"
- **Editable:** Yes, modify shapes, colors, composition

#### project-abstract-2.svg
- **Description:** Flowing data streams with animated nodes, radar effect, and binary overlay
- **Format:** SVG (scalable vector graphics)
- **Usage:** Project card placeholder when no image available
- **Location:** `frontend/src/assets/portfolio/svg/project-abstract-2.svg`
- **Alt text:** "Abstract project artwork"
- **Editable:** Yes, modify animations, colors, effects

## SVG Source Files (All Editable)

**All previous PNG references are superseded. Use committed SVG sources only. No external, CDN, or stock assets.**

All visual assets are now provided as editable SVG files committed to the repository at:
- `frontend/src/assets/portfolio/svg/`

SVG files can be:
- Edited in vector graphics software (Adobe Illustrator, Figma, Inkscape)
- Modified with text editor (XML-based format)
- Styled with CSS (colors, sizes, animations)
- Animated with CSS or JavaScript
- Optimized with SVGO if needed

## Integration Steps

### Step 1: SVG Integration

**All visual assets are committed as SVG files. No image downloads required. Reference SVG files directly in templates.**

**Verify SVG files are present:**
```bash
ls -la frontend/src/assets/portfolio/svg/
```

**Expected files:**
- devices-combined.svg
- terminal-window.svg
- logo-badge.svg
- network-texture.svg
- feature-icons.svg
- nav-utility-icons.svg
- project-abstract-1.svg
- project-abstract-2.svg

### Step 2: Configure Angular Assets

**Update `angular.json` to include SVG assets:**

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
                "glob": "**/*.svg",
                "input": "src/assets/portfolio/svg",
                "output": "/assets/portfolio/svg"
              }
            ]
          }
        }
      }
    }
  }
}
```

### Step 3: SVG Usage Patterns

**Three methods for using SVG in Angular:**

#### Method 1: Inline SVG (Best for icons and small graphics)

```html
<!-- Feature icon with inline use -->
<svg class="feature-icon" width="24" height="24" aria-hidden="true">
  <use href="assets/portfolio/svg/feature-icons.svg#icon-lightning"></use>
</svg>

<!-- Navigation icon -->
<svg class="nav-icon" width="20" height="20" aria-hidden="true">
  <use href="assets/portfolio/svg/nav-utility-icons.svg#icon-home"></use>
</svg>
```

**Advantages:** Easy styling with CSS, good performance, semantic

#### Method 2: Object Tag (Best for complex illustrations)

```html
<!-- Device mockups -->
<object 
  type="image/svg+xml" 
  data="assets/portfolio/svg/devices-combined.svg"
  aria-label="Portfolio interface displayed on laptop, tablet, and mobile devices"
  class="devices-mockup">
  <!-- Fallback text -->
  <p>Portfolio interface on multiple devices</p>
</object>

<!-- Terminal window -->
<object 
  type="image/svg+xml" 
  data="assets/portfolio/svg/terminal-window.svg"
  aria-hidden="true"
  class="terminal-floating">
</object>
```

**Advantages:** Isolates SVG scripts/styles, maintains interactivity

#### Method 3: Img Tag (Simplest, but limited styling)

```html
<!-- Project placeholder -->
<img 
  src="assets/portfolio/svg/project-abstract-1.svg" 
  alt="Abstract project artwork"
  class="project-image"
  loading="lazy">

<!-- Logo badge -->
<img 
  src="assets/portfolio/svg/logo-badge.svg" 
  alt="Portfolio logo"
  class="logo"
  width="100"
  height="100">
```

**Advantages:** Simple, works like any image, lazy loading support

### Step 4: Implement Symbol Definitions

**Load icon symbols once (in app.component.ts or index.html):**

```typescript
// app.component.ts
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  template: `
    <div [innerHTML]="iconSymbols" style="display: none;"></div>
    <router-outlet></router-outlet>
  `
})
export class AppComponent implements OnInit {
  iconSymbols: SafeHtml = '';

  constructor(
    private http: HttpClient,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    // Load feature icons
    this.http.get('assets/portfolio/svg/feature-icons.svg', { 
      responseType: 'text' 
    }).subscribe(svg => {
      this.iconSymbols = this.sanitizer.bypassSecurityTrustHtml(svg);
    });

    // Load nav/utility icons
    this.http.get('assets/portfolio/svg/nav-utility-icons.svg', { 
      responseType: 'text' 
    }).subscribe(svg => {
      const existing = this.iconSymbols as string;
      this.iconSymbols = this.sanitizer.bypassSecurityTrustHtml(
        existing + svg
      );
    });
  }
}
```

**Or use simple HTML approach in index.html:**

```html
<!-- In index.html, inside <body> before app-root -->
<svg style="display: none;" aria-hidden="true">
  <!-- Icons will be injected here by build process or manually -->
  <defs>
    <!-- Feature icons symbols -->
    <!-- Nav/utility icons symbols -->
  </defs>
</svg>
```

### Step 5: Style SVG with CSS

**CSS examples for SVG styling:**

```scss
// Hero device mockup
.devices-mockup {
  width: 100%;
  max-width: 800px;
  height: auto;
  
  @media (max-width: 768px) {
    max-width: 100%;
  }
}

// Terminal window floating
.terminal-floating {
  position: absolute;
  width: 400px;
  height: 300px;
  top: 20%;
  right: 10%;
  opacity: 0.9;
  animation: float 6s ease-in-out infinite;
  
  @media (max-width: 1024px) {
    display: none; // Hide on smaller screens
  }
}

@keyframes float {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-20px) rotate(2deg); }
}

// Feature icons
.feature-icon {
  width: 48px;
  height: 48px;
  color: var(--emerald-primary);
  transition: transform 0.3s ease;
  
  &:hover {
    transform: scale(1.1);
  }
  
  use {
    fill: currentColor;
  }
}

// Navigation icons
.nav-icon {
  width: 20px;
  height: 20px;
  color: var(--text-secondary);
  transition: color 0.3s ease;
  
  &:hover {
    color: var(--emerald-primary);
  }
}

// Project placeholder
.project-image {
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  border-radius: 8px;
}

// Logo badge
.logo {
  width: 48px;
  height: 48px;
  filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.5));
}

// Background texture
.hero {
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: url('/assets/portfolio/svg/network-texture.svg');
    background-repeat: repeat;
    background-size: 400px 400px;
    opacity: 0.1;
    pointer-events: none;
    z-index: -1;
  }
}
```

### Step 6: Accessibility with SVG

**Proper accessibility implementation:**

```html
<!-- Decorative SVG (no meaningful content) -->
<svg aria-hidden="true" focusable="false">
  <use href="#icon-decoration"></use>
</svg>

<!-- Meaningful SVG (use with label) -->
<svg role="img" aria-labelledby="device-title">
  <title id="device-title">Portfolio interface on devices</title>
  <use href="assets/portfolio/svg/devices-combined.svg"></use>
</svg>

<!-- Icon with adjacent text label -->
<button>
  <svg aria-hidden="true" width="20" height="20">
    <use href="#icon-menu"></use>
  </svg>
  <span>Menu</span>
</button>

<!-- Icon as sole content (needs label) -->
<button aria-label="Close menu">
  <svg aria-hidden="true" width="20" height="20">
    <use href="#icon-close"></use>
  </svg>
</button>

<!-- Object tag with label -->
<object 
  type="image/svg+xml" 
  data="assets/portfolio/svg/devices-combined.svg"
  role="img"
  aria-label="Portfolio interface displayed on laptop, tablet, and mobile devices">
  <p>Portfolio interface on multiple devices</p>
</object>
```

### Step 7: Performance Optimization

**SVG-specific optimization:**

1. **Lazy loading for below-fold SVGs:**
```html
<img 
  src="assets/portfolio/svg/project-abstract-1.svg" 
  alt="Abstract project artwork"
  loading="lazy">
```

2. **Preload critical SVGs:**
```html
<!-- In index.html <head> -->
<link rel="preload" 
      as="image" 
      href="assets/portfolio/svg/devices-combined.svg"
      type="image/svg+xml">
```

3. **Optimize SVG files with SVGO:**
```bash
npm install -g svgo

# Optimize all SVG files
svgo -f frontend/src/assets/portfolio/svg/ -o frontend/src/assets/portfolio/svg-optimized/

# Or optimize in place
svgo -f frontend/src/assets/portfolio/svg/
```

4. **Use CSS containment:**
```scss
.project-card {
  contain: layout style paint;
  
  img {
    content-visibility: auto;
  }
}
```

5. **Consider sprite sheets for many small icons:**
```html
<!-- Single sprite sheet request -->
<svg style="display: none;">
  <defs>
    <!-- All icon symbols -->
  </defs>
</svg>

<!-- Use icons multiple times without additional requests -->
<svg><use href="#icon-home"></use></svg>
<svg><use href="#icon-code"></use></svg>
<svg><use href="#icon-mail"></use></svg>
```

## Accessibility Implementation

### Image Alt Text Rules for SVG

**Decorative SVG (aria-hidden="true"):**
- Terminal window
- Background textures
- Decorative patterns
- Icon symbols with adjacent text labels
- Purely aesthetic elements

**Meaningful SVG (descriptive label):**
- Device mockups: "Portfolio interface displayed on laptop, tablet, and mobile devices"
- Logo badge: "Portfolio logo"
- Project artwork: "Abstract project artwork"
- Standalone icons: Descriptive aria-label

**Icons with text labels (aria-hidden on SVG):**
- Navigation icons (text label provides meaning)
- Feature icons (text label provides meaning)
- Button icons (button text provides meaning)

### Implementation Examples

```html
<!-- Decorative inline SVG -->
<svg aria-hidden="true" focusable="false" width="24" height="24">
  <use href="#icon-decoration"></use>
</svg>

<!-- Meaningful object SVG -->
<object 
  type="image/svg+xml" 
  data="assets/portfolio/svg/devices-combined.svg"
  role="img"
  aria-label="Portfolio interface displayed on laptop, tablet, and mobile devices">
</object>

<!-- Meaningful img SVG -->
<img 
  src="assets/portfolio/svg/logo-badge.svg" 
  alt="Portfolio logo"
  width="100" 
  height="100">

<!-- Icon with adjacent label -->
<a href="#about" class="nav-link">
  <svg aria-hidden="true" width="20" height="20">
    <use href="#icon-user"></use>
  </svg>
  <span>About</span>
</a>

<!-- Icon-only button -->
<button aria-label="Open navigation menu" class="menu-button">
  <svg aria-hidden="true" width="24" height="24">
    <use href="#icon-menu"></use>
  </svg>
</button>
```

## Testing Checklist

### SVG Rendering Testing
- [ ] All SVG files load correctly
- [ ] No broken SVG references
- [ ] SVGs scale properly at different sizes
- [ ] SVGs render correctly in all target browsers
- [ ] SVG colors match design system
- [ ] SVG animations work smoothly
- [ ] Symbol definitions load once
- [ ] Icon sprites reference correctly

### Visual Testing
- [ ] Device mockups render with proper perspective
- [ ] Terminal window shows correct code content
- [ ] Icons display at correct sizes
- [ ] Background textures tile seamlessly
- [ ] Project placeholders fill card areas
- [ ] SVGs don't cause layout shift
- [ ] SVGs maintain aspect ratios

### Accessibility Testing
- [ ] Decorative SVGs have aria-hidden="true"
- [ ] Meaningful SVGs have proper labels
- [ ] Icons with labels have aria-hidden on SVG
- [ ] Screen reader announces correctly
- [ ] Focus indicators work on interactive SVGs
- [ ] Keyboard navigation works
- [ ] High contrast mode preserves visibility

### Performance Testing
- [ ] Lighthouse score >90
- [ ] LCP <2.5s (SVGs should be fast)
- [ ] No CLS from SVG rendering
- [ ] Symbol definitions don't repeat
- [ ] SVG file sizes are reasonable (<100KB each)
- [ ] Lazy loading works for below-fold SVGs
- [ ] No unnecessary SVG re-renders

### Cross-Browser Testing
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari (macOS/iOS)
- [ ] Mobile browsers (Chrome, Safari)
- [ ] SVG features work without polyfills

## Troubleshooting

### SVGs Not Loading
1. Check file paths are correct (case-sensitive)
2. Verify angular.json assets configuration includes SVG glob
3. Run `ng build` and check dist/assets/portfolio/svg/
4. Check browser console for 404 errors
5. Verify SVG files are valid XML (no syntax errors)
6. Check Content-Security-Policy allows inline SVG if using

### SVG Styling Issues
1. Use CSS custom properties for colors
2. Check SVG has no hardcoded fill/stroke that override CSS
3. Ensure currentColor is used for inheritable colors
4. Use `!important` sparingly, prefer specificity
5. Check SVG viewBox is set correctly for scaling

### Symbol Reference Not Working
1. Verify symbol definitions are loaded before use
2. Check symbol IDs match exactly (case-sensitive)
3. Ensure SVG namespace is correct
4. Try absolute path instead of relative
5. Check browser DevTools for SVG structure

### Performance Issues
1. Run SVGO to optimize SVG files
2. Remove unnecessary metadata and comments
3. Simplify complex paths if possible
4. Use CSS animations instead of SVG SMIL
5. Implement lazy loading for below-fold SVGs
6. Consider sprite sheets for many small icons

### Browser Compatibility
1. Test external SVG references in older browsers
2. Provide PNG fallbacks for critical images if needed
3. Avoid advanced SVG features (filters, masks) if broad support required
4. Test SVG animations in Safari
5. Verify symbol references work in all targets

## Asset Update Process

### When Adding New SVG Assets
1. Save to `frontend/src/assets/portfolio/svg/`
2. Optimize with SVGO if needed
3. Test rendering in browser
4. Add symbol to sprite sheet if icon
5. Update this manifest with entry
6. Add usage examples to relevant components
7. Test accessibility
8. Commit to repository

### When Modifying SVG Assets
1. Edit SVG in vector graphics software or text editor
2. Maintain viewBox and dimensions
3. Keep color system consistent (use CSS variables)
4. Re-optimize if file size increases significantly
5. Test in all target browsers
6. Clear browser cache for testing
7. Update manifest if usage changes
8. Commit changes with descriptive message

### When Converting SVG to Sprite
1. Extract symbol definitions from individual SVG
2. Add to appropriate sprite file (feature-icons.svg, nav-utility-icons.svg)
3. Update component templates to use symbol references
4. Remove individual SVG file if no longer needed
5. Test symbol references work
6. Update manifest

## DevOps Coordination

### Build Pipeline
- SVG files are served as static assets (no processing needed)
- Optionally integrate SVGO optimization in build process
- Validate SVG syntax before deployment
- Monitor SVG file sizes in bundle analysis
- Configure proper MIME types for SVG (image/svg+xml)

### CDN Configuration
- Configure caching headers for SVG files
- Set long cache duration (1 year) with versioning
- Enable compression (gzip/brotli) for SVG
- Ensure proper Content-Type headers
- Consider SVG minification at CDN level

### Security Considerations
- Sanitize SVG if accepting user uploads (not applicable here)
- Review SVG content for embedded scripts if from untrusted sources
- Configure Content-Security-Policy for inline SVG if needed
- Ensure SVG files don't contain sensitive metadata

---

**All visual assets are original generated artwork provided as editable SVG sources. All previous PNG references are superseded. Use committed SVG sources only. No external, CDN, or stock assets. Frontend Engineer should integrate SVG files directly from the repository.**