import { IconPlus, IconTrash } from '../components/icons';
import { DesignFields, LogoDrop } from './design';
import { NumInput, Panel, Text, Toggle } from './fields';
import {
  PAYMENT_METHODS, calculate, lineAmount, money, newItem,
  type DocState, type KindConfig, type LineItem, type Party,
} from './model';

interface Props {
  doc: DocState;
  cfg: KindConfig;
  update: (patch: Partial<DocState> | ((d: DocState) => Partial<DocState>)) => void;
}

const PARTY_NAME: Record<KindConfig['kind'], [string, string]> = {
  invoice: ['Client name', 'Client company or person'],
  quotation: ['Client name', 'Client company or person'],
  receipt: ['Payer name', 'Who paid you'],
  'purchase-order': ['Vendor name', 'Supplier company'],
};

function PartyFields({ who, kind, party, taxIdLabel, onChange }: {
  who: 'from' | 'to';
  kind: KindConfig['kind'];
  party: Party;
  taxIdLabel: string;
  onChange: (k: keyof Party, v: string) => void;
}) {
  const mine = who === 'from';
  const [label, hint] = mine ? ['Business name', 'Acme Trading LLC'] : PARTY_NAME[kind];
  return (
    <>
      <Text label={label} value={party.name} onChange={(v) => onChange('name', v)} placeholder={hint} autoComplete={mine ? 'organization' : 'off'} />
      <Text label="Address" multiline rows={2} value={party.address} onChange={(v) => onChange('address', v)} placeholder={mine ? 'Office 1203, Business Bay\nDubai, UAE' : 'Street, city, country'} />
      <div className="grid-2">
        <Text label="Email" type="email" value={party.email} onChange={(v) => onChange('email', v)} placeholder="name@company.com" />
        <Text label="Phone" type="tel" value={party.phone} onChange={(v) => onChange('phone', v)} placeholder="+971 50 000 0000" />
      </div>
      <Text label={<>{taxIdLabel} <em>(tax registration no.)</em></>} value={party.taxId} onChange={(v) => onChange('taxId', v)} placeholder="100XXXXXXXXXXX3" />
    </>
  );
}

function ItemRow({ it, doc, onChange, onRemove, canRemove }: {
  it: LineItem;
  doc: DocState;
  onChange: (patch: Partial<LineItem>) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  return (
    <div className="item-row">
      <div className="desc-wrap">
        <input className="input" value={it.name} onChange={(e) => onChange({ name: e.target.value })} placeholder="Item or service" aria-label="Item name" />
        <textarea className="input" rows={1} value={it.details} onChange={(e) => onChange({ details: e.target.value })} placeholder="Description (optional)" aria-label="Item description" />
      </div>
      <label className="cell"><span className="lbl">Qty</span><NumInput value={it.qty} onChange={(qty) => onChange({ qty })} aria-label="Quantity" /></label>
      <label className="cell"><span className="lbl">Rate</span><NumInput value={it.rate} onChange={(rate) => onChange({ rate })} aria-label="Rate" placeholder="0.00" /></label>
      <label className="cell col-tax"><span className="lbl">{doc.taxLabel} %</span><NumInput value={it.tax} onChange={(tax) => onChange({ tax })} aria-label={`${doc.taxLabel} percent`} /></label>
      <div className="amt">{money(lineAmount(it), doc.currency)}</div>
      <button type="button" className="del" onClick={onRemove} disabled={!canRemove} aria-label="Remove item"><IconTrash /></button>
    </div>
  );
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function Editor({ doc, cfg, update }: Props) {
  const Noun = cap(cfg.noun);
  const t = calculate(doc);
  const m = (n: number) => money(n, doc.currency);
  const setParty = (who: 'from' | 'to') => (k: keyof Party, v: string) => update((d) => ({ [who]: { ...d[who], [k]: v } }));
  const setItem = (id: string, patch: Partial<LineItem>) => update((d) => ({ items: d.items.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));

  return (
    <div className="editor-col">
      <Panel n={1} title="Design" hint="Template & colour" open>
        <DesignFields value={doc} onChange={update} />
      </Panel>

      <Panel n={2} title="From & to" hint="Your business and client" open>
        <LogoDrop logo={doc.logo} onChange={(logo) => update({ logo })} />
        <div className="two-party">
          <div>
            <div className="subhead">{cfg.fromLabel}</div>
            <PartyFields who="from" kind={cfg.kind} party={doc.from} taxIdLabel={doc.taxIdLabel} onChange={setParty('from')} />
          </div>
          <div>
            <div className="subhead">{cfg.partyLabel}</div>
            <PartyFields who="to" kind={cfg.kind} party={doc.to} taxIdLabel={doc.taxIdLabel} onChange={setParty('to')} />
            {cfg.shipTo && (
              <Text label="Ship to" multiline rows={2} value={doc.shipTo} onChange={(shipTo) => update({ shipTo })} placeholder="Delivery address, if different from yours" />
            )}
          </div>
        </div>
      </Panel>

      <Panel n={3} title={`${Noun} details`} hint="Number & dates" open>
        <div className="grid-2">
          <Text label="Document title" value={doc.title} onChange={(title) => update({ title })} placeholder={cfg.title} />
          <Text label={`${Noun} number`} value={doc.number} onChange={(number) => update({ number })} />
          <Text label={cfg.dateLabel} type="date" value={doc.issueDate} onChange={(issueDate) => update({ issueDate })} />
          {cfg.endLabel && <Text label={cfg.endLabel} type="date" value={doc.endDate} onChange={(endDate) => update({ endDate })} />}
          {cfg.paymentMethod && (
            <label className="field">
              <span>Payment method</span>
              <select value={doc.paymentMethod} onChange={(e) => update({ paymentMethod: e.target.value })}>
                {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
          )}
          <Text label={cfg.refLabel} value={doc.reference} onChange={(reference) => update({ reference })} placeholder="Optional" />
          <Text label="Tax ID label" value={doc.taxIdLabel} onChange={(taxIdLabel) => update({ taxIdLabel })} placeholder="TRN, VAT No., GSTIN…" />
        </div>
      </Panel>

      <Panel n={4} title="Line items" hint={`${doc.items.length} item${doc.items.length === 1 ? '' : 's'} · ${m(t.total)}`} open>
        <div className="add-row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Toggle label="Charge tax / VAT" checked={doc.taxOn} onChange={(taxOn) => update({ taxOn })} />
          {doc.taxOn && (
            <div className="add-row" style={{ alignItems: 'center' }}>
              <input className="input" style={{ width: 90 }} value={doc.taxLabel} onChange={(e) => update({ taxLabel: e.target.value })} aria-label="Tax name" placeholder="VAT" />
              <NumInput style={{ width: 90 }} value={doc.defaultTax} aria-label="Default tax rate percent"
                onChange={(v) => update((d) => ({ defaultTax: v, items: d.items.map((x) => ({ ...x, tax: v })) }))} />
              <span style={{ fontWeight: 800, fontSize: 14 }}>% default</span>
            </div>
          )}
        </div>
        <div className="items" data-tax={doc.taxOn ? 'on' : 'off'}>
          <div className="items-head">
            <span>Item</span><span>Qty</span><span>Rate</span><span className="col-tax">{doc.taxLabel} %</span><span className="r">Amount</span><span />
          </div>
          {doc.items.map((it) => (
            <ItemRow key={it.id} it={it} doc={doc} canRemove={doc.items.length > 1}
              onChange={(p) => setItem(it.id, p)}
              onRemove={() => update((d) => ({ items: d.items.filter((x) => x.id !== it.id) }))} />
          ))}
        </div>
        <div className="add-row">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => update((d) => ({ items: [...d.items, newItem(d.defaultTax)] }))}>
            <IconPlus /> Add item
          </button>
        </div>
        <div className="grid-3">
          <label className="field">
            <span>Discount</span>
            <div className="input-group">
              <NumInput value={doc.discount} onChange={(discount) => update({ discount })} />
              <select className="input" value={doc.discountType} onChange={(e) => update({ discountType: e.target.value as DocState['discountType'] })} aria-label="Discount type">
                <option value="percent">%</option>
                <option value="fixed">{doc.currency}</option>
              </select>
            </div>
          </label>
          <label className="field"><span>Shipping <em>(untaxed)</em></span><NumInput value={doc.shipping} onChange={(shipping) => update({ shipping })} /></label>
          {cfg.paid && <label className="field"><span>Amount paid</span><NumInput value={doc.paid} onChange={(paid) => update({ paid })} /></label>}
        </div>
        <div className="totals-card">
          <div><span>Subtotal</span><b>{m(t.subtotal)}</b></div>
          {t.discount > 0 && <div><span>Discount</span><b>−{m(t.discount)}</b></div>}
          {t.taxGroups.map((g) => <div key={g.rate}><span>{doc.taxLabel} {g.rate}%</span><b>{m(g.amount)}</b></div>)}
          {t.shipping > 0 && <div><span>Shipping</span><b>{m(t.shipping)}</b></div>}
          <div className="grand"><span>{cfg.totalLabel}</span><span>{m(t.total)}</span></div>
          {cfg.paid && t.paid > 0 && <div><span>Balance due</span><b>{m(t.balance)}</b></div>}
        </div>
      </Panel>

      <Panel n={5} title={cfg.payment ? 'Notes, terms & payment' : 'Notes & terms'} hint="Optional">
        <Text label="Notes" multiline rows={2} value={doc.notes} onChange={(notes) => update({ notes })} />
        {cfg.payment && (
          <Text label="Payment details" multiline rows={3} value={doc.payment} onChange={(payment) => update({ payment })}
            placeholder={'Bank: Emirates NBD\nAccount name: Acme Trading LLC\nIBAN: AE00 0000 0000 0000 0000 000'} />
        )}
        <Text label="Terms & conditions" multiline rows={cfg.terms.includes('\n') ? 5 : 2} value={doc.terms} onChange={(terms) => update({ terms })} />
        <div className="add-row" style={{ gap: 20 }}>
          {cfg.stamps && (
            <label className="field" style={{ minWidth: 180 }}>
              <span>Stamp</span>
              <select value={doc.stamp} onChange={(e) => update({ stamp: e.target.value as DocState['stamp'] })}>
                <option value="">None</option>
                <option value="PAID">Paid</option>
                <option value="VOID">Void</option>
              </select>
            </label>
          )}
          {cfg.signatures && (
            <Toggle label="Signature lines" checked={doc.signature} onChange={(signature) => update({ signature })} />
          )}
          <Toggle label="“Made with Acodax” footer" checked={doc.branding} onChange={(branding) => update({ branding })} />
        </div>
      </Panel>
    </div>
  );
}
