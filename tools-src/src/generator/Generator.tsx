import { useCallback, useEffect, useRef, useState } from 'react';
import { IconSwap } from '../components/icons';
import { links, toast } from '../components/Layout';
import { Editor } from './Editor';
import {
  CONFIG, IMPORT_KEY, addDays, calculate, defaults, freshFrom, load, money, nextNumber, readRaw, save, writeRaw,
  type DocKind, type DocState,
} from './model';
import { Paper } from './Paper';
import { useAutosave, Workspace } from './Workspace';

/** Read-and-clear the handed-over quotation exactly once, even if React calls initialisers twice. */
let handover: string | null | undefined;
function takeHandover() {
  if (handover === undefined) {
    handover = readRaw(IMPORT_KEY);
    writeRaw(IMPORT_KEY, null);
  }
  return handover;
}

/** Company name typed into the landing-page starter (?company=…) fills an empty "From" name. */
export function companyParam() {
  return new URLSearchParams(location.search).get('company')?.trim().slice(0, 120) ?? '';
}

/** Drop ?company= from the address bar once it has been applied. */
export function useClearCompanyParam() {
  useEffect(() => {
    if (location.search.includes('company=')) history.replaceState(null, '', location.pathname + location.hash);
  }, []);
}

function withCompany(doc: DocState): DocState {
  const company = companyParam();
  return company && !doc.from.name.trim() ? { ...doc, from: { ...doc.from, name: company } } : doc;
}

/** Invoice page: pick up a quotation handed over by "Convert to invoice", keeping a backup for undo. */
function initialState(kind: DocKind): { doc: DocState; importedFrom?: string; backup?: string | null } {
  const cfg = CONFIG[kind];
  const current = withCompany(load(cfg));
  if (kind !== 'invoice') return { doc: current };
  const raw = takeHandover();
  if (!raw) return { doc: current };
  try {
    const imported = { ...defaults(cfg), ...(JSON.parse(raw) as Partial<DocState>) };
    return { doc: imported, importedFrom: imported.reference, backup: readRaw(cfg.storageKey) };
  } catch {
    return { doc: current };
  }
}

export function Generator({ kind }: { kind: DocKind }) {
  const cfg = CONFIG[kind];
  const [init] = useState(() => initialState(kind));
  const [doc, setDoc] = useState<DocState>(init.doc);

  const update = useCallback((patch: Partial<DocState> | ((d: DocState) => Partial<DocState>)) => {
    setDoc((d) => ({ ...d, ...(typeof patch === 'function' ? patch(d) : patch) }));
  }, []);

  const saved = useAutosave(doc, (d) => save(cfg, d));
  useClearCompanyParam();

  const announced = useRef(false);
  useEffect(() => {
    if (!init.importedFrom || announced.current) return;
    announced.current = true;
    toast(`Invoice created from quotation ${init.importedFrom}`, {
      action: 'Undo',
      timeout: 8000,
      onAction: () => setDoc(init.backup ? { ...defaults(cfg), ...JSON.parse(init.backup) } : defaults(cfg)),
    });
  }, [cfg, init]);

  const t = calculate(doc);

  const onNew = () => {
    const prev = doc;
    setDoc(freshFrom(doc, cfg));
    toast(`New ${cfg.noun} started. Your business details were kept.`, { action: 'Undo', onAction: () => setDoc(prev), timeout: 6000 });
  };

  const onConvert = () => {
    const invCfg = CONFIG.invoice;
    const existing = readRaw(invCfg.storageKey);
    let number = `${invCfg.prefix}0001`;
    try { if (existing) number = nextNumber(JSON.parse(existing).number ?? number); } catch { /* keep default */ }
    const invoice: DocState = {
      ...doc,
      title: invCfg.title,
      number,
      reference: doc.number,
      endDate: addDays(doc.issueDate, invCfg.endOffsetDays),
      terms: invCfg.terms,
      notes: doc.notes === cfg.notes ? invCfg.notes : doc.notes,
      signature: false,
      stamp: '',
      paid: 0,
    };
    save(cfg, doc);
    writeRaw(IMPORT_KEY, JSON.stringify(invoice));
    location.href = links.invoice;
  };

  return (
    <Workspace
      editor={<Editor doc={doc} cfg={cfg} update={update} />}
      renderPaper={(ref) => <Paper ref={ref} doc={doc} cfg={cfg} />}
      paperSize={doc.paper}
      filename={doc.number || cfg.noun}
      amount={money(cfg.paid ? t.balance : t.total, doc.currency)}
      saved={saved}
      onNew={onNew}
      newTitle={`Start a new ${cfg.noun}`}
      pitch={cfg.pitch}
      actions={cfg.convertToInvoice && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onConvert} title="Turn this quotation into an invoice">
          <IconSwap /> <span className="lbl-long">Convert to invoice</span>
        </button>
      )}
    />
  );
}
