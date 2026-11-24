import { useRef, useState, type DragEvent } from 'react';
import { IconImage } from '../components/icons';
import { toast } from '../components/Layout';
import { ACCENTS, CURRENCIES, type DocState, type Template } from './model';

const TEMPLATES: { id: Template; label: string }[] = [
  { id: 'modern', label: 'Modern' },
  { id: 'classic', label: 'Classic' },
  { id: 'minimal', label: 'Minimal' },
];

/** Downscale uploaded logos so drafts stay small enough for browser storage. */
function readLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, 480 / img.width, 240 / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function LogoDrop({ logo, onChange }: { logo: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const take = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('Please choose an image file (PNG, JPG or SVG).');
    try { onChange(await readLogo(file)); } catch { toast('Could not read that image.'); }
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files[0]); };
  return (
    <div
      className={`logo-drop ${drag ? 'drag' : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => input.current?.click()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
    >
      <div className="thumb">{logo ? <img src={logo} alt="Your logo" /> : <IconImage />}</div>
      <div>
        <strong>{logo ? 'Change logo' : 'Upload your logo'}</strong>
        <small>Drag & drop or click · PNG, JPG, SVG</small>
      </div>
      {logo && (
        <button type="button" className="btn btn-quiet btn-sm remove" onClick={(e) => { e.stopPropagation(); onChange(''); }}>
          Remove
        </button>
      )}
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
}

type Design = Pick<DocState, 'template' | 'accent' | 'currency' | 'paper'>;

/** Template, accent colour, currency and paper size — shared by every document tool. */
export function DesignFields({ value, onChange }: { value: Design; onChange: (patch: Partial<Design>) => void }) {
  return (
    <>
      <div className="templates" role="group" aria-label="Template">
        {TEMPLATES.map((tp) => (
          <button key={tp.id} type="button" className="tpl" aria-pressed={value.template === tp.id} onClick={() => onChange({ template: tp.id })} style={{ ['--tpl-accent' as string]: value.accent }}>
            <span className="art">
              {tp.id === 'modern' && <><i className="c" style={{ height: 16 }} /><i /><i style={{ width: '60%' }} /></>}
              {tp.id === 'classic' && <><i style={{ width: '50%' }} /><i className="c" style={{ height: 3 }} /><i /><i style={{ width: '70%' }} /></>}
              {tp.id === 'minimal' && <><i style={{ width: '40%' }} /><i /><i style={{ width: '70%' }} /><i className="c" style={{ width: '30%', marginLeft: 'auto' }} /></>}
            </span>
            {tp.label}
          </button>
        ))}
      </div>
      <div className="field">
        <span>Accent colour</span>
        <div className="swatches">
          {ACCENTS.map((c) => (
            <button key={c} type="button" className="swatch" style={{ background: c }} aria-label={`Accent ${c}`} aria-pressed={value.accent.toLowerCase() === c.toLowerCase()} onClick={() => onChange({ accent: c })} />
          ))}
          <label className="swatch swatch-custom" aria-label="Custom colour" aria-pressed={!ACCENTS.includes(value.accent)}>
            <input type="color" value={value.accent} onChange={(e) => onChange({ accent: e.target.value })} />
          </label>
        </div>
      </div>
      <div className="grid-2">
        <label className="field">
          <span>Currency</span>
          <select value={value.currency} onChange={(e) => onChange({ currency: e.target.value })}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Paper size</span>
          <select value={value.paper} onChange={(e) => onChange({ paper: e.target.value as Design['paper'] })}>
            <option value="a4">A4</option>
            <option value="letter">US Letter</option>
          </select>
        </label>
      </div>
    </>
  );
}
