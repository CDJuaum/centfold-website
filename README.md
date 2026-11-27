# Centfold website

Landing page for Centfold, the desktop cash-envelope budget for euro notes.
Plain static site: `index.html`, `styles.css`, `app.js`. No build step.

Run locally:

```
python -m http.server 5173
```

Colors, type and components follow the Centfold design system (Vault theme, dark default, light mirror).
Motion respects `prefers-reduced-motion`.

Download buttons point to the latest release on `CDJuaum/envelope-releases`, so the site needs no change per release.
`centfold.svg` is copied from the app repo (`apps/desktop/app-icon/centfold.svg`).
