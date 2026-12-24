# Portfolio Visual Assets

This directory contains all visual assets for the CyberCode Portfolio interface.

## Directory Structure

```
portfolio/
├── svg/              # All visual assets (SVG format)
└── README.md         # This file
```

## Asset Inventory

All visual assets are provided in SVG format for optimal scalability and performance.

### SVG Assets (portfolio/svg/)

#### Device Mockups
- `devices-combined.svg` - Combined device mockups (laptop, tablet, phone) displaying portfolio interface with "FROM BLUEPRINT TO BROWSER WITH PURPOSE" headline

**Usage:**
```html
<img src="assets/portfolio/svg/devices-combined.svg" 
     alt="Portfolio displayed across devices showing FROM BLUEPRINT TO BROWSER WITH PURPOSE" 
     loading="lazy">
```

#### Decorative Elements
- `terminal-window.svg` - Semi-transparent floating terminal window decoration
- `network-texture.svg` - Tileable code/network background pattern

**Usage:**
```html
<!-- Decorative elements should be hidden from screen readers -->
<img src="assets/portfolio/svg/terminal-window.svg" 
     aria-hidden="true" 
     alt="">
```

#### Icons & Logos
- `logo-badge.svg` - Square neon outline logo with </>
- `feature-icons.svg` - Feature icons sprite (lightning, shield, stack, people)
- `nav-utility-icons.svg` - Navigation and utility icons

**Usage:**
```html
<!-- Icons must have descriptive text labels -->
<div class="feature">
  <img src="assets/portfolio/svg/feature-icons.svg" 
       aria-hidden="true" 
       alt="">
  <span>Fast Performance</span>
</div>
```

#### Project Placeholders
- `project-abstract-1.svg` - Geometric abstract pattern
- `project-abstract-2.svg` - Grid pattern design

**Usage:**
```html
<img src="assets/portfolio/svg/project-abstract-1.svg" 
     alt="Demo project - Fictional showcase">
<span class="badge">Fictional demo</span>
```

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
  devicesImage = 'assets/portfolio/svg/devices-combined.svg';
  logoSvg = 'assets/portfolio/svg/logo-badge.svg';
}
```

### 3. Template Examples
```html
<!-- Meaningful image with alt text -->
<img [src]="devicesImage" 
     alt="Portfolio homepage across devices - FROM BLUEPRINT TO BROWSER WITH PURPOSE">

<!-- Decorative SVG -->
<img src="assets/portfolio/svg/terminal-window.svg" 
     aria-hidden="true" 
     alt="">

<!-- Inline SVG for icons -->
<svg aria-hidden="true">
  <use xlink:href="assets/portfolio/svg/feature-icons.svg#lightning"></use>
</svg>
```

## Accessibility Guidelines

### Decorative Images
Images used purely for visual enhancement must be hidden from assistive technologies:
```html
<img src="assets/portfolio/svg/terminal-window.svg" aria-hidden="true" alt="">
```

**Decorative assets include:**
- terminal-window.svg
- network-texture.svg
- Background patterns
- Floating code snippets

### Meaningful Images
Images conveying information must have descriptive alt text:
```html
<img src="assets/portfolio/svg/devices-combined.svg" 
     alt="Portfolio interface across devices showing FROM BLUEPRINT TO BROWSER WITH PURPOSE headline">
```

**Meaningful assets include:**
- devices-combined.svg (shows portfolio content)
- project-abstract-1.svg, project-abstract-2.svg (when representing real projects)
- logo-badge.svg in header/navigation

### Icon Patterns
Icons should always be paired with visible text labels and hidden from screen readers:
```html
<div class="feature">
  <img src="assets/portfolio/svg/feature-icons.svg" aria-hidden="true" alt="">
  <h3>Secure Development</h3> <!-- This provides context -->
</div>
```

## Performance Optimization

### SVG Benefits
- **Scalable**: Perfect quality at any resolution
- **Small file size**: Typically smaller than raster images
- **Styleable**: Can be manipulated with CSS
- **Accessible**: Contains semantic markup

### Implementation
```html
<!-- Lazy loading -->
<img src="assets/portfolio/svg/project-abstract-1.svg" loading="lazy" alt="Demo project">

<!-- CSS backgrounds for textures -->
.hero-section {
  background-image: url('/assets/portfolio/svg/network-texture.svg');
  opacity: 0.05;
}

<!-- Inline SVG for maximum control -->
<svg class="logo" viewBox="0 0 100 100">
  <use xlink:href="assets/portfolio/svg/logo-badge.svg#logo"></use>
</svg>
```

### SVG Optimization
- Minify SVG files using SVGO or similar tools
- Remove unnecessary metadata and comments
- Optimize path data
- Consider inlining small, frequently-used icons
- Use SVG sprites for icon sets (feature-icons.svg, nav-utility-icons.svg)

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

- [ ] SVGs minified and cleaned
- [ ] Alt text appropriate for context (descriptive or empty)
- [ ] `aria-hidden="true"` on decorative elements
- [ ] Lazy loading enabled on below-fold images
- [ ] Icons paired with visible text labels
- [ ] Background textures don't interfere with contrast ratios (WCAG AA: 4.5:1 minimum)
- [ ] SVG sprites used for icon sets
- [ ] Inline critical SVGs for immediate rendering
- [ ] Test SVG rendering across browsers

## Available SVG Assets Summary

| File | Type | Description |
|------|------|-------------|
| devices-combined.svg | Hero Image | Combined device mockups with portfolio interface |
| logo-badge.svg | Branding | Main portfolio logo with </> |
| feature-icons.svg | Icon Sprite | Performance, security, stack, collaboration icons |
| nav-utility-icons.svg | Icon Sprite | Navigation and utility icons |
| terminal-window.svg | Decorative | Floating terminal window illustration |
| network-texture.svg | Background | Tileable code/network pattern |
| project-abstract-1.svg | Placeholder | Geometric abstract project visual |
| project-abstract-2.svg | Placeholder | Grid pattern project visual |