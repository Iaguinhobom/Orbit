/* global document, window, console, process */
// Abre cada tela no celular e no desktop e falha em erro de JavaScript ou rolagem lateral.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const paths = ['/', '/watchdog', '/command-center', '/projects', '/agents', '/tasks',
  '/integrations', '/api-registry', '/memory', '/activity', '/settings'];
const sizes = { celular: { width: 360, height: 740 }, desktop: { width: 1280, height: 800 } };
const problems = [];
mkdirSync('telas', { recursive: true });
const browser = await chromium.launch();

for (const [size, viewport] of Object.entries(sizes)) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => problems.push(`${size} ${page.url()}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`${size} ${page.url()}: ${m.text()}`));
  for (const path of paths) {
    await page.goto(`http://127.0.0.1:5173${path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) problems.push(`${size} ${path}: rolagem lateral de ${overflow}px`);
    await page.screenshot({ path: `telas/${size}-${path.slice(1) || 'inicio'}.png` });
  }
  await page.goto('http://127.0.0.1:5173/api-registry', { waitUntil: 'networkidle' });
  await page.getByLabel('Buscar API').fill('tiktok');
  await page.locator('.orbit-api-card').first().click();
  await page.getByRole('button', { name: 'Executar' }).waitFor();
  await page.screenshot({ path: `telas/${size}-testar-api.png` });
  await page.close();
}
await browser.close();
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Todas as telas abriram sem erros.');
