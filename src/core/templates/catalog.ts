import type { ImageMask } from '@/types';
import openTemplData from './opentempl.json';

export type Box = [x: number, y: number, width: number, height: number];
type Frame = { box: Box; rotation?: number; mask?: ImageMask; border?: boolean };
type Caption = { box: Box; align?: 'left' | 'right' | 'center'; size?: number };
type Page = { frames: Frame[]; title?: Caption; note?: Caption; rule?: Box };
const frame = (box: Box, extra: Omit<Frame, 'box'> = {}): Frame => ({ box, ...extra });
const caption = (box: Box, align: Caption['align'] = 'left', size = 8): Caption => ({ box, align, size });

const pages = {
  cover: {
    frames: [frame([7, 31, 86, 61])], title: caption([7, 8, 86, 17], 'left', 11),
    note: caption([8, 24, 84, 5]), rule: [7, 28, 86, 0.4],
  },
  diptych: {
    frames: [frame([7, 9, 54, 68]), frame([64, 30, 29, 47])],
    title: caption([7, 80, 86, 11]), note: caption([64, 20, 29, 7], 'right'),
  },
  journal: {
    frames: [frame([6, 7, 88, 37]), frame([6, 48, 51, 32]), frame([60, 48, 34, 32])],
    title: caption([6, 84, 88, 10]), rule: [6, 82, 88, 0.4],
  },
  gallery: {
    frames: [frame([17, 15, 66, 65], { border: true })],
    title: caption([10, 83, 80, 8], 'center', 7), note: caption([10, 91, 80, 5], 'center'),
  },
  still: {
    frames: [frame([0, 0, 100, 70])], title: caption([7, 76, 86, 14], 'left', 11),
    note: caption([7, 91, 86, 5]), rule: [7, 72, 86, 0.4],
  },
  festival: {
    frames: [frame([8, 25, 84, 48]), frame([60, 62, 33, 28], { border: true, rotation: 4 })],
    title: caption([8, 5, 84, 17], 'left', 13), note: caption([8, 81, 48, 10]),
    rule: [8, 94, 84, 0.45],
  },
  strip: {
    frames: [frame([7, 17, 86, 20]), frame([7, 39, 86, 20]), frame([7, 61, 86, 20])],
    title: caption([7, 4, 86, 10], 'center'), note: caption([8, 85, 84, 7], 'center'),
  },
  contact: {
    frames: [18, 41, 64].flatMap((y) => [6, 51].map((x) => frame([x, y, 43, 19], { border: true }))),
    title: caption([6, 5, 88, 10]), note: caption([6, 87, 88, 6], 'right'), rule: [6, 85, 88, 0.35],
  },
  negatives: {
    frames: [9, 36, 63].map((x) => frame([x, 37, 25, 31], { border: true })),
    title: caption([9, 6, 82, 23], 'left', 12),
    note: caption([9, 73, 82, 14]), rule: [9, 33, 79, 0.5],
  },
  overlap: {
    frames: [frame([9, 15, 57, 58], { rotation: -4, border: true }), frame([44, 37, 43, 50], { rotation: 6, border: true })],
    title: caption([8, 88, 84, 8], 'right', 7), note: caption([10, 5, 80, 6]),
  },
  recipe: {
    frames: [frame([48, 12, 47, 61], { mask: 'arch' }), frame([8, 53, 41, 38], { border: true })],
    title: caption([7, 10, 40, 34], 'left', 13), note: caption([52, 77, 40, 13]),
  },
  round: {
    frames: [frame([13, 22, 74, 57], { mask: 'ellipse' })], title: caption([7, 7, 86, 13], 'center', 10),
    note: caption([9, 82, 82, 8], 'center'), rule: [22, 91, 56, 0.5],
  },
  tiles: {
    frames: [23, 57].flatMap((y) => [7, 51].map((x) => frame([x, y, 42, 31]))),
    title: caption([7, 7, 86, 13], 'left', 10), note: caption([7, 91, 86, 6], 'right'),
  },
  mood: {
    frames: [frame([5, 25, 34, 43]), frame([42, 9, 53, 46]), frame([29, 58, 66, 34])],
    title: caption([5, 7, 36, 16], 'left', 11), note: caption([5, 72, 22, 14]),
  },
  bridge: {
    frames: [frame([7, 25, 154, 51]), frame([20, 65, 42, 27], { border: true, rotation: -3 })],
    title: caption([7, 6, 86, 15], 'left', 10), note: caption([66, 81, 28, 11], 'right'),
  },
  continuation: {
    frames: [frame([64, 27, 29, 48]), frame([9, 80, 34, 15])],
    title: caption([7, 6, 86, 15], 'right', 9), note: caption([48, 82, 45, 11], 'right'),
  },
} satisfies Record<string, Page>;

type PageKey = keyof typeof pages;
type Palette = [paper: string, ink: string, accent: string];
type CollectionId = 'editorial' | 'film' | 'cinema' | 'food' | 'fashion' | 'creative';
type TemplateEntry = [name: string, title: string, note: string, pages: PageKey[], palette?: number];
interface Collection {
  id: CollectionId;
  name: string;
  type: 'serif' | 'sans' | 'mono';
  palettes: Palette[];
  photos: number[];
  entries: TemplateEntry[];
}

export const collections: Collection[] = [
  { id: 'editorial', name: 'Editorial', type: 'serif', palettes: [['#eee9dc', '#251f18', '#83503a'], ['#ded9cb', '#222522', '#436455'], ['#f3ecdf', '#202224', '#9b4334']], photos: [0, 1, 2, 5, 7, 12, 13, 15], entries: [
    ['Летний выпуск', 'Estate', 'ПУТЕВЫЕ ЗАМЕТКИ', ['bridge', 'continuation', 'journal', 'diptych', 'gallery']],
    ['Титульная полоса', 'The Journal', 'ФОТОИСТОРИЯ', ['cover']],
    ['Письма с юга', 'Cartoline', 'ОТКРЫТКИ С ПОБЕРЕЖЬЯ', ['gallery', 'diptych', 'journal'], 2],
    ['Предисловие', 'Prologue', 'ПЕРВАЯ ГЛАВА', ['still'], 1],
    ['Поля журнала', 'Margin Notes', 'ЗАМЕТКИ В ДОРОГЕ', ['diptych', 'mood'], 1],
    ['Большой разворот', 'The Coast', 'ВЫПУСК О МОРЕ', ['bridge', 'continuation'], 2],
    ['Досье', 'Selected Works', 'ИЗБРАННОЕ ИЗ АРХИВА', ['tiles', 'contact', 'gallery'], 1],
  ] },
  { id: 'film', name: 'Analog Film', type: 'mono', palettes: [['#1f2020', '#f1ede1', '#d8b579'], ['#ebe2cf', '#21201e', '#794c37'], ['#302820', '#fff0d7', '#f6ad68']], photos: [28, 29, 30, 31, 9, 11, 7, 12], entries: [
    ['Контактный лист', 'CONTACT SHEET', 'ЧЁРНО-БЕЛАЯ ПЛЁНКА', ['contact']],
    ['Полоса негатива', 'NEGATIVE', 'ФРАГМЕНТ С ПЛЁНКИ', ['negatives', 'strip'], 2],
    ['Три экспозиции', 'THREE FRAMES', 'ТРИ КАДРА ПОДРЯД', ['strip'], 1],
    ['Из архива', 'ARCHIVE', 'СЕМЕЙНЫЙ АЛЬБОМ', ['gallery', 'contact'], 1],
    ['Плёночный дневник', 'ROLL NOTES', 'ПОЛЕВЫЕ ЗАПИСИ', ['diptych', 'overlap', 'gallery'], 2],
    ['Двойная рамка', 'HALF FRAME', 'ПОЛУКАДРОВАЯ СЕРИЯ', ['overlap'], 1],
    ['Панорамная плёнка', 'WIDE NEGATIVE', 'ПАНОРАМНЫЙ КАДР', ['bridge', 'continuation', 'negatives']],
  ] },
  { id: 'cinema', name: 'Cinematic', type: 'sans', palettes: [['#131718', '#f0ede5', '#ec885a'], ['#192326', '#e3e8e1', '#adc3a6'], ['#2d151b', '#f9e6d8', '#f0a38b']], photos: [16, 17, 18, 19, 3, 11, 10, 13], entries: [
    ['Ночная смена', 'Night Shift', 'ИСТОРИЯ ПОСЛЕ ЗАКАТА', ['still', 'strip', 'diptych']],
    ['Титульный кадр', 'Opening Shot', 'НАЗВАНИЕ ФИЛЬМА', ['cover'], 1],
    ['Четыре сцены', 'Scene Studies', 'КАДРЫ ИЗ ФИЛЬМА', ['tiles']],
    ['Первый план', 'The Close-Up', 'ПОРТРЕТ ГЕРОЯ', ['diptych'], 2],
    ['Раскадровка', 'Storyboard', 'ПОСЛЕДОВАТЕЛЬНОСТЬ СЦЕН', ['contact', 'contact'], 1],
    ['Длинный план', 'Long Take', 'ОДНА СЦЕНА В ДВИЖЕНИИ', ['bridge', 'continuation', 'strip']],
    ['Постер фильма', 'After Hours', 'НАЗВАНИЕ И ДАТА', ['festival'], 2],
  ] },
  { id: 'food', name: 'Gastronomy', type: 'sans', palettes: [['#a32720', '#fff0d2', '#ffcc83'], ['#ede0c2', '#2d3428', '#7a4936'], ['#263330', '#f4e9cd', '#e8a245']], photos: [20, 21, 22, 23, 8, 10, 14, 15], entries: [
    ['Меню бистро', 'Bistro', 'СЕЗОННОЕ МЕНЮ', ['recipe', 'tiles', 'gallery']],
    ['Блюдо дня', 'Today’s Special', 'ПОДАЁМ СЕГОДНЯ', ['round'], 1],
    ['Три подачи', 'Three Courses', 'ЗАКУСКА · ГОРЯЧЕЕ · ДЕСЕРТ', ['strip'], 2],
    ['Рецепт по шагам', 'The Recipe', 'ИНГРЕДИЕНТЫ И ПРИГОТОВЛЕНИЕ', ['cover', 'contact', 'still'], 1],
    ['Кофейная пауза', 'Coffee Break', 'КОФЕ И ДЕСЕРТ', ['overlap'], 2],
    ['Ужин на двоих', 'Dinner for Two', 'СТОЛИК НА ДВОИХ', ['diptych']],
    ['Праздничный стол', 'The Feast', 'БОЛЬШОЙ УЖИН', ['bridge', 'continuation', 'tiles']],
  ] },
  { id: 'fashion', name: 'Minimal & Fashion', type: 'serif', palettes: [['#e8d7be', '#2b241e', '#8c5338'], ['#f1ece4', '#222221', '#67584c'], ['#342a27', '#ffead2', '#edb78c']], photos: [24, 25, 26, 27, 1, 5, 6, 7], entries: [
    ['Лукбук', 'Silhouette', 'КОЛЛЕКЦИЯ ОДЕЖДЫ', ['diptych', 'gallery', 'mood']],
    ['Предметная съёмка', 'Objects', 'ФОРМЫ И МАТЕРИАЛЫ', ['gallery'], 1],
    ['Палитра ткани', 'Material Notes', 'ТКАНИ И ДЕТАЛИ', ['mood'], 2],
    ['Портрет коллекции', 'The Collection', 'ВЕЩИ ИЗ НОВОЙ СЕРИИ', ['cover', 'recipe'], 1],
    ['Один силуэт', 'Shape Study', 'СИЛУЭТ В ДВИЖЕНИИ', ['still'], 2],
    ['Показ', 'Runway', 'КАДРЫ С ПОКАЗА', ['bridge', 'continuation', 'strip'], 2],
    ['Деталь в фокусе', 'In Detail', 'АКСЕССУАРЫ КРУПНЫМ ПЛАНОМ', ['round', 'diptych']],
  ] },
  { id: 'creative', name: 'Creative Collage', type: 'sans', palettes: [['#edab61', '#281a19', '#7b254c'], ['#c7d2b4', '#283424', '#5d3b31'], ['#e7c8cf', '#3f2331', '#9b3153']], photos: [2, 8, 12, 1, 13, 6, 0, 14], entries: [
    ['Бумажный альбом', 'Paper Days', 'КОЛЛАЖ ИЗ СНИМКОВ', ['overlap', 'mood', 'overlap'], 2],
    ['Афиша', 'Out & About', 'МЕСТО И ДАТА', ['festival']],
    ['Рваный ритм', 'Cut & Paste', 'ЦВЕТ И ФОРМА', ['mood', 'tiles']],
    ['Стикеры', 'Sticker Book', 'ФОТО И АППЛИКАЦИИ', ['recipe', 'overlap'], 1],
    ['Летняя лента', 'Heatwave', 'ОДИН ДЕНЬ В КАДРАХ', ['bridge', 'continuation', 'tiles', 'negatives', 'gallery']],
    ['Почтовая открытка', 'Wish You Were Here', 'ПРИВЕТ ИЗ ПОЕЗДКИ', ['gallery'], 2],
    ['Разноцветный квартет', 'Color Quartet', 'ЧЕТЫРЕ ЦВЕТА', ['tiles'], 1],
  ] },
];

type PatternElement = {
  box: Box;
  rotation?: number;
  opacity?: number;
};
type ArtworkElement = PatternElement & (
  | { kind: 'image'; photo: string; mask?: ImageMask; radius?: number }
  | { kind: 'shape'; shape: 'rect' | 'ellipse'; color: string; radius?: number }
  | { kind: 'text'; text: string; font: string; size: number; weight: number; color: string; align: 'left' | 'center' | 'right'; lineHeight: number; spacing: number; italic?: boolean; outline?: string }
);

interface AdaptedTemplate {
  family: CollectionId;
  name: string;
  sourceId: string;
  sourcePack: string;
  pages: { color: string; elements: ArtworkElement[] }[];
}

export interface DesignTemplate {
  id: string;
  name: string;
  title: string;
  note: string;
  family: CollectionId;
  collection: string;
  photoCount: number;
  seamless: boolean;
  pages: DesignPage[];
  font: string;
  fontWeight: number;
  source?: { id: string; pack: string };
}

interface DesignPage {
  palette: Palette;
  frames: (Frame & { photo: number })[];
  title?: Caption;
  note?: Caption;
  rule?: Box;
  artwork?: ArtworkElement[];
}

function buildTemplate(collection: Collection, entry: TemplateEntry, index: number): DesignTemplate {
  const [name, title, note, keys, palette = 0] = entry;
  let photo = index % collection.photos.length;
  return {
    id: `${collection.id}-${index + 1}`,
    name,
    title,
    note,
    family: collection.id,
    collection: collection.name,
    photoCount: keys.reduce((sum, key) => sum + pages[key].frames.length, 0),
    seamless: keys.includes('bridge'),
    font: collection.type === 'serif' ? 'Georgia' : collection.type === 'mono' ? 'Courier New' : 'Inter',
    fontWeight: collection.type === 'serif' ? 400 : collection.type === 'mono' ? 600 : 800,
    pages: keys.map((key, slideIndex) => ({
      ...pages[key],
      palette: collection.palettes[(palette + (slideIndex > 1 ? slideIndex - 1 : 0)) % collection.palettes.length],
      frames: pages[key].frames.map((item) => {
        const photoIndex = collection.photos[photo % collection.photos.length];
        photo += 1;
        return { ...item, photo: photoIndex };
      }),
    })),
  };
}

const adapted = openTemplData as AdaptedTemplate[];
export const DESIGN_TEMPLATES = collections.flatMap((collection) => {
  const original = collection.entries.map((entry, index) => buildTemplate(collection, entry, index));
  const imported = adapted.filter(({ family }) => family === collection.id).map((entry): DesignTemplate => ({
    id: `ot-${entry.sourceId}`,
    name: entry.name,
    title: entry.name,
    note: 'OpenTempl',
    family: collection.id,
    collection: collection.name,
    photoCount: entry.pages.reduce((total, page) => total + page.elements.filter(({ kind }) => kind === 'image').length, 0),
    seamless: false,
    font: 'Inter',
    fontWeight: 800,
    source: { id: entry.sourceId, pack: entry.sourcePack },
    pages: entry.pages.map((page) => ({ palette: [page.color, '#ffffff', '#ffffff'], frames: [], artwork: page.elements })),
  }));
  return [...original, ...imported];
});

const featuredIds = ['editorial-1', 'film-1', 'cinema-1', 'ot-food-menu-noodle-bar', 'fashion-1', 'ot-collage-travel-journal'];
export const FEATURED_TEMPLATES = featuredIds.map((id) => DESIGN_TEMPLATES.find((template) => template.id === id)!);
