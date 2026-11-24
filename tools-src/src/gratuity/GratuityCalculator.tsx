import { useState } from 'react';
import { TRIAL_URL, links } from '../components/Layout';
import { IconArrow, IconBolt } from '../components/icons';
import { money } from '../generator/model';
import { amountInWords } from '../lib/words';
import { gratuity, serviceFrom } from './gratuity';

const today = () => new Date().toISOString().slice(0, 10);
const num = (raw: string) => Math.max(parseFloat(raw.replace(/,/g, '')) || 0, 0);
const m = (n: number) => money(n, 'AED');
const yrs = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function GratuityCalculator() {
  const [rawBasic, setRawBasic] = useState('10000');
  const [start, setStart] = useState('2020-01-01');
  const [end, setEnd] = useState(today);
  const [rawUnpaid, setRawUnpaid] = useState('');

  const basic = num(rawBasic);
  const service = serviceFrom(start, end, Math.floor(num(rawUnpaid)));
  const g = gratuity(basic, service?.years ?? 0);

  const rows: [string, string, string][] = service
    ? [
        ['Years of service', `${yrs(service.years)} years (${service.countedDays.toLocaleString('en-US')} days)`, ''],
        ['Daily basic wage (basic ÷ 30)', m(g.daily), ''],
        [`First 5 years: ${yrs(g.firstYears)} × 21 days`, m(g.first), ''],
        [`Beyond 5 years: ${yrs(g.beyondYears)} × 30 days`, m(g.beyond), ''],
        ['2-year cap (24 × basic)', g.capped ? `Applied: ${m(g.cap)}` : 'Not reached', g.capped ? 'vat' : ''],
      ]
    : [];

  return (
    <div className="wrap">
      <div className="calc">
        <section className="panel" aria-label="Calculator inputs">
          <div className="panel-body">
            <label className="field">
              <span>Basic monthly salary <em>(basic only, no allowances)</em></span>
              <div className="amount-field">
                <span className="cur">AED</span>
                <input inputMode="decimal" value={rawBasic} onChange={(e) => setRawBasic(e.target.value)} placeholder="0.00" />
              </div>
            </label>
            <div className="grid-2">
              <label className="field">
                <span>Start date</span>
                <input type="date" value={start} max={end || undefined} onChange={(e) => setStart(e.target.value)} />
              </label>
              <label className="field">
                <span>Last working day</span>
                <input type="date" value={end} min={start || undefined} onChange={(e) => setEnd(e.target.value)} />
              </label>
            </div>
            <label className="field">
              <span>Days of unpaid leave <em>(optional, excluded from service)</em></span>
              <input type="number" inputMode="numeric" min={0} step={1} value={rawUnpaid} onChange={(e) => setRawUnpaid(e.target.value)} placeholder="0" />
            </label>
            <div className="formula">
              Daily wage = basic ÷ 30. First 5 years: 21 days per year. After 5 years: 30 days per year. Parts of a year count pro rata.
              Total capped at 2 years’ basic wage.
            </div>
          </div>
        </section>

        <section className="panel result" aria-live="polite" aria-label="Result">
          <span className="big-label">Estimated gratuity</span>
          <span className="big">{m(g.total)}</span>
          {g.total > 0 && <span className="calc-note" style={{ marginTop: 6 }}>{amountInWords(g.total, 'AED')}</span>}
          {!service && <p className="calc-note">Enter a start date and a last working day on or after it.</p>}
          {service && !g.eligible && <p className="calc-note">Less than one year of service: no gratuity is due under Article 51.</p>}
          <div className="result-rows">
            {rows.map(([label, value, cls]) => (
              <div key={label} className={cls}>
                <span>{label}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>
          {service && g.eligible && (
            <div className="formula">
              {`${m(g.first)} + ${m(g.beyond)} = ${m(g.uncapped)}${g.capped ? ` → capped at ${m(g.cap)}` : ''}`}
            </div>
          )}
          <p className="calc-note">
            Estimate only, not legal advice. Based on UAE Federal Decree-Law No. 33 of 2021 (Article 51) for full-time private-sector
            employees. DIFC and ADGM free-zone employees and government employees follow different rules.
          </p>
          <a className="btn btn-ghost" href={links.payslip} style={{ marginTop: 18 }}>
            Create a payslip <IconArrow />
          </a>
          <div className="cta-mini">
            <span className="ic"><IconBolt /></span>
            <p>
              Tracking gratuity for a whole team? Acodax HR &amp; Payroll calculates gratuity accruals every month and generates WPS SIF
              salary files. <a href={TRIAL_URL}>Start a 14-day free trial →</a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
