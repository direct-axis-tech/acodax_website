import { forwardRef, type CSSProperties } from 'react';
import { formatDate, hexToRgba, money } from '../generator/model';
import { amountInWords } from '../lib/words';
import { periodLabel, totals, type PayLine, type Payslip } from './model';

const Ph = ({ v, hint }: { v: string; hint: string }) => (v.trim() ? <>{v}</> : <span className="ph">{hint}</span>);

function LinesTable({ title, totalLabel, lines, total, currency }: { title: string; totalLabel: string; lines: PayLine[]; total: number; currency: string }) {
  const shown = lines.filter((l) => l.amount); // zero lines are left off the slip
  return (
    <table>
      <thead><tr><th>{title}</th><th className="r">Amount</th></tr></thead>
      <tbody>
        {shown.length === 0 && <tr className="p-empty"><td colSpan={2}><span className="ph">None</span></td></tr>}
        {shown.map((l) => (
          <tr key={l.id}><td>{l.label}</td><td className="r">{money(l.amount || 0, currency)}</td></tr>
        ))}
        <tr className="ps-sub"><td>{totalLabel}</td><td className="r">{money(total, currency)}</td></tr>
      </tbody>
    </table>
  );
}

export const PayslipPaper = forwardRef<HTMLDivElement, { p: Payslip }>(function PayslipPaper({ p }, ref) {
  const t = totals(p);
  const style = { '--acc': p.accent, '--acc-soft': hexToRgba(p.accent, 0.09) } as CSSProperties;
  const c = p.company;
  const e = p.employee;
  const days = Number.isFinite(p.workingDays) ? `${Number.isFinite(p.paidDays) ? p.paidDays : 0} / ${p.workingDays}` : '';
  const facts: [string, string][] = [
    ['Employee name', e.name], ['Employee ID', e.id],
    ['Designation', e.designation], ['Department', e.department],
    ['Date of joining', formatDate(e.joinDate)], ['Pay date', formatDate(p.payDate)],
    ['Days paid / working', days], ['Payment mode', p.paymentMode],
    ['Bank', e.bank], ['IBAN / account', e.iban],
  ];

  return (
    <div ref={ref} className={`paper t-${p.template} ${p.paper}`} style={style}>
      <span className="p-accent-bar" />
      <div className="p-head">
        <div>
          {p.logo && <img className="p-logo" src={p.logo} alt="" />}
          <div className="p-biz"><Ph v={c.name} hint="Company Name" /></div>
          {[c.address, c.email, c.phone].some((x) => x.trim()) && (
            <div className="p-small">{[c.address, c.email, c.phone].filter((x) => x.trim()).join('\n')}</div>
          )}
        </div>
        <div className="p-title">
          <h1>Payslip</h1>
          <div className="p-num">{periodLabel(p.period)}</div>
          <div className="p-num" style={{ fontWeight: 600 }}># {p.number}</div>
        </div>
      </div>

      <div className="ps-facts">
        {facts.map(([k, v]) => (
          <div key={k}><span>{k}</span><b>{k === 'Employee name' ? <Ph v={v} hint="Employee Name" /> : v || '—'}</b></div>
        ))}
      </div>

      <div className="ps-tables">
        <LinesTable title="Earnings" totalLabel="Gross earnings" lines={p.earnings} total={t.gross} currency={p.currency} />
        <LinesTable title="Deductions" totalLabel="Total deductions" lines={p.deductions} total={t.deductions} currency={p.currency} />
      </div>

      <div className="ps-net">
        <div>
          <div className="p-label">Net pay for {periodLabel(p.period) || 'this period'}</div>
          {p.showWords && <div className="ps-words">{amountInWords(t.net, p.currency)}</div>}
        </div>
        <b>{money(t.net, p.currency)}</b>
      </div>

      {p.notes.trim() && (
        <div className="p-block" style={{ marginTop: 22 }}>
          <div className="p-label">Notes</div>
          <div className="txt">{p.notes}</div>
        </div>
      )}

      {p.signatures && (
        <div className="p-sign">
          <div>Employer signature</div>
          <div>Employee signature</div>
        </div>
      )}

      <div className="p-foot">
        <span>{[c.name, c.email, c.phone].filter((x) => x.trim()).join('  ·  ')}</span>
        {p.branding && <span>Made with Acodax · acodax.com</span>}
      </div>
    </div>
  );
});
