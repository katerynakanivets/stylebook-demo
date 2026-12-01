import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rename } from 'node:fs/promises';
import { openBrowser } from './browser.mjs';

await import('./build.mjs');
const browser = await openBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1123, height: 794 } });
  await page.emulateMedia({ media:'print' });
  await page.goto(pathToFileURL(resolve('output/print.html')).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(img=>img.decode()));
  });
  const geometry = await page.locator('.sheet').evaluateAll(sheets => sheets.map(sheet => {
    const inner=sheet.querySelector('.sheet-body');
    const children=[...inner.children];
    const outside=children.filter(child=>{
      const box=child.getBoundingClientRect();
      const page=sheet.getBoundingClientRect();
      return box.left<page.left-1 || box.right>page.right+1;
    }).length;
    const footer=sheet.querySelector('.page-foot').getBoundingClientRect();
    const last=Math.max(...children.map(child=>child.getBoundingClientRect().bottom));
    return { id:sheet.id, outside, remaining:Math.round(footer.top - last), sizes:children.map(c=>Math.round(c.getBoundingClientRect().height)), overlaps:!sheet.classList.contains('cover') && last>footer.top-6 };
  }));
  const problems = geometry.filter(row=>row.outside || row.overlaps);
  if (problems.length) throw Error('Print layout overflow: '+JSON.stringify(problems));
  const target='output/the-effortless-edit-vol-01.pdf';
  await page.pdf({ path:target+'.tmp', printBackground:true, preferCSSPageSize:true, tagged:true });
  await rename(target+'.tmp',target);
  console.log(`${geometry.length} landscape pages · ${target}`);
} finally {
  await browser.close();
}
