# rohamabootorabian.github.io

My personal portfolio, built from scratch in plain HTML, CSS and JavaScript, with no framework and no build step.

**Live:** https://rohamabootorabian.github.io

## What's in it

- English and Persian, switched client-side with a full RTL layout flip, Vazirmatn typography, and Jalali dates
- Latin type is one Archivo variable file carrying both a weight and a width axis, so headings are set expanded without a second family
- Light and dark themes that follow your system setting and remember your choice, applied before first paint so nothing flashes
- Every colour pair meets WCAG AA (4.5:1 minimum), touch targets are at least 44×44px, and screen-reader labels are localised alongside the visible text
- About 230 KB in total, including the typeface and the seven project illustrations
- Project artwork is inline SVG, roughly 3 KB each and sharp at any resolution

## Structure

```
index.html    markup, with data-i18n keys on translatable text
styles.css    design tokens, layout, themes, RTL rules
i18n.js       English and Persian translation strings
script.js     theme, language, scroll reveal
assets/       project illustrations (SVG)
```

## Running locally

There is no build step. Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8080
```

## License

Code is MIT. Written content and project artwork are © Roham Abootorabian.
