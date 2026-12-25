# Baseline

A lightweight design system composed with CSS custom props, built with Sass modules.

Formerly Variable Design System.

Demo:
[https://simanov.dev/vds](https://simanov.dev/vds "Variable Design System")

## Use

Link the compiled stylesheet:

```html
<link rel="stylesheet" href="assets/dist/baseline.min.css">
```

`assets/dist/baseline.dev.css` is the same CSS with an inline sourcemap.

## Develop

Needs Node 22.11 or later.

```
npm install
npm start
```

`npm start` builds `assets/dist/baseline.dev.css` and the demo page's own styles (`product/dist/style.min.css`), then starts Browsersync and rebuilds on every change to `assets/src` or `product/src`. Browsersync serves the parent folder, so the demo page (`index.html`) is at `http://localhost:3000/<folder name>/`, for example `http://localhost:3000/baseline/`.

```
npm run build
```

`npm run build` writes the minified `assets/dist/baseline.min.css`. `npm start` does not, so run it before using or publishing the minified file.

The Sass entry point is `assets/src/entry.scss`. Other tasks: `npx gulp dev`, `npx gulp product`, `npx gulp watch`.
