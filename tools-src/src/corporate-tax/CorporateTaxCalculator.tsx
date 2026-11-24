import { useState } from 'react';
import { TRIAL_URL, links } from '../components/Layout';
import { IconArrow, IconBolt, IconPercent } from '../components/icons';
import { Toggle } from '../generator/fields';
import { money } from '../generator/model';
import { amountInWords } from '../lib/words';
import { corporateTax } from './corporateTax';

const parse = (raw: string) => parseFloat(raw.replace(/,/g, '')) || 0;
const pos = (raw: string) => Math.max(parse(raw), 0);
const m = (n: number) => money(n, 'AED');

function Amount({ label, hint, value, onChange }: { label: string; hint?: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>{label} {hint && <em>({hint})</em>}</span>
      <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} placeholder="0.00" />
    </label>
  );
}

export function CorporateTaxCalculator() {
  const [rawProfit, setRawProfit] = useState('1000000');
  const [rawRevenue, setRawRevenue] = useState('5000000');
  const [rawAdd, setRawAdd] = useState('');
  const [rawExempt, setRawExempt] = useState('');
  const [rawLosses, setRawLosses] = useState('');
  const [electSbr, setElectSbr] = useState(false);

  const r = corporateTax({
    revenue: pos(rawRevenue), profit: parse(rawProfit), addBacks: pos(rawAdd), exempt: pos(rawExempt), losses: pos(rawLosses), electSbr,
  });

  const rows: [string, string, string][] = [
    ['Adjusted profit (profit + add-backs − exempt income)', m(r.adjusted), ''],
    ['Tax losses used (max 75%)', r.lossRelief ? `−${m(r.lossRelief)}` : m(0), ''],
    ['Taxable income', m(r.taxable), ''],
    ['Taxed at 0% (first AED 375,000)', m(r.zeroBand), ''],
    ['Taxed at 9%', m(r.taxedPortion), ''],
    ['Corporate Tax payable', m(r.tax), 'vat'],
    ['Effective rate on taxable income', `${(r.effective * 100).toFixed(2)}%`, ''],
  ];
  if (r.lossesCarried > 0) rows.push(['Tax losses to carry forward', m(r.lossesCarried), '']);

  return (
    <div className="wrap">
      <div className="calc">
        <section className="panel" aria-label="Calculator inputs">
          <div className="panel-body">
            <label className="field">
              <span>Accounting net profit for the tax period <em>(use a minus sign for a loss)</em></span>
              <div className="amount-field">
                <span className="cur">AED</span>
                <input inputMode="decimal" value={rawProfit} onChange={(e) => setRawProfit(e.target.value)} placeholder="0.00" />
              </div>
            </label>
            <Amount label="Revenue for the tax period" value={rawRevenue} onChange={setRawRevenue} />
            <div className="grid-2">
              <Amount label="Non-deductible expenses" hint="optional" value={rawAdd} onChange={setRawAdd} />
              <Amount label="Exempt income" hint="optional" value={rawExempt} onChange={setRawExempt} />
            </div>
            <Amount label="Tax losses brought forward" hint="optional" value={rawLosses} onChange={setRawLosses} />
            <div className="formula">
              Add back e.g. 50% of client entertainment and fines or penalties. Deduct exempt income such as qualifying dividends.
              Losses can offset up to 75% of taxable income.
            </div>
            {r.sbrEligible ? (
              <div className="cta-mini" style={{ marginTop: 0 }}>
                <span className="ic"><IconPercent /></span>
                <div>
                  <p>
                    Revenue is AED 3,000,000 or less, so this business may elect <strong>Small Business Relief</strong> and be treated as
                    having no taxable income, for tax periods ending on or before 31 December 2026.
                  </p>
                  <div style={{ marginTop: 10 }}>
                    <Toggle label="Elect Small Business Relief" checked={electSbr} onChange={setElectSbr} />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="panel result" aria-live="polite" aria-label="Result">
          <span className="big-label">Corporate Tax payable</span>
          <span className="big">{m(r.tax)}</span>
          {r.tax > 0 && <span className="calc-note" style={{ marginTop: 6 }}>{amountInWords(r.tax, 'AED')}</span>}
          {r.sbrApplied && <p className="calc-note">Small Business Relief elected: treated as having no taxable income for this period.</p>}
          <div className="result-rows">
            {rows.map(([label, value, cls]) => (
              <div key={label} className={cls}>
                <span>{label}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>
          {!r.sbrApplied && (
            <div className="formula">
              {`Tax = (${m(r.taxable)} − ${m(r.zeroBand)}) × 9% = ${m(r.tax)}`}
            </div>
          )}
          <p className="calc-note">
            Estimate only, not tax advice. Based on UAE Federal Decree-Law No. 47 of 2022 for a resident taxable person. It does not
            cover Qualifying Free Zone Persons, tax groups, transfer pricing or the interest deduction limit.
          </p>
          <a className="btn btn-ghost" href={links.vat} style={{ marginTop: 18 }}>
            UAE VAT calculator <IconArrow />
          </a>
          <div className="cta-mini">
            <span className="ic"><IconBolt /></span>
            <p>
              Closing your books for tax? Acodax prepares your VAT201 return figures, exports the FTA Audit File (FAF) and supports the
              9% Corporate Tax computation. <a href={TRIAL_URL}>Start a 14-day free trial →</a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
