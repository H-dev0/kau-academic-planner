# Planner frontend design

- `web/design.css` is the presentation layer over the existing planner layout. It uses the planner's green and gold palette, semantic light/dark colors, a 4 px-based spacing scale, 12 px controls, 16 px surfaces, and pill action styles. It leaves the existing responsive course table and native select behavior intact.
- Arabic uses IBM Plex Sans Arabic and a script-subset Alexandria face for the main heading. English and course codes use IBM Plex Sans. Fonts are self-hosted with `font-display: swap`; the SIL Open Font License notices are next to the files.
- `web/design-motion.js` owns optional motion and menu focus behavior. The mouse-wheel glide uses a 13.5 spring rate and 8 ms integration steps. Ambiguous wheel events, touch, zoom, keyboard and nested scrollers keep native behavior. Reveals do not hide content before enhancement. The level toggles keep the same table mounted during expansion.
- `web/app.js` keeps planner rendering and state. Official-plan summaries load their existing read-only detail payload even when marked catalog-only; all progress and API guards still apply.
- The Accounting Team reference informed the styling. The private archive, screenshots, CSS, JS, and team branding are not part of the planner repository.

Preview from the repository root on Windows:

```powershell
node -e "require('./server.js').server.listen(8783, '127.0.0.1')"
```

Open `http://127.0.0.1:8783/`. No dependency installation is needed to run the planner.
