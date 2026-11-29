import type { Format, Layer } from '@/types';
import { id } from '@/lib/nano';
import type { Box, DesignTemplate } from './catalog';

export function templateSlides(template: DesignTemplate, format: Format): { color: string; layers: Layer[] }[] {
  const { width, height } = format;
  const unit = Math.min(width, height) / 100;
  const geometry = ([x, y, w, h]: Box, name: string) => ({
    id: id(), name, x: x * width / 100, y: y * height / 100,
    width: w * width / 100, height: h * height / 100,
    rotation: 0, opacity: 1, visible: true, locked: false,
  });
  return template.pages.map((page, index) => {
    const [color, ink, accent] = page.palette;
    if (page.artwork) {
      const layers = page.artwork.map((item, position): Layer => {
        const name = item.kind === 'image' ? `Фото ${position + 1}` : item.kind === 'text' ? 'Текст' : 'Фигура';
        const base = { ...geometry(item.box, name), rotation: item.rotation ?? 0, opacity: item.opacity ?? 1 };
        if (item.kind === 'image') {
          return { ...base, kind: 'image', locked: true, assetId: null, mask: item.mask, cornerRadius: (item.radius ?? 0) * unit, cropOffsetX: 0, cropOffsetY: 0, cropScale: 1 };
        }
        if (item.kind === 'shape') {
          return { ...base, kind: 'shape', shape: item.shape, fill: item.color, cornerRadius: (item.radius ?? 0) * unit, stroke: 'transparent', strokeWidth: 0 };
        }
        return {
          ...base, kind: 'text', text: item.text, fontFamily: item.font, fontSize: item.size * unit, fontWeight: item.weight,
          fill: item.color, align: item.align, italic: item.italic ?? false, lineHeight: item.lineHeight,
          letterSpacing: item.spacing * unit, autoFit: true, stroke: item.outline, strokeWidth: item.outline ? unit * .2 : undefined,
        };
      });
      return { color, layers };
    }
    const layers: Layer[] = page.frames.map((item, position) => ({
      ...geometry(item.box, `Фото ${position + 1}`), kind: 'image', assetId: null,
      rotation: item.rotation ?? 0, mask: item.mask, cornerRadius: 0, locked: true,
      stroke: item.border ? ink : undefined, strokeWidth: item.border ? unit * 0.7 : undefined,
      cropOffsetX: 0, cropOffsetY: 0, cropScale: 1,
    }));
    if (page.rule) {
      layers.push({ ...geometry(page.rule, 'Линия'), kind: 'shape', shape: 'rect', fill: accent, stroke: 'transparent', strokeWidth: 0, cornerRadius: 0 });
    }
    if (page.title) {
      layers.push({
        ...geometry(page.title.box, 'Заголовок'), kind: 'text', text: index === 0 ? template.title : `${template.title} / ${index + 1}`,
        fontFamily: template.font, fontSize: unit * (page.title.size ?? 8), fontWeight: template.fontWeight, italic: false,
        fill: ink, align: page.title.align ?? 'left', letterSpacing: 0, lineHeight: 1.03, autoFit: true,
      });
    }
    if (page.note) {
      layers.push({
        ...geometry(page.note.box, 'Подпись'), kind: 'text', text: template.note,
        fontFamily: 'Inter', fontSize: unit * 2.8, fontWeight: 650, italic: false,
        fill: accent, align: page.note.align ?? 'left', letterSpacing: unit * 0.12, lineHeight: 1.1, autoFit: true,
      });
    }
    return { color, layers };
  });
}
