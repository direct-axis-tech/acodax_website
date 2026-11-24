import { ACCENTS, isoDate, nextNumber, uid, type DocState } from '../generator/model';

export interface PayLine {
  id: string;
  label: string;
  amount: number;
}

export interface Employee {
  name: string;
  id: string;
  designation: string;
  department: string;
  joinDate: string;
  bank: string;
  iban: string;
}

export interface Payslip {
  template: DocState['template'];
  accent: string;
  paper: 'a4' | 'letter';
  currency: string;
  logo: string;
  company: { name: string; address: string; email: string; phone: string };
  number: string;
  /** Pay period as YYYY-MM. */
  period: string;
  payDate: string;
  paymentMode: string;
  employee: Employee;
  workingDays: number;
  paidDays: number;
  earnings: PayLine[];
  deductions: PayLine[];
  notes: string;
  showWords: boolean;
  signatures: boolean;
  branding: boolean;
}

export const STORAGE_KEY = 'acodax-tools:payslip:v1';
export const PAYMENT_MODES = ['Bank transfer (WPS)', 'Bank transfer', 'Cash', 'Cheque'];

const line = (label: string, amount = 0): PayLine => ({ id: uid(), label, amount });
export const newLine = () => line('');

const monthOf = (d: Date) => isoDate(d).slice(0, 7);

export function defaults(): Payslip {
  const today = new Date();
  return {
    template: 'modern',
    accent: ACCENTS[0],
    paper: 'a4',
    currency: 'AED',
    logo: '',
    company: { name: '', address: '', email: '', phone: '' },
    number: 'PS-0001',
    period: monthOf(today),
    payDate: isoDate(today),
    paymentMode: PAYMENT_MODES[0],
    employee: { name: '', id: '', designation: '', department: '', joinDate: '', bank: '', iban: '' },
    workingDays: 30,
    paidDays: 30,
    earnings: [line('Basic salary'), line('Housing allowance'), line('Transport allowance'), line('Other allowances')],
    deductions: [line('Salary advance / loan'), line('Unpaid leave')],
    notes: 'This is a computer-generated payslip.',
    showWords: true,
    signatures: true,
    branding: true,
  };
}

/** Next month's payslip for the same employee: same pay lines, new period and number. */
export function nextMonth(p: Payslip): Payslip {
  const [y, m] = p.period.split('-').map(Number);
  const next = new Date(y || new Date().getFullYear(), m || 1, 1); // month index m = following month
  return { ...p, number: nextNumber(p.number), period: monthOf(next), payDate: isoDate(new Date()), paidDays: p.workingDays };
}

const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : 0);
export const sum = (xs: PayLine[]) => xs.reduce((a, x) => a + num(x.amount), 0);

export function totals(p: Payslip) {
  const gross = sum(p.earnings);
  const deductions = sum(p.deductions);
  return { gross, deductions, net: Math.round((gross - deductions) * 100) / 100 };
}

export function periodLabel(period: string) {
  const [y, m] = period.split('-').map(Number);
  if (!y || !m) return '';
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function load(): Payslip {
  const base = defaults();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<Payslip>;
    return {
      ...base,
      ...saved,
      company: { ...base.company, ...saved.company },
      employee: { ...base.employee, ...saved.employee },
    };
  } catch {
    return base;
  }
}

export function save(p: Payslip): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}
