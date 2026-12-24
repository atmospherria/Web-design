# Asset Manifest and Integration Guide

## Generated Visual Assets

All visual assets have been generated using AI image generation. The generated images are available in the design handoff and must be saved to the repository by Frontend Engineer or Lead Architect with appropriate file access.

## Asset Inventory

### Device Mockups

#### laptop-mockup.png
- **Description:** Modern laptop in perspective view with thin silver frame, mint edge lighting, dark screen showing portfolio interface with blue-violet-emerald gradient layers
- **Dimensions:** Approximately 800×600px (optimize to target size)
- **Format:** PNG with transparency
- **Usage:** Hero section, primary visual
- **Location:** `frontend/src/assets/portfolio/devices/laptop-mockup.png`
- **Alt text:** "Portfolio interface displayed on laptop"

#### tablet-mockup.png
- **Description:** Tablet device showing portfolio interface, dark screen with emerald accents, slightly angled perspective
- **Dimensions:** Approximately 600×800px
- **Format:** PNG with transparency
- **Usage:** Hero section, responsive demonstration
- **Location:** `frontend/src/assets/portfolio/devices/tablet-mockup.png`
- **Alt text:** "Portfolio interface on tablet"

#### phone-mockup.png
- **Description:** Modern smartphone in portrait orientation showing mobile portfolio interface with emerald accents
- **Dimensions:** Approximately 400×800px
- **Format:** PNG with transparency
- **Usage:** Hero section mobile view, responsive demonstration
- **Location:** `frontend/src/assets/portfolio/devices/phone-mockup.png`
- **Alt text:** "Portfolio interface on mobile device"

### Decorative Elements

#### terminal-window.png
- **Description:** Semi-transparent floating terminal window with dark background, monospace code text in mint/emerald and white, slightly tilted perspective
- **Dimensions:** Approximately 400×300px
- **Format:** PNG with transparency
- **Usage:** Hero section, floating accent near laptop
- **Location:** `frontend/src/assets/portfolio/decorative/terminal-window.png`
- **Alt text:** Empty (decorative, use aria-hidden="true")

#### about-syntax-panel.png
- **Description:** Dark code syntax panel with About() function, monospace font, emerald and white text, slightly tilted perspective
- **Dimensions:** Approximately 350×250px
- **Format:** PNG with transparency
- **Usage:** Hero section, optional floating accent
- **Location:** `frontend/src/assets/portfolio/decorative/about-syntax-panel.png`
- **Alt text:** Empty (decorative, use aria-hidden="true")

#### logo-badge.png
- **Description:** Square neon outline logo badge with </> code brackets, emerald glowing outline
- **Dimensions:** 100×100px (SVG version preferred)
- **Format:** PNG with transparency
- **Usage:** Header branding (SVG version available)
- **Location:** `frontend/src/assets/portfolio/decorative/logo-badge.png`
- **Alt text:** "Portfolio logo" (when used in header)

#### network-texture.png
- **Description:** Seamless tileable background texture with fine vertical code characters, thin network lines, small mint dots, very dark near-black base
- **Dimensions:** 400×400px (tileable)
- **Format:** PNG
- **Usage:** Page background (very subtle, low opacity)
- **Location:** `frontend/src/assets/portfolio/decorative/network-texture.png`
- **Alt text:** N/A (CSS background)

### Icons

#### feature-icons.png
- **Description:** Four feature icons in minimal line art style with emerald color: lightning bolt, shield with checkmark, layered squares, two people
- **Dimensions:** Composite image, extract individual icons
- **Format:** PNG with transparency
- **Usage:** Hero section feature items (SVG version preferred)
- **Location:** `frontend/src/assets/portfolio/icons/feature-icons.png`
- **Alt text:** Empty (decorative, text labels provide meaning)

**Individual SVG icons available:**
- `frontend/src/assets/portfolio/svg/feature-icons.svg` (symbol definitions)
- Use with `<svg><use href="#icon-lightning"></use></svg>`

### Project Placeholders

#### project-placeholder-1.png
- **Description:** Abstract geometric composition in dark tones with emerald accents
- **Dimensions:** 600×400px (maintain 3:2 aspect ratio)
- **Format:** PNG
- **Usage:** Project card placeholder when no image available
- **Location:** `frontend/src/assets/portfolio/projects/project-placeholder-1.png`
- **Alt text:** "Project placeholder image"

#### project-placeholder-2.png
- **Description:** Abstract grid pattern design in dark tones with emerald accents
- **Dimensions:** 600×400px (maintain 3:2 aspect ratio)
- **Format:** PNG
- **Usage:** Project card placeholder when no image available
- **Location:** `frontend/src/assets/portfolio/projects/project-placeholder-2.png`
- **Alt text:** "Project placeholder image"

#### project-placeholder-3.png
- **Description:** Abstract flowing lines composition in dark tones with emerald accents
- **Dimensions:** 600×400px (maintain 3:2 aspect ratio)
- **Format:** PNG
- **Usage:** Project card placeholder when no image available
- **Location:** `frontend/src/assets/portfolio/projects/project-placeholder-3.png`
- **Alt text:** "Project placeholder image"

## SVG Source Files (Editable)

### logo-badge.svg
- **Description:** Vector logo with neon glow effect
- **Location:** `frontend/src/assets/portfolio/svg/logo-badge.svg`
- **Usage:** Header branding, scalable version
- **Editable:** Yes, modify colors, size, glow in SVG editor

### feature-icons.svg
- **Description:** Symbol definitions for four feature icons
- **Location:** `frontend/src/assets/portfolio/svg/feature-icons.svg`
- **Usage:** Inline SVG symbols
- **Symbols:**
  - `#icon-lightning` - Fast & Scalable
  - `#icon-shield` - Clean & Secure
  - `#icon-stack` - Modern Stack
  - `#icon-people` - Client Focused

### network-texture.svg
- **Description:** Vector network pattern, tileable
- **Location:** `frontend/src/assets/portfolio/svg/network-texture.svg`
- **Usage:** Background pattern (can convert to PNG if needed)
- **Editable:** Yes, modify pattern density, colors, opacity

## Integration Steps

### Step 1: Save Generated Images

**Option A: Manual Download (if images provided separately)**
1. Download all generated PNG images from design handoff
2. Create directory structure in `frontend/src/assets/portfolio/`
3. Save each image to its designated location per manifest above
4. Verify file names match exactly

**Option B: Automated Script (if images in accessible location)**
```bash
# Create directory structure
mkdir -p frontend/src/assets/portfolio/{devices,decorative,icons,projects,svg}

# Copy images (adjust source paths as needed)
cp [source]/laptop-mockup.png frontend/src/assets/portfolio/devices/
cp [source]/tablet-mockup.png frontend/src/assets/portfolio/devices/
cp [source]/phone-mockup.png frontend/src/assets/portfolio/devices/
# ... repeat for all assets
```

### Step 2: Optimize Images

**Recommended tools:**
- ImageOptim (Mac)
- TinyPNG (Web)
- squoosh.app (Web)
- imagemin (CLI)

**Optimization targets:**
- Device mockups: <100KB each
- Decorative elements: <50KB each
- Icons: <20KB each
- Project placeholders: <80KB each
- Background texture: <50KB

**Commands (example with imagemin):**
```bash
npm install -g imagemin-cli imagemin-pngquant

imagemin frontend/src/assets/portfolio/**/*.png \
  --out-dir=frontend/src/assets/portfolio-optimized \
  --plugin=pngquant
```

### Step 3: Generate WebP Versions

**For better compression and performance:**

```bash
# Install cwebp (part of libwebp)
# Mac: brew install webp
# Ubuntu: apt-get install webp

# Convert all PNGs to WebP
find frontend/src/assets/portfolio -name "*.png" -exec sh -c '
  cwebp -q 85 "$1" -o "${1%.png}.webp"
' _ {} \;
```

### Step 4: Configure Angular Assets

**Update `angular.json`:**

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

### Step 5: Implement Responsive Images

**Example template usage:**

```html
<!-- Device mockup with responsive sources -->
<picture>
  <source 
    type="image/webp"
    srcset="
      assets/portfolio/devices/laptop-mockup-400.webp 400w,
      assets/portfolio/devices/laptop-mockup-800.webp 800w,
      assets/portfolio/devices/laptop-mockup-1200.webp 1200w
    "
    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 600px">
  <source 
    type="image/png"
    srcset="
      assets/portfolio/devices/laptop-mockup-400.png 400w,
      assets/portfolio/devices/laptop-mockup-800.png 800w,
      assets/portfolio/devices/laptop-mockup-1200.png 1200w
    "
    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 600px">
  <img 
    src="assets/portfolio/devices/laptop-mockup-800.png" 
    alt="Portfolio interface displayed on laptop"
    loading="lazy"
    width="800"
    height="600">
</picture>
```

### Step 6: Implement SVG Icons

**Include symbol definitions once (in index.html or app component):**

```html
<!-- In index.html <body> or app component template -->
<svg style="display: none;">
  <use href="assets/portfolio/svg/feature-icons.svg#icon-lightning"></use>
  <use href="assets/portfolio/svg/feature-icons.svg#icon-shield"></use>
  <use href="assets/portfolio/svg/feature-icons.svg#icon-stack"></use>
  <use href="assets/portfolio/svg/feature-icons.svg#icon-people"></use>
</svg>
```

**Use in components:**

```html
<!-- Feature item -->
<div class="feature-item">
  <svg class="feature-icon" width="24" height="24" aria-hidden="true">
    <use href="#icon-lightning"></use>
  </svg>
  <span>Fast & Scalable</span>
</div>
```

### Step 7: Implement Background Texture

**CSS approach:**

```scss
.hero {
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: url('/assets/portfolio/decorative/network-texture.png');
    background-repeat: repeat;
    background-size: 400px 400px;
    opacity: 0.15; // Very subtle
    pointer-events: none;
    z-index: -1;
  }
}
```

**Or use SVG version:**

```scss
.hero {
  background-image: url('/assets/portfolio/svg/network-texture.svg');
  background-repeat: repeat;
  background-size: 400px 400px;
  background-position: center;
}
```

## Accessibility Implementation

### Image Alt Text Rules

**Decorative images (no alt or aria-hidden):**
- Terminal window
- About syntax panel
- Background textures
- Decorative dots/arrows
- Network patterns

**Meaningful images (descriptive alt):**
- Device mockups: "Portfolio interface on [device]"
- Logo badge: "Portfolio logo"
- Project images: Describe project or "Project placeholder image"

**Icons with text labels (aria-hidden on icon):**
- Feature icons (text label provides meaning)
- Social icons (text label provides meaning)

### Implementation Examples

```html
<!-- Decorative -->
<img src="assets/portfolio/decorative/terminal-window.png" 
     aria-hidden="true" 
     loading="lazy">

<!-- Meaningful -->
<img src="assets/portfolio/devices/laptop-mockup.png" 
     alt="Portfolio interface displayed on laptop"
     loading="lazy"
     width="800" 
     height="600">

<!-- Icon with label -->
<div class="feature-item">
  <svg aria-hidden="true" width="24" height="24">
    <use href="#icon-lightning"></use>
  </svg>
  <span>Fast & Scalable</span>
</div>
```

## Performance Optimization

### Lazy Loading

**Images below the fold:**
```html
<img src="..." alt="..." loading="lazy">
```

**Critical images (above fold):**
```html
<img src="..." alt="..." loading="eager">
```

### Preload Critical Images

**In index.html `<head>`:**
```html
<link rel="preload" 
      as="image" 
      href="assets/portfolio/devices/laptop-mockup-800.webp"
      type="image/webp">
```

### Image Dimensions

**Always specify width and height to prevent layout shift:**
```html
<img src="..." alt="..." width="800" height="600">
```

### CSS Optimization

**Use contain for isolated components:**
```scss
.project-card {
  contain: layout style paint;
}
```

## Testing Checklist

### Visual Testing
- [ ] All images load correctly
- [ ] No broken image icons
- [ ] Images scale responsively
- [ ] WebP fallback to PNG works
- [ ] Images don't cause layout shift
- [ ] Lazy loading works
- [ ] Images optimized (check file sizes)

### Accessibility Testing
- [ ] Decorative images have aria-hidden or empty alt
- [ ] Meaningful images have descriptive alt
- [ ] Icons with labels have aria-hidden
- [ ] Screen reader announces correctly
- [ ] Images don't interfere with text contrast

### Performance Testing
- [ ] Lighthouse score >90
- [ ] LCP <2.5s
- [ ] No CLS from images
- [ ] Network waterfall optimized
- [ ] Appropriate image formats used

## Troubleshooting

### Images Not Loading
1. Check file paths match exactly
2. Verify angular.json assets configuration
3. Run `ng build` to verify assets copied
4. Check browser console for 404 errors
5. Verify file names are case-sensitive correct

### Images Too Large
1. Re-optimize with lower quality settings
2. Generate multiple sizes for srcset
3. Convert to WebP format
4. Consider SVG for simple graphics

### Layout Shift Issues
1. Add explicit width/height attributes
2. Use aspect-ratio CSS property
3. Reserve space with min-height
4. Test with slow network throttling

## Asset Update Process

### When Adding New Images
1. Save to appropriate subdirectory
2. Optimize file size
3. Generate WebP version
4. Update this manifest
5. Add to component templates
6. Test loading and accessibility
7. Commit to repository

### When Replacing Images
1. Keep same filename and location
2. Maintain same aspect ratio
3. Re-optimize
4. Clear browser cache for testing
5. Verify no broken references

## DevOps Coordination

### CDN Configuration
- Configure caching headers for images
- Set long cache duration (1 year) with versioning
- Enable compression (gzip/brotli)
- Consider image CDN (Cloudinary, Imgix) for dynamic optimization

### Build Pipeline
- Integrate image optimization in build process
- Generate responsive image sizes automatically
- Convert to WebP as part of build
- Validate image assets before deployment

---

**All visual assets are original generated artwork. No stock, third-party, or remote assets used. Frontend Engineer is responsible for saving, optimizing, and integrating images per this guide.**
