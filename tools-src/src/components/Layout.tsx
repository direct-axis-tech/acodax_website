import { useEffect, useState, type ReactNode } from 'react';
import { IconMoon, IconSun } from './icons';

// Public page path. Not import.meta.env.BASE_URL: in production that is the plugin folder the assets load from.
const BASE = '/tools/';
export const ACODAX_URL = '/';
export const PRICING_URL = '/pricing.html';
export const SIGNIN_URL = 'https://app.acodax.com/login';
export const TRIAL_URL = 'https://app.acodax.com/register?utm_source=website&utm_medium=tools&utm_campaign=free_trial';

export const links = {
  home: BASE,
  invoice: `${BASE}invoice-generator/`,
  quotation: `${BASE}quotation-generator/`,
  receipt: `${BASE}receipt-generator/`,
  'purchase-order': `${BASE}purchase-order-generator/`,
  payslip: `${BASE}payslip-generator/`,
  vat: `${BASE}vat-calculator/`,
  gratuity: `${BASE}gratuity-calculator/`,
  'corporate-tax': `${BASE}corporate-tax-calculator/`,
};
export type ToolKey = Exclude<keyof typeof links, 'home'>;

const FOOTER_TOOLS: [ToolKey, string][] = [
  ['invoice', 'Invoice generator'],
  ['quotation', 'Quotation generator'],
  ['receipt', 'Receipt generator'],
  ['purchase-order', 'Purchase order generator'],
  ['payslip', 'Payslip generator'],
  ['vat', 'UAE VAT calculator'],
  ['gratuity', 'UAE gratuity calculator'],
  ['corporate-tax', 'UAE corporate tax calculator'],
];

function ThemeToggle() {
  const toggle = () => {
    const html = document.documentElement;
    const current = html.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    html.dataset.theme = next;
    try { localStorage.setItem('acx-theme', next); } catch { /* storage unavailable */ }
  };
  return (
    <button type="button" className="icon-btn theme-toggle" onClick={toggle} aria-label="Toggle dark mode">
      <IconSun className="sun" />
      <IconMoon className="moon" />
    </button>
  );
}

export function Header({ current }: { current?: ToolKey }) {
  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href={ACODAX_URL} aria-label="Acodax home">
          <img className="logo-light" src="/assets/images/acodax-logo.png" alt="Acodax" width={122} height={28} />
          <img className="logo-dark" src="/assets/images/acodax-logo-white.png" alt="" width={122} height={28} />
        </a>
        <a className="brand-tools" href={links.home}>Free tools</a>
        <nav className="nav" aria-label="Main">
          <a className="link hide-md" href="/modules.html">Product</a>
          <a className="link hide-md" href="/aira.html">Aira AI</a>
          <a className="link hide-md" href={links.home} aria-current={current ? undefined : 'page'}>All tools</a>
          <a className="link hide-md" href={PRICING_URL}>Pricing</a>
          <a className="link hide-md" href="/contact.html">Contact</a>
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <a className="link hide-sm" href={SIGNIN_URL}>Log in</a>
          <a className="btn btn-primary btn-sm" href={TRIAL_URL}>Start free trial</a>
          <details className="mnav">
            <summary aria-label="Open menu"><span /><span /><span /></summary>
            <div className="mnav-panel">
              <a href="/modules.html">Product</a>
              <a href="/aira.html">Aira AI</a>
              <a href={links.home}>All free tools</a>
              {FOOTER_TOOLS.map(([k, label]) => <a key={k} href={links[k]} className="sub">{label}</a>)}
              <a href={PRICING_URL}>Pricing</a>
              <a href="/contact.html">Contact</a>
              <a href={SIGNIN_URL}>Log in</a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

const SITE_LINKS: [string, string][] = [
  ['/modules.html', 'All modules'],
  ['/aira.html', 'Aira AI assistant'],
  ['/pricing.html', 'Pricing'],
  ['/blog.html', 'Blog'],
  ['/contact.html', 'Contact sales'],
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-about">
            <a className="brand" href={ACODAX_URL} aria-label="Acodax home">
              <img className="logo-light" src="/assets/images/acodax-logo.png" alt="Acodax" width={122} height={28} loading="lazy" />
              <img className="logo-dark" src="/assets/images/acodax-logo-white.png" alt="" width={122} height={28} loading="lazy" />
            </a>
            <p>Free business tools from Acodax, the AI-powered cloud ERP for the UAE and GCC. Your data never leaves your browser.</p>
          </div>
          <div>
            <h4>Free tools</h4>
            <ul>
              <li><a href={links.home}>All free tools</a></li>
              {FOOTER_TOOLS.map(([k, label]) => <li key={k}><a href={links[k]}>{label}</a></li>)}
            </ul>
          </div>
          <div>
            <h4>Acodax</h4>
            <ul>
              {SITE_LINKS.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}
              <li><a href={TRIAL_URL}>Start free trial</a></li>
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} Acodax · Direct Axis Technology LLC, Dubai.</span>
          <nav aria-label="Legal"><a href="/privacy-policy.html">Privacy</a><a href="/terms.html">Terms</a></nav>
        </div>
      </div>
    </footer>
  );
}

export function Page({ children, current }: { children: ReactNode; current?: ToolKey }) {
  return (
    <>
      <Header current={current} />
      <main>{children}</main>
      <Footer />
      <Toaster />
    </>
  );
}

/* ---------- Toasts ---------- */
type Toast = { id: number; msg: string; action?: string; onAction?: () => void };
type Push = (t: Omit<Toast, 'id'>, timeout?: number) => void;
let push: Push | null = null;
// Toasts raised before the Toaster mounts (e.g. from a sibling's first effect) wait here.
const queued: Parameters<Push>[] = [];
let toastId = 0;

export function toast(msg: string, opts: { action?: string; onAction?: () => void; timeout?: number } = {}) {
  const args: Parameters<Push> = [{ msg, action: opts.action, onAction: opts.onAction }, opts.timeout];
  if (push) push(...args);
  else queued.push(args);
}

function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    push = (t, timeout = 3200) => {
      const id = ++toastId;
      setItems((xs) => [...xs, { ...t, id }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), timeout);
    };
    queued.splice(0).forEach((args) => push!(...args));
    return () => { push = null; };
  }, []);
  return (
    <div className="toast-host" role="status" aria-live="polite">
      {items.map((t) => (
        <div className="toast" key={t.id}>
          {t.msg}
          {t.action && (
            <button type="button" onClick={() => { setItems((xs) => xs.filter((x) => x.id !== t.id)); t.onAction?.(); }}>
              {t.action}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
