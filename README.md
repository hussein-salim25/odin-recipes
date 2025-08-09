# Odin Recipes — Enhanced Version

This is an upgraded, responsive implementation of the Odin Project's **Recipes** Foundations project.
Features:
- Search & filter recipes live
- Responsive recipe cards with animated hover
- Recipe modal with print-friendly view
- 5-star rating stored in localStorage
- Basic Service Worker for offline caching
- Separate recipe pages to satisfy Odin requirements

## How to use locally
1. Clone repo or extract files.
2. Open `index.html` in your browser (or serve with a simple static server):
   `npx serve` or `python3 -m http.server 8000`
3. To publish: push to GitHub and enable Pages from `main` branch.

## File structure
- index.html — enhanced UI
- styles.css — styles + print rule
- script.js — JS module for UI & localStorage ratings
- sw.js — optional service worker
- recipes/*.html — static recipe pages

---
Made for Hussein's portfolio. Replace images in assets/img with your own photos for better results.
