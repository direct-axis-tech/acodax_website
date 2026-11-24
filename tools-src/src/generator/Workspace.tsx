import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { IconBolt, IconDownload, IconPrint, IconRefresh } from '../components/icons';
import { TRIAL_URL, toast } from '../components/Layout';
import { downloadPdf, printPaper } from './export';

/** Debounced autosave to this browser, flushed immediately when the page is left. Returns whether it's saved. */
export function useAutosave<T>(value: T, save: (v: T) => boolean) {
  const [saved, setSaved] = useState(true);
  const latest = useRef(value);
  latest.current = value;
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    const flush = () => saveRef.current(latest.current);
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  useEffect(() => {
    setSaved(false);
    const id = setTimeout(() => {
      if (!saveRef.current(value)) toast('Draft could not be saved in this browser (storage is full or blocked).');
      setSaved(true);
    }, 400);
    return () => clearTimeout(id);
  }, [value]);

  return saved;
}

function usePreviewScale(paper: RefObject<HTMLDivElement>, holder: RefObject<HTMLDivElement>) {
  const [box, setBox] = useState({ scale: 1, height: 0 });
  useLayoutEffect(() => {
    const p = paper.current, h = holder.current;
    if (!p || !h) return;
    const measure = () => {
      const scale = Math.min(1, h.clientWidth / p.offsetWidth);
      setBox({ scale, height: p.offsetHeight * scale });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(p);
    ro.observe(h);
    measure();
    return () => ro.disconnect();
  }, [paper, holder]);
  return box;
}

interface Props {
  editor: ReactNode;
  renderPaper: (ref: RefObject<HTMLDivElement>) => ReactNode;
  paperSize: 'a4' | 'letter';
  filename: string;
  /** Headline figure shown above the preview, e.g. the total. */
  amount: string;
  saved: boolean;
  onNew: () => void;
  newTitle: string;
  /** Extra toolbar buttons placed before Print. */
  actions?: ReactNode;
  pitch: string;
}

export function Workspace({ editor, renderPaper, paperSize, filename, amount, saved, onNew, newTitle, actions, pitch }: Props) {
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const [busy, setBusy] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const { scale, height } = usePreviewScale(paperRef, holderRef);

  const onDownload = async () => {
    if (!paperRef.current || busy) return;
    setBusy(true);
    try {
      await downloadPdf(paperRef.current, `${filename.replace(/[^\w.-]+/g, '_') || 'document'}.pdf`, paperSize);
      toast('PDF downloaded');
    } catch {
      toast('Sorry, the PDF could not be created. Try Print → Save as PDF instead.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="toolbar">
        <div className="wrap">
          <div className="seg mobile-only" role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'edit'} onClick={() => setView('edit')}>Edit</button>
            <button type="button" aria-pressed={view === 'preview'} onClick={() => setView('preview')}>Preview</button>
          </div>
          <span className="save-state">{saved ? 'Saved in this browser' : 'Saving…'}</span>
          <span className="spacer" />
          <button type="button" className="btn btn-ghost btn-sm" onClick={onNew} title={newTitle}>
            <IconRefresh /> <span className="lbl-long">New</span>
          </button>
          {actions}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => paperRef.current && printPaper(paperRef.current)} aria-label="Print">
            <IconPrint /> <span className="lbl-long">Print</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onDownload} disabled={busy}>
            <IconDownload /> {busy ? 'Creating…' : 'Download PDF'}
          </button>
        </div>
      </div>

      <div className="wrap">
        <div className="workspace" data-view={view}>
          {editor}

          <aside className="preview-col" aria-label="Live preview">
            <div className="preview-frame">
              <div className="preview-meta">
                <span>Live preview · {paperSize === 'a4' ? 'A4' : 'US Letter'}</span>
                <span>{amount}</span>
              </div>
              <div className="paper-holder" ref={holderRef} style={{ height }}>
                <div className="paper-scaler" style={{ transform: `scale(${scale})` }}>
                  {renderPaper(paperRef)}
                </div>
              </div>
            </div>
            <div className="preview-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={onDownload} disabled={busy}>
                <IconDownload /> {busy ? 'Creating PDF…' : 'Download PDF'}
              </button>
            </div>
            <div className="cta-mini">
              <span className="ic"><IconBolt /></span>
              <p>{pitch} <a href={TRIAL_URL}>Start a 14-day free trial →</a></p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
