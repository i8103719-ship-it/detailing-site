# NOIR Detailing

Portfolio demo: a premium car-care landing page built around a scroll-driven hero.
Contact details are placeholders.

## What's inside

- **Scroll hero**: 95 pre-rendered frames drawn to a `<canvas>`, driven by GSAP ScrollTrigger (pinned stage, `scrub`, light interpolation between frames). Separate 720p set for mobile.
- **3D viewer**: Three.js scene with orbit controls and a glass-body "x-ray" material. Loaded lazily, only when the section is near the viewport.
- **Vanilla JS, no build step.** GSAP from cdnjs, Three.js through an import map.

## Engineering notes

- Title and CTA are visible on load; scrolling only plays the frames and the tail-light glow.
- Frames load through a 4-parallel queue (first frame preloaded in `<head>`); the renderer falls back to the nearest loaded frame while the rest arrive.
- `prefers-reduced-motion`: no pinning, no reveals, one static frame, no auto-rotate.
- Mobile menu: Escape closes it, background is `inert` while it is open, focus returns correctly.
- Graceful degradation: no GSAP, no WebGL or no import-map support leaves a readable page.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Before publishing

- Replace `YOUR-DOMAIN` in the `og:image` tag in `index.html`.
- Delete `assets/hero.mp4` and `assets/hero-m.mp4` (not used, ~5 MB).
- Optional: put a real model at `assets/models/car.glb` and set `MODEL_URL` in `js/viewer.js`.
- Add screenshots and your own Lighthouse numbers here.
