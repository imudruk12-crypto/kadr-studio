import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, ChevronDown, Loader2, Search } from 'lucide-react';
import type { Format } from '@/types';
import { resolveFontFamily } from '@/render/fonts/families';
import { FORMATS } from '@/lib/format';
import { collections, DESIGN_TEMPLATES, FEATURED_TEMPLATES, type DesignTemplate } from '@/core/templates/catalog';
import './design-library.css';

const FIRST_PAGE = 6;
const ranked = [...FEATURED_TEMPLATES, ...DESIGN_TEMPLATES.filter((template) => !FEATURED_TEMPLATES.includes(template))];
const formatLabels = ['Портрет 4:5', 'Квадрат 1:1', 'Сторис 9:16', 'Широкий 1.91:1', 'TikTok 9:16', 'Pinterest 2:3'];
const boxStyle = ([x, y, width, height]: [number, number, number, number], column: number, count: number): CSSProperties => ({
  left: `${(column * 100 + x) / count}%`, top: `${y}%`, width: `${width / count}%`, height: `${height}%`,
});

function Preview({ template, format }: { template: DesignTemplate; format: Format }) {
  const visible = template.pages.slice(0, 3);
  const count = visible.length;
  const ratio = (format.width / format.height) * count;
  return (
    <span className="kadr-preview" aria-hidden style={{ '--preview-ratio': ratio, fontFamily: resolveFontFamily(template.font), fontWeight: template.fontWeight } as CSSProperties}>
      {visible.map((page, index) => <span className="kadr-preview-paper" key={index} style={{ left: `${index / count * 100}%`, width: `${100 / count}%`, backgroundColor: page.palette[0] }} />)}
      {visible.map((page, index) => (
        <span key={index} className="kadr-preview-page">
          {page.artwork?.map((item, layerIndex) => {
            const style = {
              ...boxStyle(item.box, index, count),
              opacity: item.opacity ?? 1,
              transform: item.rotation ? `rotate(${item.rotation}deg)` : undefined,
            };
            if (item.kind === 'image') {
              return <img loading="lazy" key={layerIndex} alt="" className="kadr-preview-photo" data-mask={item.mask} src={`${import.meta.env.BASE_URL}template-photos/${item.photo}.webp`} style={style} />;
            }
            if (item.kind === 'shape') {
              return <span key={layerIndex} className="kadr-preview-rule" style={{ ...style, backgroundColor: item.color, borderRadius: item.shape === 'ellipse' ? '50%' : (item.radius ?? 0) / count + 'cqw' }} />;
            }
            return <span key={layerIndex} className="kadr-preview-title" style={{
              ...style, color: item.color, textAlign: item.align, fontFamily: resolveFontFamily(item.font), fontWeight: item.weight, lineHeight: item.lineHeight,
              fontSize: `${Math.min(1, format.height / format.width) * item.size / count}cqw`, fontStyle: item.italic ? 'italic' : 'normal',
              letterSpacing: `${item.spacing / count}cqw`, whiteSpace: 'pre-line',
            }}>{item.text}</span>;
          })}
          {page.frames.map((frame, slot) => (
            <img loading="lazy" key={slot} alt="" className="kadr-preview-photo"
              src={`${import.meta.env.BASE_URL}template-photos/${frame.photo}.webp`}
              data-mask={frame.mask}
              style={{ ...boxStyle(frame.box, index, count), transform: frame.rotation ? `rotate(${frame.rotation}deg)` : undefined, border: frame.border ? `1px solid ${page.palette[1]}` : undefined }}
            />
          ))}
          {page.rule && <span className="kadr-preview-rule" style={{ ...boxStyle(page.rule, index, count), backgroundColor: page.palette[2] }} />}
          {page.title && <span className="kadr-preview-title" style={{ ...boxStyle(page.title.box, index, count), color: page.palette[1], textAlign: page.title.align, fontSize: `${Math.min(page.title.size ?? 8, page.title.box[2] * 1.65 / (template.title.length + (index ? 4 : 0))) / count}cqw` }}>{index === 0 ? template.title : `${template.title} / ${index + 1}`}</span>}
          {page.note && <span className="kadr-preview-note" style={{ ...boxStyle(page.note.box, index, count), color: page.palette[2], textAlign: page.note.align, fontSize: `${2.8 / count}cqw` }}>{template.note}</span>}
        </span>
      ))}
      {visible.slice(1).map((_, index) => <span className="kadr-preview-seam" key={index} style={{ left: `${(index + 1) / count * 100}%` }} />)}
    </span>
  );
}

function numberLabel(value: number, forms: [string, string, string]) {
  const lastDigit = value % 10;
  const teens = value % 100 >= 11 && value % 100 <= 14;
  const index = teens ? 2 : lastDigit === 1 ? 0 : lastDigit >= 2 && lastDigit <= 4 ? 1 : 2;
  return `${value} ${forms[index]}`;
}

interface DesignLibraryProps {
  format: Format;
  onFormatChange: (format: Format) => void;
  busy: boolean;
  pendingId: string | null;
  onPick: (template: DesignTemplate) => void;
}

export function DesignLibrary({ format, onFormatChange, pendingId, busy, onPick }: DesignLibraryProps) {
  const [family, setFamily] = useState('all');
  const [query, setQuery] = useState('');
  const [photos, setPhotos] = useState(0);
  const [limit, setLimit] = useState(FIRST_PAGE);
  const term = query.trim().toLocaleLowerCase('ru');

  const results = ranked.filter((template) => {
    if (family !== 'all' && template.family !== family) return false;
    if (photos === 1 && template.photoCount > 3) return false;
    if (photos === 2 && (template.photoCount < 4 || template.photoCount > 7)) return false;
    if (photos === 3 && template.photoCount < 8) return false;
    return !term || `${template.name} ${template.title} ${template.collection} ${template.note}`.toLocaleLowerCase('ru').includes(term);
  });
  const filtered = family !== 'all' || term || photos !== 0;
  const matches = filtered ? results : results.slice(0, limit);

  return (
    <section className="kadr-library" aria-labelledby="kadr-library-title" lang="ru">
      <div className="kadr-library-intro">
        <div>
          <h1 id="kadr-library-title">Шаблоны коллажей</h1>
          <p>{DESIGN_TEMPLATES.length} шаблонов для фотоисторий и бесшовных каруселей.</p>
        </div>
        <div className="kadr-library-controls">
          <label className="kadr-filter kadr-search">
            <Search size={16} aria-hidden />
            <input type="search" aria-label="Поиск шаблонов" placeholder="Поиск шаблонов" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <label className="kadr-filter kadr-select">
            <select aria-label="Формат шаблона" value={format.name} onChange={(event) => {
              const next = FORMATS.find((item) => item.name === event.target.value);
              if (next) onFormatChange(next);
            }}>
              {FORMATS.map((item, index) => <option key={item.name} value={item.name}>{formatLabels[index] ?? item.name}</option>)}
            </select>
            <ChevronDown size={13} aria-hidden />
          </label>
          <label className="kadr-filter kadr-select">
            <select aria-label="Количество фотографий" value={photos} onChange={(event) => setPhotos(Number(event.target.value))}>
              <option value={0}>Любое число фото</option>
              <option value={1}>1–3 фото</option>
              <option value={2}>4–7 фото</option>
              <option value={3}>8+ фото</option>
            </select>
            <ChevronDown size={13} aria-hidden />
          </label>
        </div>
      </div>

      <div className="kadr-families" role="group" aria-label="Коллекции">
        <button type="button" aria-pressed={family === 'all'} onClick={() => setFamily('all')}>Все</button>
        {collections.map((entry) => <button type="button" key={entry.id} aria-pressed={family === entry.id} onClick={() => setFamily(entry.id)}>{entry.name}</button>)}
      </div>
      {matches.length ? (
        <ul className="kadr-templates">
          {matches.map((template) => (
            <li key={template.id}>
              <button type="button" className="kadr-card" disabled={busy} aria-busy={pendingId === template.id} onClick={() => onPick(template)}>
                <span className="kadr-card-image" data-family={template.family}>
                  <Preview template={template} format={format} />
                  <span className="kadr-card-count">{numberLabel(template.pages.length, ['слайд', 'слайда', 'слайдов'])}</span>
                  {pendingId === template.id && <Loader2 className="kadr-card-loading animate-spin" size={26} aria-hidden />}
                </span>
                <span className="kadr-card-details">
                  <span className="kadr-card-name">{template.name}</span>
                  <ArrowUpRight className="kadr-card-arrow" size={17} aria-hidden />
                  <span className="kadr-card-meta">{template.collection} · {template.photoCount} фото{template.seamless ? ' · Без швов' : ''}{template.source ? ' · OpenTempl' : ''}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="kadr-no-results" role="status">Шаблоны по этим условиям не найдены.</p>}
      <p className="kadr-library-credit">Часть макетов адаптирована из <a href="https://github.com/noah-thing/opentempl" target="_blank" rel="noreferrer">OpenTempl</a> (<a href={`${import.meta.env.BASE_URL}licenses/OpenTempl-MIT.txt`} target="_blank" rel="noreferrer">MIT</a>).</p>
      {!filtered && matches.length < results.length && (
        <button className="kadr-show-more" type="button" onClick={() => setLimit(results.length)}>
          Показать все {results.length} шаблонов <ChevronDown size={15} aria-hidden />
        </button>
      )}
    </section>
  );
}
