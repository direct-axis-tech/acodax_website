export type DocKind = 'invoice' | 'quotation' | 'receipt' | 'purchase-order';
export type Template = 'modern' | 'classic' | 'minimal';

export interface Party {
  name: string;
  address: string;
  email: string;
  phone: string;
  taxId: string;
}

export interface LineItem {
  id: string;
  name: string;
  details: string;
  qty: number;
  rate: number;
  tax: number;
}

export interface DocState {
  template: Template;
  accent: string;
  paper: 'a4' | 'letter';
  currency: string;
  title: string;
  number: string;
  issueDate: string;
  /** Due date (invoice), valid until (quotation), delivery date (purchase order). Unused on receipts. */
  endDate: string;
  reference: string;
  logo: string;
  from: Party;
  to: Party;
  taxOn: boolean;
  taxLabel: string;
  taxIdLabel: string;
  defaultTax: number;
  items: LineItem[];
  discountType: 'percent' | 'fixed';
  discount: number;
  shipping: number;
  /** Invoice only: amount already received. */
  paid: number;
  notes: string;
  terms: string;
  /** Invoice only: bank / payment instructions. */
  payment: string;
  /** Invoice only: stamp printed on the document. */
  stamp: '' | 'PAID' | 'VOID';
  /** Show signature lines (kinds with `signatures`). */
  signature: boolean;
  /** Receipt only: how the money was received. */
  paymentMethod: string;
  /** Purchase order only: delivery address. */
  shipTo: string;
  branding: boolean;
}

export interface KindConfig {
  kind: DocKind;
  /** Lower-case name used in sentences: "invoice", "purchase order". */
  noun: string;
  storageKey: string;
  title: string;
  prefix: string;
  dateLabel: string;
  /** Second date field; omitted for documents without one (receipts). */
  endLabel?: string;
  endOffsetDays: number;
  fromLabel: string;
  partyLabel: string;
  refLabel: string;
  totalLabel: string;
  notes: string;
  terms: string;
  /** Feature switches. */
  payment?: boolean;       // bank / payment instructions block
  paid?: boolean;          // amount paid + balance due
  stamps?: boolean;        // PAID / VOID stamp
  defaultStamp?: DocState['stamp'];
  signatures?: [string, string];
  convertToInvoice?: boolean;
  paymentMethod?: boolean;
  shipTo?: boolean;
  /** Sales line for the Acodax promo next to the preview. */
  pitch: string;
}

export const CONFIG: Record<DocKind, KindConfig> = {
  invoice: {
    kind: 'invoice',
    noun: 'invoice',
    storageKey: 'acodax-tools:invoice:v1',
    title: 'Tax Invoice',
    prefix: 'INV-',
    dateLabel: 'Invoice date',
    endLabel: 'Due date',
    endOffsetDays: 30,
    fromLabel: 'From (you)',
    partyLabel: 'Bill to',
    refLabel: 'PO / Reference',
    totalLabel: 'Total',
    notes: 'Thank you for your business!',
    terms: 'Payment is due within 30 days of the invoice date.',
    payment: true,
    paid: true,
    stamps: true,
    pitch: 'Sending invoices every week? Acodax turns quotes into invoices, tracks payments and files your VAT return.',
  },
  quotation: {
    kind: 'quotation',
    noun: 'quotation',
    storageKey: 'acodax-tools:quotation:v1',
    title: 'Quotation',
    prefix: 'QT-',
    dateLabel: 'Quote date',
    endLabel: 'Valid until',
    endOffsetDays: 15,
    fromLabel: 'From (you)',
    partyLabel: 'Quote for',
    refLabel: 'Reference',
    totalLabel: 'Total',
    notes: 'We look forward to working with you.',
    terms:
      '1. This quotation is valid until the date shown above.\n2. Prices are exclusive of VAT unless stated otherwise.\n3. 50% advance payment is required to confirm the order; balance on delivery.\n4. Delivery timelines start from receipt of the signed quotation and advance payment.',
    signatures: ['Accepted by (name & signature)', 'Date'],
    convertToInvoice: true,
    pitch: 'Sending quotes every week? Acodax turns accepted quotes into invoices and follows up on payment for you.',
  },
  receipt: {
    kind: 'receipt',
    noun: 'receipt',
    storageKey: 'acodax-tools:receipt:v1',
    title: 'Payment Receipt',
    prefix: 'RCT-',
    dateLabel: 'Payment date',
    endOffsetDays: 0,
    fromLabel: 'From (you)',
    partyLabel: 'Received from',
    refLabel: 'Invoice no.',
    totalLabel: 'Amount received',
    notes: 'Thank you for your payment.',
    terms: '',
    stamps: true,
    defaultStamp: 'PAID',
    paymentMethod: true,
    pitch: 'Recording payments by hand? Acodax matches receipts to invoices and updates your books automatically.',
  },
  'purchase-order': {
    kind: 'purchase-order',
    noun: 'purchase order',
    storageKey: 'acodax-tools:purchase-order:v1',
    title: 'Purchase Order',
    prefix: 'PO-',
    dateLabel: 'Order date',
    endLabel: 'Delivery date',
    endOffsetDays: 14,
    fromLabel: 'Buyer (you)',
    partyLabel: 'Vendor',
    refLabel: 'Vendor quote ref.',
    totalLabel: 'Total',
    notes: 'Please confirm receipt of this order and the expected delivery date.',
    terms:
      '1. Please quote the PO number on all invoices, delivery notes and correspondence.\n2. Goods must match the specifications and quantities above.\n3. Payment within 30 days of receipt of goods and a valid tax invoice.',
    signatures: ['Authorized by', 'Date'],
    shipTo: true,
    pitch: 'Buying from suppliers every month? Acodax links purchase orders, goods received and supplier bills.',
  },
};

export const PAYMENT_METHODS = ['Cash', 'Bank transfer', 'Card', 'Cheque', 'Online payment'];

export const IMPORT_KEY = 'acodax-tools:invoice:import';

export const CURRENCIES = [
  'AED', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR', 'USD', 'EUR', 'GBP', 'INR', 'PKR', 'EGP',
  'JOD', 'CAD', 'AUD', 'SGD', 'MYR', 'CHF', 'JPY', 'CNY', 'ZAR', 'NGN', 'KES', 'PHP', 'BDT', 'LKR',
];

export const ACCENTS = ['#1F6FEB', '#0B1324', '#7A5AF8', '#0BA5A4', '#12B76A', '#DC6803', '#D92D20', '#DD2590'];

export const uid = () => Math.random().toString(36).slice(2, 10);

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (iso: string, days: number) => {
  const d = parseIso(iso) ?? new Date();
  d.setDate(d.getDate() + days);
  return isoDate(d);
};
function parseIso(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
export function formatDate(iso: string) {
  const d = parseIso(iso);
  return d ? d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
}

export const emptyParty = (): Party => ({ name: '', address: '', email: '', phone: '', taxId: '' });
export const newItem = (tax: number): LineItem => ({ id: uid(), name: '', details: '', qty: 1, rate: 0, tax });

export function defaults(cfg: KindConfig): DocState {
  const today = isoDate(new Date());
  return {
    template: 'modern',
    accent: ACCENTS[0],
    paper: 'a4',
    currency: 'AED',
    title: cfg.title,
    number: `${cfg.prefix}0001`,
    issueDate: today,
    endDate: addDays(today, cfg.endOffsetDays),
    reference: '',
    logo: '',
    from: emptyParty(),
    to: emptyParty(),
    taxOn: true,
    taxLabel: 'VAT',
    taxIdLabel: 'TRN',
    defaultTax: 5,
    items: [newItem(5)],
    discountType: 'percent',
    discount: 0,
    shipping: 0,
    paid: 0,
    notes: cfg.notes,
    terms: cfg.terms,
    payment: '',
    stamp: cfg.defaultStamp ?? '',
    signature: !!cfg.signatures,
    paymentMethod: PAYMENT_METHODS[0],
    shipTo: '',
    branding: true,
  };
}

/** "INV-0009" → "INV-0010", keeping zero padding. Falls back to appending "-2". */
export function nextNumber(n: string) {
  const m = /^(.*?)(\d+)(\D*)$/.exec(n);
  if (!m) return `${n}-2`;
  const next = String(+m[2] + 1).padStart(m[2].length, '0');
  return `${m[1]}${next}${m[3]}`;
}

/** Start a fresh document but keep everything about the sender. */
export function freshFrom(s: DocState, cfg: KindConfig): DocState {
  const today = isoDate(new Date());
  return {
    ...s,
    number: nextNumber(s.number),
    issueDate: today,
    endDate: addDays(today, cfg.endOffsetDays),
    reference: '',
    to: emptyParty(),
    items: [newItem(s.defaultTax)],
    discount: 0,
    shipping: 0,
    paid: 0,
    stamp: cfg.defaultStamp ?? '',
  };
}

/* ---------- Calculation ---------- */
export interface Totals {
  subtotal: number;
  discount: number;
  taxGroups: { rate: number; amount: number }[];
  tax: number;
  shipping: number;
  total: number;
  paid: number;
  balance: number;
}

const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : 0);
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const lineAmount = (it: LineItem) => num(it.qty) * num(it.rate);

/** Discount is applied before tax, spread proportionally across lines. Shipping is untaxed. */
export function calculate(s: DocState): Totals {
  const subtotal = s.items.reduce((a, it) => a + lineAmount(it), 0);
  const rawDiscount = s.discountType === 'percent' ? (subtotal * num(s.discount)) / 100 : num(s.discount);
  const discount = Math.min(Math.max(rawDiscount, 0), subtotal);
  const factor = subtotal > 0 ? 1 - discount / subtotal : 1;

  const groups = new Map<number, number>();
  if (s.taxOn) {
    for (const it of s.items) {
      const rate = num(it.tax);
      if (!rate) continue;
      groups.set(rate, (groups.get(rate) ?? 0) + (lineAmount(it) * factor * rate) / 100);
    }
  }
  const taxGroups = [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([rate, amount]) => ({ rate, amount: round2(amount) }));
  const tax = taxGroups.reduce((a, g) => a + g.amount, 0);
  const shipping = Math.max(num(s.shipping), 0);
  const total = round2(subtotal - discount + tax + shipping);
  const paid = Math.max(num(s.paid), 0);
  return { subtotal, discount, taxGroups, tax, shipping, total, paid, balance: round2(total - paid) };
}

const fmtCache = new Map<string, Intl.NumberFormat>();
export function money(n: number, currency: string) {
  let f = fmtCache.get(currency);
  if (!f) {
    try {
      f = new Intl.NumberFormat('en-US', { style: 'currency', currency });
    } catch {
      f = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    fmtCache.set(currency, f);
  }
  return f.format(n);
}

export const hexToRgba = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const n = parseInt(full.slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/* ---------- Storage (browser only — there is no server) ---------- */
export function load(cfg: KindConfig): DocState {
  const base = defaults(cfg);
  try {
    const raw = localStorage.getItem(cfg.storageKey);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<DocState>;
    return {
      ...base,
      ...saved,
      from: { ...base.from, ...saved.from },
      to: { ...base.to, ...saved.to },
      items: Array.isArray(saved.items) && saved.items.length ? saved.items : base.items,
    };
  } catch {
    return base;
  }
}

export function save(cfg: KindConfig, s: DocState): boolean {
  try {
    localStorage.setItem(cfg.storageKey, JSON.stringify(s));
    return true;
  } catch {
    return false; // private mode or quota (e.g. very large logo) — the tool keeps working, it just won't remember
  }
}

export function readRaw(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function writeRaw(key: string, v: string | null) {
  try { v === null ? localStorage.removeItem(key) : localStorage.setItem(key, v); } catch { /* ignore */ }
}
