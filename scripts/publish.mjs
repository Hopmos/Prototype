import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { build } from 'esbuild';

await mkdir('dist', { recursive: true });
const pages = (await readdir('.', { withFileTypes: true }))
    .filter(entry => entry.isFile() && entry.name.endsWith('.html'));
await Promise.all(pages.map(({ name }) => copyFile(name, `dist/${name}`)));
await build({
    entryPoints: ['scripts/identity.js'],
    outfile: 'dist/assets/identity.js',
    bundle: true,
    format: 'esm',
    platform: 'browser',
    minify: true,
});
