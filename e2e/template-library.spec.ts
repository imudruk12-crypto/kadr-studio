import { readFile } from 'node:fs/promises';
import { BlobReader, BlobWriter, ZipReader } from '@zip.js/zip.js';
import { expect, test } from './fixtures/test';

test('all six collections include ten designs and identify their OpenTempl adaptations', async ({ page }) => {
  await page.goto('/');
  const library = page.getByRole('region', { name: 'Шаблоны коллажей' });
  await library.getByRole('button', { name: 'Показать все 60 шаблонов' }).click();
  await expect(library.locator('.kadr-card')).toHaveCount(60);
  for (const name of ['Editorial', 'Analog Film', 'Cinematic', 'Gastronomy', 'Minimal & Fashion', 'Creative Collage']) {
    await library.getByRole('button', { name, exact: true }).click();
    await expect(library.locator('.kadr-card')).toHaveCount(10);
    await expect(library.locator('.kadr-card').filter({ hasText: /· OpenTempl/ })).toHaveCount(3);
  }
  await library.getByRole('button', { name: 'Gastronomy', exact: true }).click();
  await library.getByRole('searchbox').fill('Лапшичная');
  await expect(library.locator('.kadr-card')).toHaveCount(1);
  await library.getByLabel('Количество фотографий').selectOption('3');
  await expect(library.getByRole('status')).toHaveText('Шаблоны по этим условиям не найдены.');
});

test('an adapted layout saves editable layers and honors the chosen format', async ({ page }) => {
  await page.goto('/');
  const library = page.getByRole('region', { name: 'Шаблоны коллажей' });
  await library.getByLabel('Формат шаблона').selectOption('IG Square');
  await library.getByRole('button', { name: /Лапшичная/ }).click();
  await expect(page.getByLabel('Project name')).toHaveValue('Лапшичная');
  await page.reload();
  await page.getByRole('button', { name: 'Open Лапшичная' }).click();
  await expect(page.getByTitle('Zoom out')).toBeVisible();
  await expect(page.getByLabel('Canvas format')).toHaveValue('IG Square');
  const saved = await page.evaluate(async () => {
    const path = '/src/store/editor.ts';
    const { useEditor } = await import(path) as typeof import('../src/store/editor');
    const { doc } = useEditor.getState();
    return { slides: doc.slideOrder.length, layers: Object.values(doc.layers) };
  });
  expect(saved.slides).toBe(2);
  expect(saved.layers).toEqual(expect.arrayContaining([
    expect.objectContaining({ kind: 'image', assetId: null }),
    expect.objectContaining({ kind: 'shape' }),
    expect.objectContaining({ kind: 'text', text: 'Slurp', locked: false }),
  ]));
});

test('a photo in a seamless template reaches both exported slides', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Летний выпуск/ }).click();
  await expect(page.getByLabel('Project name')).toHaveValue('Летний выпуск');
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 500;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#176f45';
    ctx.fillRect(0, 0, 1200, 500);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await page.locator('input[type=file]').setInputFiles({ name: 'Seam.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await expect(page.getByAltText('Seam.png')).toBeVisible();
  await page.evaluate(async () => {
    const editorPath = '/src/store/editor.ts';
    const assetPath = '/src/store/assets.ts';
    const { useEditor } = await import(editorPath) as typeof import('../src/store/editor');
    const { useAssets } = await import(assetPath) as typeof import('../src/store/assets');
    const { doc, assignPhoto } = useEditor.getState();
    const frame = Object.values(doc.layers).find((layer) => layer.kind === 'image' && layer.x + layer.width > doc.format.width)!;
    assignPhoto(frame.id, useAssets.getState().assets[0].id);
  });

  await page.getByRole('button', { name: 'Export Carousel', exact: true }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('dialog', { name: 'Export', exact: true }).getByRole('button', { name: 'Export carousel', exact: true }).click();
  const download = await downloadPromise;
  expect(await download.failure()).toBeNull();
  const file = await readFile((await download.path())!);
  const reader = new ZipReader(new BlobReader(new Blob([new Uint8Array(file)])));
  try {
    const entries = await reader.getEntries();
    expect(entries.map(({ filename }) => filename)).toEqual(['01.png', '02.png', '03.png', '04.png', '05.png']);
    for (const [index, entry] of entries.slice(0, 2).entries()) {
      if (entry.directory) throw new Error('Expected an exported slide');
      const blob = await entry.getData(new BlobWriter());
      const bytes = [...new Uint8Array(await blob.arrayBuffer())];
      const pixel = await page.evaluate(async ({ bytes, index }) => {
        const image = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
        const canvas = new OffscreenCanvas(1, 1);
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(image, index === 0 ? image.width - 1 : 0, Math.floor(image.height / 2), 1, 1, 0, 0, 1, 1);
        image.close();
        return [...ctx.getImageData(0, 0, 1, 1).data];
      }, { bytes, index });
      expect(pixel).toEqual([23, 111, 69, 255]);
    }
  } finally {
    await reader.close();
  }
});
