# Portfolio Visual Assets

This directory contains all visual assets for the CyberCode Portfolio interface.

## Directory Structure

```
portfolio/
├── devices/          # Device mockups (laptop, tablet, phone)
├── decorative/       # Floating windows, code panels, backgrounds
├── icons/            # Feature icons and logo badge
├── projects/         # Generic project placeholder visuals
└── svg/              # Editable SVG source files
```

## Asset Inventory

### Devices
- `laptop-mockup.png` - Perspective laptop with mint edge lighting
- `tablet-mockup.png` - Tablet showing portfolio interface
- `phone-mockup.png` - Mobile device mockup

### Decorative
- `terminal-window.png` - Semi-transparent floating terminal
- `about-syntax-panel.png` - About() code syntax panel
- `logo-badge.png` - Square neon outline logo with </>
- `network-texture.png` - Tileable code/network background

### Icons
- `feature-icons.png` - Four feature icons (lightning, shield, stack, people)
- Individual SVG versions in svg/ directory

### Projects
- `project-placeholder-1.png` - Geometric abstract
- `project-placeholder-2.png` - Grid pattern
- `project-placeholder-3.png` - Flowing lines

## Usage Guidelines

### Device Mockups
Use in hero section to showcase responsive design. Laptop is primary hero visual, tablet and phone demonstrate responsive capabilities.

### Decorative Elements
- Terminal window: floating accent near laptop in hero
- About syntax panel: optional decorative element in about section
- Logo badge: header branding (can also use CSS/SVG version)
- Network texture: subtle page background (use sparingly, low opacity)

### Feature Icons
Inline icons for the four feature items in hero section. Each icon should be ~24-32px in rendered size with emerald accent color.

### Project Placeholders
Use when actual project images are unavailable. Maintain same aspect ratio across all project cards. Always accompany with "Fictional demo" badge.

## Accessibility Notes

- All decorative images must have `aria-hidden="true"` or empty alt text
- Logo badge in header needs appropriate alt text: "Portfolio logo"
- Feature icons should be accompanied by visible text labels
- Project images need descriptive alt text when representing real projects
- Background textures must not interfere with text contrast

## Performance Considerations

- Optimize all PNG files before deployment (target <100KB per device mockup)
- Consider WebP format with PNG fallback for better compression
- Use CSS background-image for textures to enable lazy loading
- Implement responsive image srcset for device mockups
- Consider SVG versions for icons and simple graphics

## Color Palette Reference

- Background: #080D0B
- Surface: #101916
- Accent: #40E69A (emerald/mint)
- Text: #F0F7F3
- Muted: #B8C9C0
- Border: #547166

## Frontend Integration

Frontend Engineer will:
1. Optimize and convert images as needed
2. Configure Angular asset paths in angular.json
3. Implement responsive image loading
4. Add appropriate ARIA attributes
5. Integrate with component templates
6. Test visual rendering across viewports

See docs/visual-handoff.md for complete specifications.
