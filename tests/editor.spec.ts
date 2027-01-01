import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('local photo to exported collage; editor and undo remain usable', async ({
  page,
  baseURL,
}) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (
      !request.url().startsWith(baseURL!) &&
      !request.url().startsWith('blob:') &&
      !request.url().startsWith('data:')
    )
      external.push(request.url());
  });
  await page.goto('/');
  const preview = page.getByRole('region', { name: 'Collage preview' });
  await expect(preview.getByRole('button', { name: 'Add your photos' })).toBeVisible();
  const data = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 400;
    c.height = 300;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#a44d28';
    ctx.fillRect(0, 0, 400, 300);
    ctx.fillStyle = '#ead1a2';
    ctx.fillRect(0, 0, 200, 150);
    return c.toDataURL().split(',')[1];
  });
  await page.getByLabel('Choose photos', { exact: true }).setInputFiles([
    { name: 'weekend.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') },
    { name: 'sunshine.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') },
  ]);
  await expect(page.getByRole('status')).toContainText('2 photos added');
  await expect(page.getByRole('button', { name: 'Download collage', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Instant', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Instant', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Scrapbook', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'Edit weekend.png, photo 01', exact: true }).click();
  const canvas = await preview.locator('canvas').boundingBox();
  const settings = await preview.getByRole('group', { name: 'Canvas settings' }).boundingBox();
  const framing = await preview
    .getByRole('group', { name: 'Photo framing', exact: true })
    .boundingBox();
  expect(settings!.y + settings!.height).toBeLessThanOrEqual(canvas!.y);
  expect(framing!.y).toBeGreaterThanOrEqual(canvas!.y + canvas!.height);
  await preview.getByLabel('Fit photo', { exact: true }).check();
  await page.getByLabel('Canvas shape').selectOption('0.8');
  await page.getByRole('button', { name: 'Sage paper' }).click();
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download collage', exact: true }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('gather-collage.png');
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const png = Buffer.concat(chunks);
  expect(png.readUInt32BE(16)).toBe(1638);
  expect(png.readUInt32BE(20)).toBe(2048);
  expect(external).toEqual([]);
  const a11y = await new AxeBuilder({ page }).analyze();
  expect(
    a11y.violations
      .filter((v) => ['critical', 'serious'].includes(v.impact ?? ''))
      .map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
  ).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
test('rejects unsupported files without blocking future imports', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Choose photos', { exact: true }).setInputFiles({
    name: 'fake.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from('not an image'),
  });
  await expect(page.getByRole('alert')).toContainText('Choose a JPEG, PNG, WebP, or HEIC');
  await expect(page.getByRole('button', { name: 'Add photos', exact: true })).toBeEnabled();
});
test('decodes HEIC locally through the compatibility worker', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page
    .getByLabel('Choose photos', { exact: true })
    .setInputFiles('tests/fixtures/example.heic');
  await expect(page.getByRole('status')).toContainText('1 photo added', { timeout: 30000 });
  await expect(page.getByRole('button', { name: /Edit example.heic/ })).toBeVisible();
  const downloadEvent = page.waitForEvent('download');
  await page.getByLabel('File type').selectOption('image/jpeg');
  await page.getByRole('button', { name: 'Download collage', exact: true }).click();
  expect((await downloadEvent).suggestedFilename()).toBe('gather-collage.jpg');
  expect(errors).toEqual([]);
});
