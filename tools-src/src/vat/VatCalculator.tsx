import { useEffect, useState } from 'react';
import { links, toast } from '../components/Layout';
import { IconArrow } from '../components/icons';
import { CURRENCIES, money } from '../generator/model';

type Mode = 'add' | 'remove';

const PRESETS: { rate: number; label: string }[] = [
  { rate: 5, label: 'UAE' },
  { rate: 15, label: 'Saudi Arabia' },
  { rate: 10, label: 'Bahrain' },
  { rate: 5, label: 'Oman' },
];
const QUICK = [100, 500, 1000, 5000, 10000, 50000];
const KEY = 'acodax-tools:vat:v1';

/** Remembered per visitor for convenience only; the calculator works without it. */
function loadPrefs(): { mode: Mode; rate: number; currency: string } {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { mode: v.mode === 'remove' ? 'remove' : 'add', rate: Number.isFinite(v.rate) ? v.rate : 5, currency: v.currency || 'AED' };
  } catch {
    return { mode: 'add', rate: 5, currency: 'AED' };
  }
}

export function split(amount: number, rate: number, mode: Mode) {
  const r = rate / 100;
  if (mode === 'add') return { net: amount, vat: amount * r, gross: amount * (1 + r) };
  const net = amount / (1 + r);
  return { net, vat: amount - net, gross: amount };
}

function decimals(currency: string) {
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2; } catch { return 2; }
}

export function VatCalculator() {
  const [prefs] = useState(loadPrefs);
  const [mode, setMode] = useState<Mode>(prefs.mode);
  const [rate, setRate] = useState(prefs.rate);
  const [preset, setPreset] = useState(() => PRESETS.findIndex((x) => x.rate === prefs.rate));
  const [currency, setCurrency] = useState(prefs.currency);
  const [raw, setRaw] = useState('1000');

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ mode, rate, currency })); } catch { /* not essential */ }
  }, [mode, rate, currency]);

  const amount = Math.max(parseFloat(raw.replace(/,/g, '')) || 0, 0);
  const safeRate = Number.isFinite(rate) ? Math.max(rate, 0) : 0;
  const { net, vat, gross } = split(amount, safeRate, mode);
  const m = (n: number) => money(n, currency);
  const dp = decimals(currency);

  const copy = async (label: string, n: number) => {
    try {
      await navigator.clipboard.writeText(n.toFixed(dp));
      toast(`${label} copied: ${n.toFixed(dp)}`);
    } catch {
      toast('Copy is not available in this browser.');
    }
  };

  const rows: [string, number, string][] = [
    ['Amount excluding VAT', net, ''],
    [`VAT at ${safeRate}%`, vat, 'vat'],
    ['Amount including VAT', gross, ''],
  ];

  return (
    <div className="wrap">
      <div className="calc">
        <section className="panel" aria-label="Calculator inputs">
          <div className="panel-body">
            <div className="seg-lg" role="group" aria-label="Calculation">
              <button type="button" aria-pressed={mode === 'add'} onClick={() => setMode('add')}>Add VAT</button>
              <button type="button" aria-pressed={mode === 'remove'} onClick={() => setMode('remove')}>Remove VAT</button>
            </div>

            <div className="field">
              <span>{mode === 'add' ? 'Amount before VAT (net)' : 'Amount including VAT (gross)'}</span>
              <div className="amount-field">
                <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Currency">
                  {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value)} aria-label="Amount" placeholder="0.00" />
              </div>
            </div>

            <div className="field">
              <span>VAT rate</span>
              <div className="rates" role="group" aria-label="VAT rate">
                {PRESETS.map((p, i) => (
                  <button key={p.label} type="button" className="chip-btn" aria-pressed={preset === i} onClick={() => { setPreset(i); setRate(p.rate); }}>
                    {p.rate}% <small>{p.label}</small>
                  </button>
                ))}
                <input
                  className="input"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  aria-label="Custom VAT rate percent"
                  placeholder="Custom %"
                  value={preset === -1 && Number.isFinite(rate) ? rate : ''}
                  onChange={(e) => { setPreset(-1); setRate(e.target.value === '' ? NaN : e.target.valueAsNumber); }}
                />
              </div>
            </div>

            <div className="field">
              <span>Quick amounts <em>(click a row to use it)</em></span>
              <div className="ref-wrap">
                <table className="ref-table">
                  <thead><tr><th>{mode === 'add' ? 'Net' : 'Gross'}</th><th>VAT</th><th>{mode === 'add' ? 'Gross' : 'Net'}</th></tr></thead>
                  <tbody>
                    {QUICK.map((q) => {
                      const s = split(q, safeRate, mode);
                      return (
                        <tr key={q} onClick={() => setRaw(String(q))}>
                          <td>{q.toLocaleString('en-US')}</td>
                          <td>{s.vat.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })}</td>
                          <td>{(mode === 'add' ? s.gross : s.net).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section className="panel result" aria-live="polite" aria-label="Result">
          <span className="big-label">{mode === 'add' ? 'Total including VAT' : 'Amount excluding VAT'}</span>
          <span className="big">{m(mode === 'add' ? gross : net)}</span>
          <div className="result-rows">
            {rows.map(([label, n, cls]) => (
              <div key={label} className={cls}>
                <span>{label}</span>
                <b>{m(n)}</b>
                <button type="button" className="copy" onClick={() => copy(label, n)}>Copy</button>
              </div>
            ))}
          </div>
          <div className="formula">
            {mode === 'add'
              ? `VAT = ${amount.toLocaleString('en-US')} × ${safeRate}% = ${vat.toFixed(dp)}`
              : `Net = ${amount.toLocaleString('en-US')} ÷ ${(1 + safeRate / 100).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')} = ${net.toFixed(dp)}`}
          </div>
          <a className="btn btn-ghost" href={links.invoice} style={{ marginTop: 18 }}>
            Create a tax invoice <IconArrow />
          </a>
        </section>
      </div>
    </div>
  );
}
