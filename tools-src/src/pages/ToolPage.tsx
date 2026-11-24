import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Page, links, type ToolKey } from '../components/Layout';
import '../styles.css';

export interface ToolContent {
  kind: ToolKey;
  /** The interactive tool itself. */
  app: ReactNode;
  crumb: string;
  h1: string;
  intro: string;
  guide: ReactNode;
  faq: [string, string][];
}

function ToolPage({ c }: { c: ToolContent }) {
  return (
    <Page current={c.kind}>
      <section className="gen-hero">
        <div className="wrap">
          <div className="crumbs"><a href={links.home}>Tools</a><span>/</span><span>{c.crumb}</span></div>
          <h1>{c.h1}</h1>
          <p>{c.intro}</p>
        </div>
      </section>

      {c.app}

      <section className="content">
        <div className="wrap content-grid">
          <div className="prose">{c.guide}</div>
          <div className="prose faq">
            <h2>Frequently asked questions</h2>
            {c.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </Page>
  );
}

export function mountTool(c: ToolContent) {
  // FAQ structured data, generated from the same text that is shown on the page, unless index.html already has it.
  const hasFaq = [...document.querySelectorAll('script[type="application/ld+json"]')].some((s) => s.textContent?.includes('"FAQPage"'));
  if (!hasFaq) mountFaqLd(c.faq);

  createRoot(document.getElementById('app')!).render(
    <StrictMode>
      <ToolPage c={c} />
    </StrictMode>,
  );
}

function mountFaqLd(faq: ToolContent['faq']) {
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  });
  document.head.appendChild(ld);
}
