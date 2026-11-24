import { IconPlus, IconTrash } from '../components/icons';
import { DesignFields, LogoDrop } from '../generator/design';
import { NumInput, Panel, Text, Toggle } from '../generator/fields';
import { money } from '../generator/model';
import { amountInWords } from '../lib/words';
import { PAYMENT_MODES, newLine, totals, type Employee, type PayLine, type Payslip } from './model';

type Update = (patch: Partial<Payslip> | ((p: Payslip) => Partial<Payslip>)) => void;

function Lines({ title, lines, currency, onChange, placeholder }: {
  title: string;
  lines: PayLine[];
  currency: string;
  onChange: (lines: PayLine[]) => void;
  placeholder: string;
}) {
  const set = (id: string, patch: Partial<PayLine>) => onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  return (
    <div className="pay-lines">
      <div className="subhead">{title}</div>
      {lines.map((l) => (
        <div className="pay-row" key={l.id}>
          <input className="input" value={l.label} onChange={(e) => set(l.id, { label: e.target.value })} placeholder={placeholder} aria-label={`${title} name`} />
          <NumInput value={l.amount} onChange={(amount) => set(l.id, { amount })} aria-label={`${l.label || title} amount in ${currency}`} placeholder="0.00" />
          <button type="button" className="del" onClick={() => onChange(lines.filter((x) => x.id !== l.id))} aria-label="Remove line"><IconTrash /></button>
        </div>
      ))}
      <div className="add-row">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([...lines, newLine()])}><IconPlus /> Add line</button>
      </div>
    </div>
  );
}

export function PayslipEditor({ p, update }: { p: Payslip; update: Update }) {
  const t = totals(p);
  const m = (n: number) => money(n, p.currency);
  const setCompany = (k: keyof Payslip['company']) => (v: string) => update((x) => ({ company: { ...x.company, [k]: v } }));
  const setEmp = (k: keyof Employee) => (v: string) => update((x) => ({ employee: { ...x.employee, [k]: v } }));

  return (
    <div className="editor-col">
      <Panel n={1} title="Design" hint="Template & colour" open>
        <DesignFields value={p} onChange={update} />
      </Panel>

      <Panel n={2} title="Company" hint="Employer details" open>
        <LogoDrop logo={p.logo} onChange={(logo) => update({ logo })} />
        <Text label="Company name" value={p.company.name} onChange={setCompany('name')} placeholder="Acme Trading LLC" autoComplete="organization" />
        <Text label="Address" multiline rows={2} value={p.company.address} onChange={setCompany('address')} placeholder={'Office 1203, Business Bay\nDubai, UAE'} />
        <div className="grid-2">
          <Text label="Email" type="email" value={p.company.email} onChange={setCompany('email')} placeholder="hr@company.com" />
          <Text label="Phone" type="tel" value={p.company.phone} onChange={setCompany('phone')} placeholder="+971 4 000 0000" />
        </div>
      </Panel>

      <Panel n={3} title="Employee" hint="Who is being paid" open>
        <div className="grid-2">
          <Text label="Employee name" value={p.employee.name} onChange={setEmp('name')} placeholder="Full name" />
          <Text label="Employee ID" value={p.employee.id} onChange={setEmp('id')} placeholder="EMP-014" />
          <Text label="Designation" value={p.employee.designation} onChange={setEmp('designation')} placeholder="Sales Executive" />
          <Text label="Department" value={p.employee.department} onChange={setEmp('department')} placeholder="Sales" />
          <Text label="Date of joining" type="date" value={p.employee.joinDate} onChange={setEmp('joinDate')} />
          <Text label="Bank" value={p.employee.bank} onChange={setEmp('bank')} placeholder="Emirates NBD" />
        </div>
        <Text label="IBAN / account no." value={p.employee.iban} onChange={setEmp('iban')} placeholder="AE00 0000 0000 0000 0000 000" />
      </Panel>

      <Panel n={4} title="Pay period" hint="Month & days" open>
        <div className="grid-2">
          <Text label="Pay period" type="month" value={p.period} onChange={(period) => update({ period })} />
          <Text label="Pay date" type="date" value={p.payDate} onChange={(payDate) => update({ payDate })} />
          <Text label="Payslip number" value={p.number} onChange={(number) => update({ number })} />
          <label className="field">
            <span>Payment mode</span>
            <select value={p.paymentMode} onChange={(e) => update({ paymentMode: e.target.value })}>
              {PAYMENT_MODES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className="field"><span>Working days</span><NumInput value={p.workingDays} onChange={(workingDays) => update({ workingDays })} /></label>
          <label className="field"><span>Days paid</span><NumInput value={p.paidDays} onChange={(paidDays) => update({ paidDays })} /></label>
        </div>
      </Panel>

      <Panel n={5} title="Earnings & deductions" hint={`Net ${m(t.net)}`} open>
        <Lines title="Earnings" lines={p.earnings} currency={p.currency} placeholder="e.g. Overtime" onChange={(earnings) => update({ earnings })} />
        <Lines title="Deductions" lines={p.deductions} currency={p.currency} placeholder="e.g. Fine" onChange={(deductions) => update({ deductions })} />
        <div className="totals-card">
          <div><span>Gross earnings</span><b>{m(t.gross)}</b></div>
          <div><span>Total deductions</span><b>−{m(t.deductions)}</b></div>
          <div className="grand"><span>Net pay</span><span>{m(t.net)}</span></div>
          {p.showWords && <div style={{ fontSize: 13 }}><span>{amountInWords(t.net, p.currency)}</span></div>}
        </div>
      </Panel>

      <Panel n={6} title="Notes & options" hint="Optional">
        <Text label="Notes" multiline rows={2} value={p.notes} onChange={(notes) => update({ notes })} />
        <div className="add-row" style={{ gap: 20 }}>
          <Toggle label="Net pay in words" checked={p.showWords} onChange={(showWords) => update({ showWords })} />
          <Toggle label="Signature lines" checked={p.signatures} onChange={(signatures) => update({ signatures })} />
          <Toggle label="“Made with Acodax” footer" checked={p.branding} onChange={(branding) => update({ branding })} />
        </div>
      </Panel>
    </div>
  );
}
