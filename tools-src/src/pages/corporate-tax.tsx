import { CorporateTaxCalculator } from '../corporate-tax/CorporateTaxCalculator';
import { CT_FAQ } from '../corporate-tax/faq';
import { mountTool } from './ToolPage';

mountTool({
  kind: 'corporate-tax',
  app: <CorporateTaxCalculator />,
  crumb: 'UAE corporate tax calculator',
  h1: 'UAE Corporate Tax Calculator',
  intro:
    'Estimate UAE Corporate Tax under Federal Decree-Law No. 47 of 2022: 0% on the first AED 375,000 of taxable income and 9% above it. Adjust for non-deductible expenses, exempt income and tax losses, and check whether Small Business Relief applies.',
  guide: (
    <>
      <h2>How to calculate UAE Corporate Tax</h2>
      <ol>
        <li><strong>Start with accounting net profit</strong> from your financial statements for the tax period.</li>
        <li><strong>Add back non-deductible expenses</strong>, such as 50% of client entertainment and fines or penalties.</li>
        <li><strong>Deduct exempt income</strong>, such as qualifying dividends and qualifying participation gains.</li>
        <li><strong>Offset tax losses brought forward</strong>, up to 75% of the taxable income before relief.</li>
        <li><strong>Apply the rates:</strong> 0% on the first AED 375,000 and 9% on the rest.</li>
      </ol>
      <h3>Worked example</h3>
      <p>
        Taxable income of AED 1,000,000: the first AED 375,000 is taxed at 0% and the remaining AED 625,000 at 9%, so the
        tax is AED 56,250, an effective rate of 5.63%.
      </p>
      <h3>Small Business Relief</h3>
      <p>
        If revenue is AED 3,000,000 or less in the tax period (and in every earlier period), a resident business can elect Small
        Business Relief for tax periods ending on or before 31 December 2029 (extended from 2026 by Ministerial Decision No. 131 of 2026). It is then treated as having no taxable income, but it
        must still register and file a Corporate Tax return.
      </p>
    </>
  ),
  faq: CT_FAQ,
});
