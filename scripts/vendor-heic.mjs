import { mkdir, readFile, copyFile, cp, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const source = `${root}node_modules/heic-to`;
const destination = `${root}public/vendor/heic-to`;
await mkdir(destination, { recursive: true });
const manifest = JSON.parse(await readFile(`${source}/package.json`, 'utf8'));
// Preserve the upstream decoder as a separate, replaceable module and provide its sources.
await copyFile(`${source}/dist/csp/heic-to.js`, `${destination}/decoder.js`);
await copyFile(`${source}/LICENSE`, `${destination}/LICENSE.txt`);
await copyFile(`${source}/esbuild.mjs`, `${destination}/esbuild.mjs`);
await copyFile(`${source}/package.json`, `${destination}/package.json`);
await cp(`${source}/src`, `${destination}/src`, { recursive: true });
await writeFile(
  `${destination}/README.txt`,
  `heic-to ${manifest.version}, LGPL-3.0-or-later\nUnmodified CSP distribution. Replace decoder.js with a compatible module exporting heicTo.\nUpstream source and build instructions: https://github.com/hoppergee/heic-to/tree/v${manifest.version}\nBundled libheif source: https://github.com/strukturag/libheif/tree/v1.23.6\nBundled libde265 source: https://github.com/strukturag/libde265/tree/v1.0.16\nSee /THIRD_PARTY_NOTICES.txt for license and source details.\n`,
);
