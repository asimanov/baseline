/*
 * Baseline showcase.
 *
 * Baseline itself needs no JavaScript. This script serves this page only:
 * it reads the stylesheet that is loaded, so the swatches, sizes and
 * property lists always describe the file on screen, and it remembers the
 * colour scheme and typeface set you picked.
 */
(() => {
    'use strict';

    const root = document.documentElement;
    const links = [...document.querySelectorAll('link[rel="stylesheet"]')];
    const library = links.find((link) => /\/baseline[^/]*\.css/.test(link.href));

    /*
     * A deferred script can run before the stylesheets have arrived: WebKit
     * (every browser on an iPhone) starts it with none of them loaded. So
     * nothing here reads a style until each one has loaded or failed.
     */
    function stylesLoaded() {
        return Promise.all(links.map((link) => link.sheet || new Promise((done) => {
            link.addEventListener('load', done, { once: true });
            link.addEventListener('error', done, { once: true });
        })));
    }

    /* Small helpers */

    function el(tag, attrs = {}, ...children) {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs)) {
            if (key === 'chip') node.style.setProperty('--chip', `var(${value})`);
            else if (value !== false && value !== null) node.setAttribute(key, value === true ? '' : value);
        }
        node.append(...children);
        return node;
    }

    function targets(name) {
        return document.querySelectorAll(`[data-render="${name}"]`);
    }

    const probe = el('span', { style: 'position:absolute;visibility:hidden;pointer-events:none' });

    function hex(name) {
        probe.style.color = `var(${name})`;
        const parts = getComputedStyle(probe).color.match(/[\d.]+/g);
        if (!parts) return '';
        return '#' + parts.slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, '0')).join('').toUpperCase();
    }

    /* Every custom property the library declares */

    function readProperties() {
        const globals = new Map();
        const components = new Map();

        const walk = (rules) => {
            for (const rule of rules) {
                if (rule.style && rule.selectorText) {
                    for (const name of rule.style) {
                        if (!name.startsWith('--')) continue;
                        const value = rule.style.getPropertyValue(name).trim();
                        if (rule.selectorText === ':root') {
                            if (!globals.has(name)) globals.set(name, value);
                        } else if (!rule.selectorText.startsWith(':root')) {
                            if (!components.has(rule.selectorText)) components.set(rule.selectorText, new Map());
                            components.get(rule.selectorText).set(name, value);
                        }
                    }
                }
                if (rule.cssRules && rule.cssRules.length) walk(rule.cssRules);
            }
        };

        walk(library.sheet.cssRules);
        return { globals, components };
    }

    /* Colour */

    function renderColours(globals) {
        const names = [...globals.keys()].filter((n) => n.startsWith('--set-color-'));
        const short = (n) => n.replace('--set-color-', '');

        const steps = names.filter((n) => /^--set-color-base-(black|white|\d+)$/.test(n));
        const hues = names.filter((n) => /^--set-color-dark-/.test(n)).map((n) => n.replace('--set-color-dark-', ''));
        const taken = new Set([
            ...steps,
            ...hues.flatMap((h) => [`--set-color-${h}`, `--set-color-dark-${h}`, `--set-color-light-${h}`]),
        ]);
        const roles = names.filter((n) => !taken.has(n));

        for (const target of targets('base')) {
            target.replaceChildren(...steps.map((name) => el('div', { class: 'ramp__step' },
                el('span', { class: 'ramp__chip', chip: name }),
                el('b', {}, short(name).replace('base-', '')),
                el('span', {}, hex(name)),
            )));
        }

        for (const target of targets('hues')) {
            target.replaceChildren(...hues.map((hue) => {
                const dark = hex(`--set-color-dark-${hue}`);
                const light = hex(`--set-color-light-${hue}`);
                const live = hex(`--set-color-${hue}`);
                return el('div', { class: 'hue' },
                    el('div', { class: 'hue__pair' },
                        el('span', { class: 'hue__chip', chip: `--set-color-dark-${hue}`, 'data-live': live === dark }),
                        el('span', { class: 'hue__chip', chip: `--set-color-light-${hue}`, 'data-live': live === light && live !== dark }),
                    ),
                    el('b', {}, hue),
                    el('span', {}, `${dark} dark`),
                    el('span', {}, `${light} light`),
                );
            }));
        }

        for (const target of targets('roles')) {
            target.tBodies[0].replaceChildren(...roles.map((name) => el('tr', {},
                el('td', {}, el('i', { class: 'chip', chip: name }), name),
                el('td', {}, globals.get(name)),
                el('td', {}, hex(name)),
            )));
        }
    }

    /* The reference list */

    function renderProperties({ globals, components }) {
        const groups = [
            ['Typefaces', (n) => /^--(add-font-|set-font-(sans|serif|mono|html|body|heading|code)$)/.test(n), true],
            ['Type scale', (n) => n.startsWith('--set-font-'), true],
            ['Colour', (n) => n.startsWith('--set-color-'), false],
            ['Breakpoints', (n) => n.startsWith('--set-bp-'), true],
            ['Other', () => true, true],
        ];

        const left = new Map(globals);
        const blocks = [];

        const table = (head, rows) => el('div', { class: 'demo-scroll' },
            el('table', { class: head.length === 3 ? 'ref ref--three' : 'ref' },
                el('thead', {}, el('tr', {}, ...head.map((h) => el('th', { scope: 'col' }, h)))),
                el('tbody', {}, ...rows),
            ));

        const group = (title, count, open, body) => el('details', { class: 'ref-group', open },
            el('summary', {}, title, el('span', {}, String(count))),
            body);

        for (const [title, test, open] of groups) {
            const rows = [];
            for (const [name, value] of left) {
                if (!test(name)) continue;
                left.delete(name);
                const isColour = name.startsWith('--set-color-');
                rows.push(el('tr', {},
                    el('td', {}, ...(isColour ? [el('i', { class: 'chip', chip: name })] : []), name),
                    el('td', {}, value),
                ));
            }
            if (rows.length) blocks.push(group(title, rows.length, open, table(['Property', 'Value'], rows)));
        }

        const rows = [];
        for (const [selector, props] of components) {
            let first = true;
            for (const [name, value] of props) {
                rows.push(el('tr', {},
                    el('td', { title: selector }, first ? (selector.length > 44 ? `${selector.slice(0, 42)}…` : selector) : ''),
                    el('td', {}, name),
                    el('td', {}, value),
                ));
                first = false;
            }
        }
        if (rows.length) blocks.push(group('On components', rows.length, true, table(['Declared on', 'Property', 'Default'], rows)));

        for (const target of targets('properties')) target.replaceChildren(...blocks);
    }

    /* Type: sizes as measured, formulas as declared, and the face in use */

    function describeSize(value) {
        return value.replace(/^calc\((.*)\)$/, '$1').replace(/rem\b/g, 'px').replace(/ \+ 0vw$/, '');
    }

    function renderType(globals) {
        for (const node of document.querySelectorAll('[data-token]')) {
            const value = globals.get(node.dataset.token);
            if (value) node.textContent = describeSize(value);
        }
    }

    function measure() {
        for (const out of document.querySelectorAll('output[data-px]')) {
            const sample = out.closest('.scale__row').firstElementChild;
            out.textContent = `${Math.round(parseFloat(getComputedStyle(sample).fontSize) * 10) / 10}px here`;
        }
    }

    function nameFaces() {
        const style = getComputedStyle(root);
        for (const out of document.querySelectorAll('output[data-face]')) {
            const kind = out.dataset.face.split('-').pop();
            const added = style.getPropertyValue(`--add-font-${kind}`).trim().replace(/^["']|["']$/g, '');
            out.textContent = added || `System ${kind}`;
        }
    }

    /* The numbers under the title */

    async function renderStats({ globals, components }) {
        const set = (name, text) => {
            for (const out of document.querySelectorAll(`[data-stat="${name}"]`)) out.textContent = text;
        };
        const kb = (bytes) => `${(bytes / 1000).toFixed(1)} kB`;

        const declared = new Set(globals.keys());
        for (const props of components.values()) for (const name of props.keys()) declared.add(name);
        set('props', String(declared.size));

        const text = await (await fetch(library.href)).text();
        const blob = new Blob([text]);
        set('size', kb(blob.size));

        if ('CompressionStream' in window) {
            const zipped = await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
            set('gzip', kb(zipped.byteLength));
        }
    }

    /* Remember the two choices on this page */

    function remember(name, onChange) {
        const key = `baseline-${name}`;
        let saved = null;
        try { saved = localStorage.getItem(key); } catch { /* storage is optional */ }

        for (const input of document.querySelectorAll(`input[name="${name}"]`)) {
            if (saved !== null && input.value === saved) input.checked = true;
            input.addEventListener('change', () => {
                try { localStorage.setItem(key, input.value); } catch { /* storage is optional */ }
                onChange();
            });
        }
    }

    /* Mark the section in view in the index */

    function followScroll() {
        const links = new Map();
        for (const link of document.querySelectorAll('.index__nav a[href^="#"]')) {
            const section = document.getElementById(link.hash.slice(1));
            if (section) links.set(section, link);
        }

        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                for (const link of links.values()) link.removeAttribute('aria-current');
                links.get(entry.target).setAttribute('aria-current', 'true');
            }
        }, { rootMargin: '-15% 0px -80% 0px' });

        for (const section of links.keys()) observer.observe(section);
    }

    /* Start */

    function start() {
        document.body.append(probe);

        let data = null;
        try {
            data = readProperties();
        } catch {
            // Opened as a file, browsers refuse to hand a script the rules of a stylesheet.
            const note = location.protocol === 'file:'
                ? 'These values are read from the stylesheet, which a browser only allows when the page comes from a web server. Run npm start and open the address it prints.'
                : 'These values are read from the stylesheet, and this browser did not allow that here. Everything else on the page is unaffected.';
            for (const target of document.querySelectorAll('[data-render]')) {
                if (target.tagName !== 'TABLE') target.replaceChildren(el('p', { class: 'notice' }, note));
            }
        }

        refresh = () => {
            if (data) renderColours(data.globals);
            nameFaces();
            measure();
        };

        if (data) {
            renderProperties(data);
            renderType(data.globals);
            renderStats(data).catch(() => { /* the figures in the markup stay */ });
        }

        refresh();
        document.fonts.ready.then(measure);
        window.addEventListener('resize', measure);
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refresh);
    }

    // The saved choices are applied at once, so the page does not change scheme after it appears.
    let refresh = () => {};
    remember('color-scheme', () => refresh());
    remember('typeface', () => {
        refresh();
        document.fonts.ready.then(() => refresh());
    });

    followScroll();
    stylesLoaded().then(start);
})();
