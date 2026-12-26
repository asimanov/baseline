# Baseline

A lightweight design system composed with CSS custom props, built with Sass modules.

Formerly Variable Design System.

Demo:
[https://simanov.dev/baseline/](https://simanov.dev/baseline/ "Baseline")

## Use

Link the compiled stylesheet:

```html
<link rel="stylesheet" href="assets/dist/baseline.min.css">
```

`assets/dist/baseline.dev.css` is the same CSS with an inline sourcemap.

## Develop

Needs Node 22.22.3 or later.

```
npm install
npm start
```

`npm start` builds both stylesheets in `assets/dist` and the demo page's own styles (`product/dist/style.min.css`), then starts Browsersync and rebuilds on every change to `assets/src` or `product/src`. The demo page (`index.html`) is at `http://localhost:3000/`.

```
npm run build
```

`npm run build` writes the minified `assets/dist/baseline.min.css` on its own, without starting the server.

The Sass entry point is `assets/src/entry.scss`. Other tasks: `npx gulp dev`, `npx gulp product`, `npx gulp watch`.

## The demo page

`index.html` shows every element, component and token. It loads `assets/dist/baseline.min.css` and nothing from outside the repository.

- `product/src/style.css` lays the page out and names the typefaces. It does not restyle Baseline.
- `product/js/showcase.js` reads the loaded stylesheet to draw the swatches, sizes and property lists, so they cannot fall behind the library. It needs a web server; opening the file directly shows the page without those values.
- `product/fonts` holds the typefaces (SIL Open Font License, licence files alongside) and `product/img` the screenshots.
