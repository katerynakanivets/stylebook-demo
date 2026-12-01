import { mkdir, writeFile } from 'node:fs/promises';
import { loadBook } from '../src/load.mjs';
import { createViews } from '../src/views.mjs';
import { demoData } from './demo-data.mjs';

await mkdir('output', { recursive: true });

for (const [language, webPage, printPage] of [
  ['en', 'index.html', 'print.html'],
  ['uk', 'uk.html', 'print-uk.html']
]) {
  const data = demoData(language);
  const book = await loadBook(async name => data[name]);
  const { renderBook } = createViews(language);
  await Promise.all([
    writeFile(`output/${webPage}`, renderBook(book)),
    writeFile(`output/${printPage}`, renderBook(book, true))
  ]);
  console.log(`output/${webPage} · output/${printPage}`);
}
