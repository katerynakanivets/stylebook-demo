import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import './build.mjs';

const site = 'output/pages';
const wardrobe = 'assets/wardrobe';
const browserFiles = ['src/app.js', 'src/language.js', 'src/purchases.js', 'src/style.css', 'src/web.css'];
const illustrations = (await readdir(wardrobe, { withFileTypes: true }))
  .filter(entry => entry.isFile() && /^demo-[a-z-]+\.png$/.test(entry.name))
  .map(entry => `${wardrobe}/${entry.name}`);

await Promise.all([
  mkdir(`${site}/src`, { recursive: true }),
  mkdir(`${site}/${wardrobe}`, { recursive: true })
]);

await Promise.all([
  ...[...browserFiles, ...illustrations].map(file => copyFile(file, `${site}/${file}`)),
  ...['index.html', 'print.html', 'uk.html', 'print-uk.html'].map(async file => {
    const html = await readFile(`output/${file}`, 'utf8');
    // The Pages layouts sit beside the asset directories at the project URL.
    const page = html.replace(/\b(href|src)="\.\.\/(src|assets)\//g, '$1="$2/');
    await writeFile(`${site}/${file}`, page);
  })
]);
