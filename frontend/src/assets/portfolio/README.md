# Portfolio Visual Assets

This directory contains all visual assets for the CyberCode Portfolio interface.

## Directory Structure

```
portfolio/
├── devices/          # Device mockups (laptop, tablet, phone) showing portfolio screens
├── decorative/       # Floating windows, code panels, backgrounds
├── icons/            # Feature icons and logo badge
├── projects/         # Generic project placeholder visuals
└── svg/              # Editable SVG source files
```

## Asset Inventory

### Devices (portfolio/devices/)
Responsive device mockups displaying the portfolio interface with the slogan "Build. Innovate. Inspire."

- `laptop-mockup.png` - Main hero laptop showing portfolio homepage with mint edge lighting
- `tablet-mockup.png` - Tablet displaying responsive portfolio layout
- `phone-mockup.png` - Mobile device showing mobile-optimized portfolio view

**Usage:**
```html
<img src="assets/portfolio/devices/laptop-mockup.png" 
     alt="Portfolio displayed on laptop showing Build. Innovate. Inspire." 
     loading="lazy">
```

### Decorative (portfolio/decorative/)
- `terminal-window.png` - Semi-transparent floating terminal window
- `about-syntax-panel.png` - About() code syntax panel decoration
- `logo-badge.png` - Square neon outline logo with </>
- `network-texture.png` - Tileable code/network background pattern

**Usage:**
```html
<!-- Decorative elements should be hidden from screen readers -->
<img src="assets/portfolio/decorative/terminal-window.png" 
     aria-hidden="true" 
     alt="">
```

### Icons (portfolio/icons/)
- `feature-icons.png` - Four feature icons sprite (lightning, shield, stack, people)
- Individual icon files available in SVG format

**Usage:**
```html
<!-- Icons must have descriptive text labels -->
<div class="feature">
  <img src="assets/portfolio/icons/lightning-icon.svg" 
       aria-hidden="true" 
       alt="">
  <span>Fast Performance</span>
</div>
```

### Projects (portfolio/projects/)
- `project-placeholder-1.png` - Geometric abstract pattern
- `project-placeholder-2.png` - Grid pattern design
- `project-placeholder-3.png` - Flowing lines composition

**Usage:**
```html
<img src="assets/portfolio/projects/project-placeholder-1.png" 
     alt="Demo project - Fictional showcase">
<span class="badge">Fictional demo</span>
```

### SVG Source Files (portfolio/svg/)
Editable vector graphics for all icons and logos:

- `logo-badge.svg` - Main portfolio logo with </>
- `lightning-icon.svg` - Performance/speed feature icon
- `shield-icon.svg` - Security feature icon
- `stack-icon.svg` - Technology stack feature icon
- `people-icon.svg` - Collaboration feature icon
- `terminal-window.svg` - Decorative terminal illustration
- `about-syntax-panel.svg` - Code syntax decoration

## Angular Integration

### 1. Configure Assets in angular.json
```json
{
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
```

### 2. Component Usage
```typescript
export class HeroComponent {
  laptopImage = 'assets/portfolio/devices/laptop-mockup.png';
  logoSvg = 'assets/portfolio/svg/logo-badge.svg';
}
```

### 3. Template Examples
```html
<!-- Meaningful image with alt text -->
<img [src]="laptopImage" 
     alt="Portfolio homepage on laptop - Build. Innovate. Inspire.">

<!-- Decorative SVG -->
<img src="assets/portfolio/svg/terminal-window.svg" 
     aria-hidden="true" 
     alt="">

<!-- Inline SVG for icons -->
<svg aria-hidden="true">
  <use xlink:href="assets/portfolio/svg/lightning-icon.svg#icon"></use>
</svg>
```

## Accessibility Guidelines

### Decorative Images
Images used purely for visual enhancement must be hidden from assistive technologies:
```html
<img src="decorative-image.png" aria-hidden="true" alt="">
```

**Decorative assets include:**
- Terminal window
- About syntax panel
- Network texture
- Background patterns
- Floating code snippets

### Meaningful Images
Images conveying information must have descriptive alt text:
```html
<img src="laptop-mockup.png" 
     alt="Portfolio interface on laptop showing Build. Innovate. Inspire. slogan">
```

**Meaningful assets include:**
- Device mockups (show portfolio content)
- Project screenshots (when real)
- Logo in header/navigation

### Icon Patterns
Icons should always be paired with visible text labels and hidden from screen readers:
```html
<div class="feature">
  <img src="shield-icon.svg" aria-hidden="true" alt="">
  <h3>Secure Development</h3> <!-- This provides context -->
</div>
```

## Performance Optimization

### Image Formats
- **PNG**: Device mockups, decorative panels (optimize to <100KB each)
- **SVG**: Icons, logos, simple graphics (minify and inline when possible)
- **WebP**: Consider with PNG fallback for 30-50% size reduction

### Implementation
```html
<!-- Responsive images with srcset -->
<img srcset="laptop-mockup-800w.png 800w,
             laptop-mockup-1200w.png 1200w,
             laptop-mockup-1600w.png 1600w"
     sizes="(max-width: 768px) 90vw, 70vw"
     src="laptop-mockup-1200w.png"
     alt="Portfolio on laptop">

<!-- Lazy loading -->
<img src="project-placeholder.png" loading="lazy" alt="Demo project">

<!-- CSS backgrounds for textures -->
.hero-section {
  background-image: url('/assets/portfolio/decorative/network-texture.png');
  opacity: 0.05;
}
```

## Color Palette Reference

- Background: #080D0B
- Surface: #101916
- Accent: #40E69A (emerald/mint)
- Text: #F0F7F3
- Muted: #B8C9C0
- Border: #547166

## Detailed Documentation

For comprehensive integration instructions, file specifications, and detailed usage examples, see:

**[docs/asset-manifest.md](../docs/asset-manifest.md)**

The asset manifest includes:
- Complete file specifications and dimensions
- Detailed integration code examples
- Accessibility implementation patterns
- Performance optimization strategies
- Testing and validation guidelines
- Responsive design considerations

## Quick Reference Checklist

- [ ] All PNGs optimized (<100KB for mockups)
- [ ] SVGs minified and cleaned
- [ ] Alt text appropriate for context (descriptive or empty)
- [ ] `aria-hidden="true"` on decorative elements
- [ ] Lazy loading enabled on below-fold images
- [ ] Responsive srcset configured for device mockups
- [ ] Icons paired with visible text labels
- [ ] Background textures don't interfere with contrast ratios (WCAG AA: 4.5:1 minimum)