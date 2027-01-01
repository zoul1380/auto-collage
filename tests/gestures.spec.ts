import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function prepare(page: Page) {
  await page.goto('/');
  const image = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1200;
    c.height = 300;
    const ctx = c.getContext('2d')!;
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = `hsl(${i * 30},60%,50%)`;
      ctx.fillRect(i * 100, 0, 100, 300);
    }
    return c.toDataURL().split(',')[1];
  });
  await page.getByLabel('Choose photos', { exact: true }).setInputFiles(
    ['first', 'second', 'third'].map((name) => ({
      name: `${name}.png`,
      mimeType: 'image/png',
      buffer: Buffer.from(image, 'base64'),
    })),
  );
  await expect(page.getByRole('status')).toContainText('3 photos added');
  await page.getByRole('button', { name: 'Grid', exact: true }).click();
  return image;
}

test('animated previews hide the stationary selection outline during playback', async ({
  page,
}) => {
  await prepare(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('Animated').click();
  await button('Drift').click();
  const frame = button('Reframe first.png, photo 1');
  await frame.click();
  await expect(frame).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.frame-selected')).toHaveCount(0);
  await button('Pause preview').click();
  await expect(page.locator('.frame-selected')).toHaveCount(1);
  await button('Play preview').click();
  await expect(page.locator('.frame-selected')).toHaveCount(0);
});

test('custom paper previews, cancels and applies as one undo step', async ({ page }) => {
  await prepare(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const picker = button('Custom paper color');
  const hex = page.getByRole('textbox', { name: 'Hex' });
  const background = () =>
    page
      .locator('canvas')
      .evaluate((canvas: HTMLCanvasElement) =>
        Array.from(canvas.getContext('2d')!.getImageData(1, 1, 1, 1).data.slice(0, 3)),
      );
  await button('Themes').click();
  await button('Midnight').click();
  await picker.click();
  // Dragging beyond the picker should reach the edge color, not dismiss the dialog.
  const area = (await page.locator('.react-colorful__saturation').boundingBox())!;
  await page.mouse.move(area.x + 10, area.y + 8);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width + 65, area.y + 31, { steps: 6 });
  await page.mouse.up();
  await expect(hex).toBeVisible();
  await page.mouse.click(4, 4);
  await expect(hex).toBeHidden();
  await picker.click();
  await hex.fill('xyz');
  await expect(button('Apply')).toBeDisabled();
  await hex.fill('#3e8');
  await expect.poll(background).toEqual([51, 238, 136]);
  await page.keyboard.press('Escape');
  await expect(button('Oat paper')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(background).not.toEqual([51, 238, 136]);
  await picker.click();
  await hex.fill('5599BB');
  await hex.fill('#193c45');
  await button('Apply').click();
  await expect(picker).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(background).toEqual([25, 60, 69]);
  await button('Undo').click();
  await expect(button('Oat paper')).toHaveAttribute('aria-pressed', 'true');
  await button('Redo').click();
  await expect.poll(background).toEqual([25, 60, 69]);
  await picker.click();
  await expect(hex).toHaveValue('#193c45');
  await button('Cancel').click();
  await button('Sage paper').click();
  await expect(picker).toHaveAttribute('aria-pressed', 'false');
});

test('starring a highlight keeps tray order, follows the layout and supports undo', async ({
  page,
}) => {
  await prepare(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const feature = page.locator('.crop-drag-surface').first();
  await button('Highlights').click();
  await button('Cover').click();
  await expect(button('Highlight first.png, photo 1')).toHaveAttribute('aria-pressed', 'true');
  await button('Highlight third.png, photo 3').click();
  await expect(feature).toHaveAccessibleName('Reframe third.png, photo 3');
  await expect(page.locator('.photo-select').first()).toHaveAccessibleName(
    'Edit first.png, photo 01',
  );
  await button('Undo').click();
  await expect(feature).toHaveAccessibleName('Reframe first.png, photo 1');
  await button('Redo').click();
  await button('Halo').click();
  await expect(feature).toHaveAccessibleName('Reframe third.png, photo 3');
  await button('Originals').click();
  await button('Grid').click();
  await expect(feature).toHaveAccessibleName('Reframe first.png, photo 1');
  await expect(page.locator('.highlight-photo')).toHaveCount(0);
  await button('Highlights').click();
  await button('Folio').click();
  await expect(button('Highlight third.png, photo 3')).toHaveAttribute('aria-pressed', 'true');
  await button('Remove third.png').click();
  await expect(button('Highlight first.png, photo 1')).toHaveAttribute('aria-pressed', 'true');
  await button('Undo').click();
  await expect(feature).toHaveAccessibleName('Reframe third.png, photo 3');
});

test('interlocking frames select the visible photo and undo restores its collection', async ({
  page,
}) => {
  await prepare(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('New styles').click();
  await button('Slant').click();
  const second = button('Reframe second.png, photo 2');
  await second.scrollIntoViewIfNeeded();
  const bounds = (await second.boundingBox())!;
  // The top-left corner of the second bounding box belongs to the first slanted panel.
  await page.mouse.click(bounds.x + bounds.width * 0.06, bounds.y + bounds.height * 0.12);
  await expect(button('Reframe first.png, photo 1')).toHaveAttribute('aria-pressed', 'true');
  await button('Undo').click();
  await expect(button('Grid')).toHaveAttribute('aria-pressed', 'true');
  await button('Redo').click();
  await expect(button('Slant')).toHaveAttribute('aria-pressed', 'true');
});

test('drag preview follows the pointer, opens a slot, and cancels cleanly', async ({ page }) => {
  await prepare(page);
  const handle = page.getByRole('button', { name: 'Drag to reorder first.png', exact: true });
  await handle.scrollIntoViewIfNeeded();
  const start = await handle.boundingBox();
  const end = await page
    .getByRole('button', { name: 'Edit second.png, photo 02', exact: true })
    .boundingBox();
  if (!start || !end) throw new Error('Photo controls are missing.');
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2 + 2, start.y + start.height / 2);
  await expect(page.locator('.photo-drag-preview')).toHaveCount(0);
  await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 8 });
  await expect(page.locator('.photo-drag-preview')).toBeVisible();
  await expect
    .poll(() =>
      page.locator('.photo-card.is-dragging').evaluate((card: HTMLElement) => card.style.transform),
    )
    .not.toBe('');
  const pose = await page
    .locator('.photo-drag-preview')
    .evaluate((node: HTMLElement) => node.style.transform);
  await page.mouse.move(end.x + end.width / 2 + 10, end.y + end.height / 2 + 5);
  await expect
    .poll(() =>
      page.locator('.photo-drag-preview').evaluate((node: HTMLElement) => node.style.transform),
    )
    .not.toBe(pose);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(page.locator('.photo-drag-preview')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Edit first.png, photo 01', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Scrapbook', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('holding a drag near the tray edge keeps scrolling without more pointer moves', async ({
  page,
}, testInfo) => {
  const image = await prepare(page);
  await page.getByLabel('Choose photos', { exact: true }).setInputFiles(
    Array.from({ length: 12 }, (_, i) => ({
      name: `extra-${i}.png`,
      mimeType: 'image/png',
      buffer: Buffer.from(image, 'base64'),
    })),
  );
  await expect(page.getByRole('status')).toContainText('12 photos added');
  const handle = page.getByRole('button', { name: 'Drag to reorder first.png', exact: true });
  await handle.scrollIntoViewIfNeeded();
  const start = await handle.boundingBox(),
    tray = await page.locator('.photo-list').boundingBox();
  if (!start || !tray) throw new Error('Photo tray is missing.');
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  const mobile = testInfo.project.name === 'mobile';
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  await page.mouse.move(
    mobile ? Math.min(tray.x + tray.width, viewport.width) - 8 : tray.x + tray.width / 2,
    mobile ? tray.y + tray.height / 2 : Math.min(tray.y + tray.height, viewport.height) - 8,
    { steps: 8 },
  );
  await expect
    .poll(() =>
      page
        .locator('.photo-list')
        .evaluate((list, horizontal) => (horizontal ? list.scrollLeft : list.scrollTop), mobile),
    )
    .toBeGreaterThan(60);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(page.locator('.photo-drag-preview')).toHaveCount(0);
});

test('thumbnail drag-and-drop rearranges the collage and can be undone', async ({ page }) => {
  await prepare(page);
  await page
    .getByRole('button', { name: 'Edit first.png, photo 01', exact: true })
    .dragTo(page.getByRole('button', { name: 'Edit third.png, photo 03', exact: true }));
  await expect(
    page.getByRole('button', { name: 'Edit first.png, photo 03', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Photo moved to position 3');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Edit first.png, photo 01', exact: true }),
  ).toBeVisible();
});
test('photo zoom previews live, commits once, stays per-photo, and resets', async ({ page }) => {
  await prepare(page);
  await page.getByRole('button', { name: 'Edit first.png, photo 01', exact: true }).click();
  const slider = page.getByRole('slider', { name: 'Zoom', exact: true });
  await expect(slider).toHaveValue('100');
  const before = await page.locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await slider.scrollIntoViewIfNeeded();
  const box = await slider.boundingBox();
  if (!box) throw new Error('Zoom control is missing.');
  await page.mouse.move(box.x + 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(slider).not.toHaveValue('100');
  const zoom = await slider.inputValue();
  await expect
    .poll(() => page.locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL()))
    .not.toBe(before);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(slider).toHaveValue('100');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(slider).toHaveValue(zoom);
  await page.getByRole('button', { name: 'Edit second.png, photo 02', exact: true }).click();
  await expect(slider).toHaveValue('100');
  await page.getByRole('button', { name: 'Edit first.png, photo 01', exact: true }).click();
  await expect(slider).toHaveValue(zoom);
  await page.getByRole('button', { name: 'Zoom photo in', exact: true }).click();
  await expect(slider).toHaveValue(String(Math.min(400, Number(zoom) + 10)));
  await page.getByRole('button', { name: 'Reset framing', exact: true }).click();
  await expect(slider).toHaveValue('100');
});

test('grip reorders with pointer capture, and dropping outside cancels', async ({ page }) => {
  await prepare(page);
  const handle = page.getByRole('button', { name: 'Drag to reorder first.png', exact: true });
  await handle.scrollIntoViewIfNeeded();
  const source = await handle.boundingBox();
  const target = await page
    .getByRole('button', { name: 'Edit second.png, photo 02', exact: true })
    .boundingBox();
  if (!source || !target) throw new Error('Photo controls are missing.');
  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(
    page.getByRole('button', { name: 'Edit first.png, photo 02', exact: true }),
  ).toBeVisible();
  const newSource = await handle.boundingBox();
  if (!newSource) throw new Error('Reorder grip is missing.');
  await page.mouse.move(newSource.x + 10, newSource.y + 10);
  await page.mouse.down();
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await expect(
    page.getByRole('button', { name: 'Edit first.png, photo 02', exact: true }),
  ).toBeVisible();
});

test('dragging inside a frame pans the image, clamps the crop, and uses one undo step', async ({
  page,
}) => {
  await prepare(page);
  const surface = page.getByRole('button', { name: 'Reframe first.png, photo 1', exact: true });
  await surface.scrollIntoViewIfNeeded();
  const box = await surface.boundingBox();
  if (!box) throw new Error('Frame surface is missing.');
  const before = await page.locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 55, y + 8, { steps: 12 });
  await page.mouse.up();
  const focus = page.getByRole('slider', { name: 'Horizontal focus', exact: true });
  await expect(focus).not.toHaveValue('0.5');
  // Opening the photo controls must not shift the canvas under a captured pointer.
  const afterDrag = await surface.boundingBox();
  expect(afterDrag?.y).toBeCloseTo(box.y, 0);
  await expect
    .poll(async () => page.locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL()))
    .not.toBe(before);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(focus).toHaveValue('0.5');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(focus).not.toHaveValue('0.5');
  await surface.focus();
  for (let i = 0; i < 30; i++) await page.keyboard.press('Shift+ArrowRight');
  await expect(focus).toHaveValue('0');
});

test('Escape cancels a framing gesture without changing its undo history', async ({ page }) => {
  await prepare(page);
  const surface = page.getByRole('button', { name: 'Reframe first.png, photo 1', exact: true });
  await surface.scrollIntoViewIfNeeded();
  const box = await surface.boundingBox();
  if (!box) throw new Error('Frame surface is missing.');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2, { steps: 6 });
  await expect(page.getByRole('slider', { name: 'Horizontal focus', exact: true })).not.toHaveValue(
    '0.5',
  );
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(page.getByRole('slider', { name: 'Horizontal focus', exact: true })).toHaveValue(
    '0.5',
  );
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Scrapbook', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('touch gestures reframe and reorder photos', async ({ page, browserName }, testInfo) => {
  test.skip(
    browserName !== 'chromium' || testInfo.project.name !== 'mobile',
    'Native touch is exercised in the mobile Chromium project.',
  );
  await prepare(page);
  const surface = page.getByRole('button', { name: 'Reframe first.png, photo 1', exact: true });
  await surface.scrollIntoViewIfNeeded();
  const box = await surface.boundingBox();
  if (!box) throw new Error('Frame surface is missing.');
  const session = await page.context().newCDPSession(page);
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: point.x + 35, y: point.y }],
  });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.getByRole('slider', { name: 'Horizontal focus', exact: true })).not.toHaveValue(
    '0.5',
  );
  const handle = page.getByRole('button', { name: 'Drag to reorder first.png', exact: true });
  await handle.scrollIntoViewIfNeeded();
  const start = await handle.boundingBox();
  const end = await page
    .getByRole('button', { name: 'Edit second.png, photo 02', exact: true })
    .boundingBox();
  if (!start || !end) throw new Error('Photo reorder controls are missing.');
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: start.x + start.width / 2, y: start.y + start.height / 2 }],
  });
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: end.x + end.width / 2, y: end.y + end.height / 2 }],
  });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(
    page.getByRole('button', { name: 'Edit first.png, photo 02', exact: true }),
  ).toBeVisible();
  await session.detach();
});
