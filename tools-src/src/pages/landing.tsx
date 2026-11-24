import { StrictMode, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Page, TRIAL_URL, links } from '../components/Layout';
import {
  IconArrow, IconBolt, IconCalc, IconCart, IconChart, IconCheck, IconFile, IconInvoice, IconPercent,
  IconQuote, IconReceipt, IconShield, IconSwap, IconWallet,
} from '../components/icons';
import '../styles.css';

type Cat = 'billing' | 'sales' | 'tax' | 'hr';
interface Tool {
  title: string;
  desc: string;
  href: string;
  icon: ReactNode;
  tint: string;
  cats: Cat[];
  tags: string[];
  badge?: 'popular';
  featured?: ReactNode;
}

function MiniSheet({ kind, accent }: { kind: string; accent: string }) {
  return (
    <div className="mini-sheet">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ width: 26, height: 26, borderRadius: 7, background: accent }} />
        <b style={{ color: accent, letterSpacing: '.06em' }}>{kind}</b>
      </div>
      <div className="bar" style={{ width: '45%' }} />
      <div className="bar" style={{ width: '30%' }} />
      <div style={{ marginTop: 10 }}>
        {[['Website design', '4,500.00'], ['Hosting · 12 mo', '1,200.00'], ['Support plan', '900.00']].map(([a, b]) => (
          <div className="tr" key={a}><span>{a}</span><b>{b}</b></div>
        ))}
      </div>
      <div className="tr" style={{ border: 0 }}><span>VAT 5%</span><span>330.00</span></div>
      <div className="tr" style={{ border: 0, background: `${accent}14`, borderRadius: 6, padding: '6px 8px', color: accent, fontWeight: 900 }}>
        <span>Total</span><span>AED 6,930.00</span>
      </div>
    </div>
  );
}

const TOOLS: Tool[] = [
  {
    title: 'Invoice Generator',
    desc: 'Create a professional invoice with your logo, line items and VAT. Live preview, PDF download and payment details.',
    href: links.invoice, icon: <IconInvoice />, tint: '#1F6FEB', cats: ['billing', 'tax'],
    tags: ['Logo', 'VAT / TRN', 'PDF', 'Multi-currency'], badge: 'popular',
    featured: <MiniSheet kind="INVOICE" accent="#1F6FEB" />,
  },
  {
    title: 'Quotation Generator',
    desc: 'Send quotes and estimates with a validity date, terms and signature lines. Convert to an invoice in one click.',
    href: links.quotation, icon: <IconQuote />, tint: '#7A5AF8', cats: ['sales'],
    tags: ['Validity date', 'Terms', 'PDF'], featured: <MiniSheet kind="QUOTATION" accent="#7A5AF8" />,
  },
  { title: 'Receipt Generator', desc: 'Issue payment receipts for cash, card, cheque or bank transfer in seconds.', href: links.receipt, icon: <IconReceipt />, tint: '#12B76A', cats: ['billing'], tags: ['PAID stamp', 'VAT', 'PDF'] },
  { title: 'UAE VAT Calculator', desc: 'Add or remove 5% VAT from any amount and see the breakdown instantly.', href: links.vat, icon: <IconPercent />, tint: '#DC6803', cats: ['tax'], tags: ['5% UAE', '15% KSA', 'Custom rate'] },
  { title: 'UAE Corporate Tax Calculator', desc: 'Estimate 9% Corporate Tax with the AED 375,000 0% band, losses and Small Business Relief.', href: links['corporate-tax'], icon: <IconChart />, tint: '#D92D20', cats: ['tax'], tags: ['9% CT', 'AED 375k band', 'SBR'] },
  { title: 'Purchase Order Generator', desc: 'Raise purchase orders to suppliers with items, delivery date and terms.', href: links['purchase-order'], icon: <IconCart />, tint: '#0BA5A4', cats: ['sales'], tags: ['Ship to', 'Terms', 'PDF'] },
  { title: 'Payslip Generator', desc: 'Create clear monthly payslips with allowances, deductions and net pay in words.', href: links.payslip, icon: <IconWallet />, tint: '#DD2590', cats: ['hr'], tags: ['Allowances', 'WPS', 'PDF'] },
  { title: 'UAE Gratuity Calculator', desc: 'Work out end-of-service gratuity under the 2021 UAE Labour Law, with the 2-year cap.', href: links.gratuity, icon: <IconCalc />, tint: '#6172F3', cats: ['hr'], tags: ['Article 51', '21 / 30 days', 'Basic salary'] },
];

const FILTERS: { id: 'all' | Cat; label: string }[] = [
  { id: 'all', label: 'All tools' },
  { id: 'billing', label: 'Billing' },
  { id: 'sales', label: 'Sales' },
  { id: 'tax', label: 'Tax & VAT' },
  { id: 'hr', label: 'HR & payroll' },
];

function ToolCard({ t }: { t: Tool }) {
  const inner = (
    <>
      {t.badge && <span className={`badge ${t.badge}`}>Most popular</span>}
      <div className="body">
        <span className="ic">{t.icon}</span>
        <h3>{t.title}</h3>
        <p>{t.desc}</p>
        <div className="meta">{t.tags.map((x) => <span className="pill" key={x}>{x}</span>)}</div>
        <span className="go">Open tool <IconArrow /></span>
      </div>
      {t.featured && <div className="preview" aria-hidden="true">{t.featured}</div>}
    </>
  );
  const cls = `tool-card ${t.featured ? 'featured' : ''}`;
  const style = { '--tint': t.tint } as CSSProperties;
  return <a className={cls} style={style} href={t.href}>{inner}</a>;
}

/** Mirrors the acodax.com "claim your workspace" field: type a company name, land in the tool with it filled in. */
function Starter() {
  const [tool, setTool] = useState<'invoice' | 'quotation'>('invoice');
  const [company, setCompany] = useState('');
  const go = (e: FormEvent) => {
    e.preventDefault();
    const name = company.trim();
    location.href = links[tool] + (name ? `?company=${encodeURIComponent(name)}` : '');
  };
  return (
    <form className="starter" onSubmit={go}>
      <div className="starter-tabs" role="group" aria-label="Document type">
        <button type="button" aria-pressed={tool === 'invoice'} onClick={() => setTool('invoice')}><IconInvoice /> Invoice</button>
        <button type="button" aria-pressed={tool === 'quotation'} onClick={() => setTool('quotation')}><IconQuote /> Quotation</button>
      </div>
      <div className="starter-field">
        <label className="sr-only" htmlFor="starter-company">Your company name</label>
        <input id="starter-company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Gulf Star Trading LLC" autoComplete="organization" maxLength={120} />
        <button type="submit" className="btn btn-primary">Create {tool} <IconArrow /></button>
      </div>
      <p className="starter-hint">
        {company.trim() ? <>Starts a {tool === 'invoice' ? 'tax invoice' : 'quotation'} from <b>{company.trim()}</b></> : 'Add your company name to get started, or skip it.'}
      </p>
    </form>
  );
}

function Landing() {
  const [filter, setFilter] = useState<'all' | Cat>('all');
  const shown = TOOLS.filter((t) => filter === 'all' || t.cats.includes(filter));

  return (
    <Page>
      <section className="hero">
        <div className="wrap">
          <div>
            <p className="hero-pill"><span className="hero-dot" aria-hidden="true" />Free tools for UAE, Saudi Arabia and GCC businesses</p>
            <h1>Free Invoice &amp; Quotation Generator</h1>
            <p className="lead">
              Create a professional tax invoice or quotation with your logo, line items and VAT, then download a ready-to-send
              PDF. Plus receipts, purchase orders, payslips and UAE VAT, gratuity and corporate tax calculators. No signup, and your data never leaves your browser.
            </p>
            <Starter />
            <ul className="reducers">
              {['100% free', 'No signup', 'PDF in seconds'].map((x) => <li key={x}><IconCheck />{x}</li>)}
            </ul>
            <div className="comply">
              <span>Built for:</span>
              <ul><li>UAE VAT 5%</li><li>KSA VAT 15%</li><li>TRN on invoice</li><li>26 currencies</li></ul>
            </div>
          </div>

          <div className="hero-visual" role="img" aria-label="Invoice generator with live preview (sample data)">
            <div className="float pdf" aria-hidden="true">
              <span className="fi"><IconFile /></span>
              <span><strong>PDF downloaded</strong><small>INV-0042 · A4 · 1 page</small></span>
            </div>
            <div className="ui-card" aria-hidden="true">
              <div className="ui-bar"><i /><i /><i /><span>acodax.com/tools/invoice-generator</span><em>Sample data</em></div>
              <div className="ui-body">
                <div className="ui-form">
                  <div><div className="lbl">Business name</div><div className="inp">Gulf Star Trading LLC</div></div>
                  <div><div className="lbl">Bill to</div><div className="inp">Al Noor Trading</div></div>
                  <div className="row2">
                    <div><div className="lbl">Invoice no.</div><div className="inp">INV-0042</div></div>
                    <div><div className="lbl">Currency</div><div className="inp">AED</div></div>
                  </div>
                  <div className="row2">
                    <div><div className="lbl">VAT</div><div className="inp">5%</div></div>
                    <div><div className="lbl">Due</div><div className="inp">30 days</div></div>
                  </div>
                  <div>
                    <div className="lbl">Accent colour</div>
                    <div className="sw">{['#1F6FEB', '#0B1324', '#7A5AF8', '#0BA5A4', '#12B76A'].map((c, i) => <b key={c} className={i === 0 ? 'on' : ''} style={{ background: c }} />)}</div>
                  </div>
                </div>
                <div className="ui-doc">
                  <div className="ui-sheet">
                    <div className="hd"><span>Gulf Star Trading<small>TRN 100234567800003</small></span><span style={{ textAlign: 'right' }}><b>TAX INVOICE</b><small># INV-0042</small></span></div>
                    <div className="mt"><span>Bill to<b>Al Noor Trading</b></span><span style={{ textAlign: 'right' }}>Due date<b>14 Nov 2026</b></span></div>
                    <div className="th"><span>ITEM</span><span>AMOUNT</span></div>
                    {[['Office chairs × 12', '4,200.00'], ['Desk installation', '600.00'], ['Delivery', '30.00']].map(([a, b]) => (
                      <div className="tr" key={a}><span>{a}</span><b>{b}</b></div>
                    ))}
                    <div className="tot">
                      <div><span>Subtotal</span><span>4,830.00</span></div>
                      <div><span>VAT 5%</span><span>241.50</span></div>
                      <div className="g"><span>Total</span><span>AED 5,071.50</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="float conv" aria-hidden="true">
              <span className="fi"><IconSwap /></span>
              <span><strong>Quote accepted</strong><small>QT-0017 converted to invoice INV-0042 in one click</small></span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="tools" style={{ paddingTop: 24 }}>
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Pick a tool</h2>
              <p>Everything runs in your browser. No account, no data stored on our servers.</p>
            </div>
            <div className="filters" role="group" aria-label="Filter tools">
              {FILTERS.map((f) => (
                <button key={f.id} type="button" className="chip-btn" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
              ))}
            </div>
          </div>
          <div className="tools-grid">
            {shown.map((t) => <ToolCard key={t.title} t={t} />)}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <div className="wrap">
          <div className="features">
            {[
              [<IconBolt />, 'Live preview', 'See exactly what your client will get while you type. What you see is the PDF.'],
              [<IconShield />, 'Private by design', 'No signup and no uploads. Drafts are saved only in your own browser.'],
              [<IconPercent />, 'VAT done right', 'Per-line tax rates, discounts before tax, and a separate total for each rate.'],
              [<IconFile />, 'Pro templates', 'Three clean layouts, your logo and brand colour, A4 or US Letter.'],
            ].map(([ic, h, p]) => (
              <div className="feature" key={h as string}>
                <span className="ic">{ic}</span>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="cta-band">
            <div>
              <h2>Outgrowing free tools?</h2>
              <p>
                Acodax is cloud ERP for UAE businesses: accounting, VAT returns, e-invoicing, inventory, CRM and payroll in one
                place. Quotes become invoices, invoices become payments, automatically.
              </p>
            </div>
            <a className="btn btn-lg btn-white" href={TRIAL_URL}><IconChart /> Start 14-day free trial</a>
          </div>
        </div>
      </section>
    </Page>
  );
}

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <Landing />
  </StrictMode>,
);
