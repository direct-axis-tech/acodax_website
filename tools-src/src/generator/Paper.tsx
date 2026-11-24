import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import { calculate, formatDate, hexToRgba, lineAmount, money, type DocState, type KindConfig } from './model';

/** Shows the value, or a grey hint that is hidden when exporting. */
const Ph = ({ v, hint }: { v: string; hint: string }) => (v.trim() ? <>{v}</> : <span className="ph">{hint}</span>);

function PartyBlock({ p, taxIdLabel }: { p: DocState['from']; taxIdLabel: string }) {
  const lines = [p.address, p.email, p.phone].filter((x) => x.trim()).join('\n');
  return (
    <>
      {lines && <div className="p-small">{lines}</div>}
      {p.taxId.trim() && <div className="p-small">{taxIdLabel}: {p.taxId}</div>}
    </>
  );
}

interface Props {
  doc: DocState;
  cfg: KindConfig;
  className?: string;
}

export const Paper = forwardRef<HTMLDivElement, Props>(function Paper({ doc, cfg, className = '' }, ref) {
  const t = calculate(doc);
  const m = (n: number) => money(n, doc.currency);
  const style = { '--acc': doc.accent, '--acc-soft': hexToRgba(doc.accent, 0.09) } as CSSProperties;
  const filled = doc.items.filter((it) => it.name.trim() || it.details.trim() || it.rate);

  const blocks: [string, string][] = [
    ['Notes', doc.notes],
    ...(cfg.payment ? ([['Payment details', doc.payment]] as [string, string][]) : []),
    ['Terms & conditions', doc.terms],
  ];

  const dates: [string, ReactNode][] = [[cfg.dateLabel, formatDate(doc.issueDate)]];
  if (cfg.endLabel) dates.push([cfg.endLabel, formatDate(doc.endDate)]);
  if (doc.reference.trim()) dates.push([cfg.refLabel, doc.reference]);
  if (cfg.paymentMethod) dates.push(['Payment method', doc.paymentMethod]);
  if (cfg.paid) dates.push(['Balance due', <span style={{ color: doc.accent }}>{m(t.balance)}</span>]);
  else if (cfg.kind === 'receipt') dates.push([cfg.totalLabel, <span style={{ color: doc.accent }}>{m(t.total)}</span>]);

  return (
    <div ref={ref} className={`paper t-${doc.template} ${doc.paper} ${className}`} style={style}>
      <span className="p-accent-bar" />

      <div className="p-head">
        <div>
          {doc.logo && <img className="p-logo" src={doc.logo} alt="" />}
          <div className="p-biz"><Ph v={doc.from.name} hint="Your Business Name" /></div>
          <PartyBlock p={doc.from} taxIdLabel={doc.taxIdLabel} />
        </div>
        <div className="p-title">
          <h1>{doc.title || cfg.title}</h1>
          <div className="p-num"># {doc.number}</div>
        </div>
      </div>

      <div className="p-meta">
        <div>
          <div className="p-label">{cfg.partyLabel}</div>
          <div className="p-client"><Ph v={doc.to.name} hint="Client Name" /></div>
          <PartyBlock p={doc.to} taxIdLabel={doc.taxIdLabel} />
          {cfg.stamps && doc.stamp && <div className={`p-stamp ${doc.stamp === 'VOID' ? 'void' : ''}`}>{doc.stamp}</div>}
          {cfg.shipTo && doc.shipTo.trim() && (
            <>
              <div className="p-label" style={{ marginTop: 16 }}>Ship to</div>
              <div className="p-small">{doc.shipTo}</div>
            </>
          )}
        </div>
        <div className="p-dates">
          {dates.map(([k, v]) => (
            <div key={k}><span>{k}</span><b>{v}</b></div>
          ))}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th className="idx">#</th>
            <th>Item &amp; description</th>
            <th className="r">Qty</th>
            <th className="r">Rate</th>
            {doc.taxOn && <th className="r">{doc.taxLabel} %</th>}
            <th className="r">Amount</th>
          </tr>
        </thead>
        <tbody>
          {filled.length === 0 && (
            <tr className="p-empty"><td colSpan={doc.taxOn ? 6 : 5}><span className="ph">Your line items will appear here</span></td></tr>
          )}
          {filled.map((it, i) => (
            <tr key={it.id}>
              <td className="idx">{i + 1}</td>
              <td>
                <div className="d-name">{it.name}</div>
                {it.details.trim() && <div className="d-sub">{it.details}</div>}
              </td>
              <td className="r">{it.qty}</td>
              <td className="r">{m(it.rate || 0)}</td>
              {doc.taxOn && <td className="r">{it.tax || 0}%</td>}
              <td className="r"><b>{m(lineAmount(it))}</b></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="p-bottom">
        <div>
          {blocks.filter(([, v]) => v.trim()).map(([k, v]) => (
            <div className="p-block" key={k}>
              <div className="p-label">{k}</div>
              <div className="txt">{v}</div>
            </div>
          ))}
        </div>
        <div className="p-totals">
          <div><span>Subtotal</span><b>{m(t.subtotal)}</b></div>
          {t.discount > 0 && (
            <div>
              <span>Discount{doc.discountType === 'percent' ? ` (${doc.discount}%)` : ''}</span>
              <b>−{m(t.discount)}</b>
            </div>
          )}
          {t.taxGroups.map((g) => (
            <div key={g.rate}><span>{doc.taxLabel} {g.rate}%</span><b>{m(g.amount)}</b></div>
          ))}
          {t.shipping > 0 && <div><span>Shipping</span><b>{m(t.shipping)}</b></div>}
          <div className="grand"><span>{cfg.totalLabel}</span><b>{m(t.total)}</b></div>
          {cfg.paid && t.paid > 0 && (
            <>
              <div className="due"><span>Amount paid</span><b>−{m(t.paid)}</b></div>
              <div><span><b>Balance due</b></span><b>{m(t.balance)}</b></div>
            </>
          )}
        </div>
      </div>

      {cfg.signatures && doc.signature && (
        <div className="p-sign">
          <div>{cfg.signatures[0]}</div>
          <div>{cfg.signatures[1]}</div>
        </div>
      )}

      <div className="p-foot">
        <span>{[doc.from.name, doc.from.email, doc.from.phone].filter((x) => x.trim()).join('  ·  ')}</span>
        {doc.branding && <span>Made with Acodax · acodax.com</span>}
      </div>
    </div>
  );
});
