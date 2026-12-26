# Baseline

A lightweight design system composed with CSS custom props, built with Sass modules.

Formerly Variable Design System.

Demo:
[https://baseline.antonsimanov.com/](https://baseline.antonsimanov.com/ "Baseline")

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
- `product/fonts` holds the typefaces (SIL Open Font License, licence files alongside) and `product/img` the screenshots (a light and a dark one of each project, swapped by `.shot--light` and `.shot--dark` in the page styles), the link-preview image (`share.png`, 1200 by 630) and the home-screen icon.

## Publishing

The demo page is served by Cloudflare at `baseline.antonsimanov.com`. Cloudflare is connected to this repository and publishes every push to `main`; nothing is run by hand.

- `wrangler.jsonc` names the Cloudflare project (`baseline`), the address, and the folder to publish.
- `tools/site.js` copies the page and what it loads (`index.html`, `assets/dist`, `product/dist`, `product/js`, `product/fonts`, `product/img`) into `_site/`, which is not committed. Cloudflare runs it before each publish.
- The stylesheets in `assets/dist` and `product/dist` are published as committed, so run `npm run build` and `npx gulp product` (or `npm start`) before pushing a change to the styles.

To see what would be published without publishing: `npx wrangler deploy --dry-run`.

## Licence and credits

Baseline is released under the MIT licence: see `LICENSE`.

- The colours are the [Flexoki](https://stephango.com/flexoki) palette by Steph Ango, MIT licensed.
- The reset is [normalize.css](https://github.com/necolas/normalize.css) by Nicolas Gallagher and Jonathan Neal, MIT licensed.
- The demo page's typefaces are under the SIL Open Font License.

The notices these licences ask for are in `THIRD-PARTY-NOTICES.md`, and the typeface licences are in `product/fonts`.
