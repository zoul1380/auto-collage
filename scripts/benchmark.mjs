import { chromium } from '@playwright/test';
import os from 'node:os';
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:5173');
  const data = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1536;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#b59672';
    ctx.fillRect(0, 0, 2048, 1536);
    return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  });
  const buffer = Buffer.from(data, 'base64');
  const started = performance.now();
  await page.getByLabel('Choose photos', { exact: true }).setInputFiles(
    Array.from({ length: 20 }, (_, i) => ({
      name: `synthetic-${i}.jpg`,
      mimeType: 'image/jpeg',
      buffer,
    })),
  );
  await page.getByRole('status').filter({ hasText: '20 photos added' }).waitFor();
  const importMs = performance.now() - started;
  await page.getByLabel('Long edge').selectOption('4096');
  const exportStarted = performance.now();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download collage', exact: true }).click();
  await downloaded;
  console.log(
    JSON.stringify(
      {
        browser: browser.version(),
        cpu: os.cpus()[0].model,
        systemMemoryGB: Math.round(os.totalmem() / 1024 ** 3),
        fixture:
          '20 synthetic JPEGs, 2048 x 1536 each; not a camera-photo or real-mobile benchmark',
        importMs: Math.round(importMs),
        export4096Ms: Math.round(performance.now() - exportStarted),
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
