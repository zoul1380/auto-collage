import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { collageStyles } from '../src/styles/registry';

for (const { name: style, collection } of collageStyles) {
  if (style === 'Scrapbook') continue;
  test(`${style} renders, keeps photo edits, and exports`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    const image = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 600;
      const ctx = canvas.getContext('2d')!;
      const gradient = ctx.createLinearGradient(0, 0, 900, 600);
      gradient.addColorStop(0, '#c47740');
      gradient.addColorStop(1, '#456d6b');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 900, 600);
      return canvas.toDataURL().split(',')[1];
    });
    await page.getByLabel('Choose photos', { exact: true }).setInputFiles(
      Array.from({ length: 5 }, (_, i) => ({
        name: `moment-${i}.png`,
        mimeType: 'image/png',
        buffer: Buffer.from(image, 'base64'),
      })),
    );
    await expect(page.getByRole('status')).toContainText('5 photos added');
    const original = await page
      .locator('canvas')
      .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
    await page.getByRole('button', { name: collection, exact: true }).click();
    await page.getByRole('button', { name: style, exact: true }).click();
    await expect(page.getByRole('button', { name: style, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    if (collection === 'Highlights') {
      for (const paper of ['Forest paper', 'Blue paper']) {
        const swatch = page.getByRole('button', { name: paper, exact: true });
        await swatch.click();
        const color = await swatch.evaluate((button) => getComputedStyle(button).backgroundColor);
        // Sample the exposed top margin. Allow individual dots, lines and paper grain.
        await expect
          .poll(() =>
            page.locator('canvas').evaluate((canvas: HTMLCanvasElement, expected) => {
              const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, 1).data;
              let matches = 0;
              for (let i = 0; i < pixels.length; i += 4) {
                if (`rgb(${pixels[i]}, ${pixels[i + 1]}, ${pixels[i + 2]})` === expected) matches++;
              }
              return matches / canvas.width;
            }, color),
          )
          .toBeGreaterThan(0.5);
      }
    }
    await expect
      .poll(() =>
        page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()),
      )
      .not.toEqual(original);
    await page.getByRole('button', { name: 'Reframe moment-0.png, photo 1', exact: true }).click();
    await page.getByRole('button', { name: 'Zoom photo in', exact: true }).click();
    await expect(page.getByRole('slider', { name: 'Zoom', exact: true })).toHaveValue('110');
    await page.getByRole('button', { name: 'Originals', exact: true }).click();
    await page.getByRole('button', { name: 'Scrapbook', exact: true }).click();
    await expect(page.getByRole('slider', { name: 'Zoom', exact: true })).toHaveValue('110');
    await page.getByRole('button', { name: collection, exact: true }).click();
    await page.getByRole('button', { name: style, exact: true }).click();
    const downloaded = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download collage', exact: true }).click();
    expect((await downloaded).suggestedFilename()).toBe('gather-collage.png');
    expect(errors).toEqual([]);
    const accessibility = await new AxeBuilder({ page }).analyze();
    expect(
      accessibility.violations
        .filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))
        .map((v) => ({ id: v.id, targets: v.nodes.map((node) => node.target) })),
    ).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}
