import type { InputHTMLAttributes, ReactNode } from 'react';
import { IconChevron } from '../components/icons';

export function Panel({ n, title, hint, open, children }: { n: number; title: string; hint?: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="panel" open={open}>
      <summary>
        <span className="num">{n}</span>
        <h2>{title}</h2>
        {hint && <span className="hint">{hint}</span>}
        <IconChevron className="chev" style={hint ? undefined : { marginLeft: 'auto' }} />
      </summary>
      <div className="panel-body">{children}</div>
    </details>
  );
}

export function Text({ label, value, onChange, multiline, rows = 3, ...rest }: {
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  return (
    <label className="field">
      <span>{label}</span>
      {multiline ? (
        <textarea value={value} rows={rows} placeholder={rest.placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...rest} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

/** Number input that tolerates an empty field while typing (stored as NaN → treated as 0). */
export function NumInput({ value, onChange, className = 'input', ...rest }: {
  value: number;
  onChange: (v: number) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'type'>) {
  return (
    <input
      {...rest}
      className={className}
      type="number"
      inputMode="decimal"
      step="any"
      min={0}
      value={Number.isFinite(value) ? value : ''}
      onChange={(e) => onChange(e.target.value === '' ? NaN : e.target.valueAsNumber)}
    />
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
