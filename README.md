# AFTERNOTE (compass-perfume)

Showcase landing page for a fictional Colombo perfume house, built by Compass Digital. Static HTML, CSS and JavaScript with no build step.

Live: https://compass-perfume.vercel.app/

## Run locally

Any static server works, for example:

```
npx serve .
```

## Test

```
npm test
```

The tests check head tags, links, credits, contacts against CONFIG in script.js, fonts and that the 3D starts last in script.js.

## Files

- index.html, style.css, script.js: the page.
- assets/vendor: three.js (tree-shaken), GSAP, ScrollTrigger.
- assets/fonts: Syne and DM Sans, self-hosted.
- DESIGN.md: direction and tokens. CREDITS.md: photos and licences. PROJECT-HANDOVER.md: what to replace before a real launch.
