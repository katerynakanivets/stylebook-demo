import './demo-data.mjs';

import { mkdir, writeFile } from 'node:fs/promises';
import { loadBook } from '../src/load.mjs';
import { renderBook } from '../src/views.mjs';

const book = await loadBook();
await mkdir('output',{recursive:true});
await Promise.all([
  writeFile('output/index.html',renderBook(book)),
  writeFile('output/print.html',renderBook(book,true))
]);
console.log('output/index.html · output/print.html');
