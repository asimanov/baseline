// Collects what the demo page serves into _site/, the folder Cloudflare publishes.
// The stylesheets are committed, so this only copies: it needs no installed packages.
import { cpSync, rmSync } from 'node:fs';

const out = '_site';
const parts = ['index.html', 'assets/dist', 'product/dist', 'product/js', 'product/fonts', 'product/img'];

rmSync(out, { recursive: true, force: true });
for (const part of parts) {
  cpSync(part, `${out}/${part}`, { recursive: true });
}
console.log(`Copied ${parts.length} parts into ${out}/`);
