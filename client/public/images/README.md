# Public Images Directory

This directory contains static images that are served directly without processing.

## Usage

Reference these images using absolute paths from the public directory:

```html
<img src="/images/photo.jpg" alt="Photo" />
```

Or in CSS:
```css
background-image: url('/images/background.jpg');
```

## When to use public/images vs src/assets/images:

**Use `public/images/` for:**
- Large images that don't need optimization
- Images referenced in `index.html`
- Images with dynamic paths
- Favicons and meta images

**Use `src/assets/images/` for:**
- Images imported in components
- Images that benefit from webpack optimization
- Images that should be part of the build process
