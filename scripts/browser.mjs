import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

export async function openBrowser() {
  const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const executablePath = process.env.STYLEBOOK_CHROME ??
    (existsSync(chromium.executablePath()) ? undefined : existsSync(chrome) ? chrome : undefined);
  return chromium.launch({ executablePath });
}
