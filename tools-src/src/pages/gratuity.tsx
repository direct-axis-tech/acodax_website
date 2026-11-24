import { GratuityCalculator } from '../gratuity/GratuityCalculator';
import { GRATUITY_FAQ } from '../gratuity/faq';
import { mountTool } from './ToolPage';

mountTool({
  kind: 'gratuity',
  app: <GratuityCalculator />,
  crumb: 'UAE gratuity calculator',
  h1: 'UAE Gratuity Calculator',
  intro:
    'Estimate end-of-service gratuity under the UAE Labour Law (Federal Decree-Law No. 33 of 2021). Enter the basic salary, start date and last working day to see the years of service, the 21-day and 30-day bands, the 2-year cap and the total in AED.',
  guide: (
    <>
      <h2>How UAE gratuity is calculated</h2>
      <ol>
        <li><strong>Work out the daily basic wage:</strong> basic monthly salary ÷ 30. Allowances are not included.</li>
        <li><strong>Count the years of service</strong> from the first day to the last working day, less any unpaid leave. Parts of a year count pro rata.</li>
        <li><strong>First five years:</strong> 21 days’ basic wage for each year.</li>
        <li><strong>After five years:</strong> 30 days’ basic wage for each further year.</li>
        <li><strong>Apply the cap:</strong> the total cannot exceed two years’ basic wage (24 × basic monthly salary).</li>
      </ol>
      <h3>Worked examples (basic salary AED 10,000)</h3>
      <ul>
        <li><strong>3 years:</strong> 21 × (10,000 ÷ 30) × 3 = AED 21,000</li>
        <li><strong>7 years:</strong> 5 × 7,000 + 2 × 10,000 = AED 55,000</li>
        <li><strong>30 years:</strong> AED 285,000 before the cap, so AED 240,000 is paid</li>
      </ul>
      <h3>Who these rules apply to</h3>
      <p>
        Article 51 covers full-time employees in the UAE private sector, including most free zones. Employees in the DIFC and ADGM
        have their own employment laws, and federal and local government employees follow separate pension and gratuity rules.
        Employers may also offer a recognised savings scheme instead of gratuity. Check with MOHRE or a legal adviser for your case.
      </p>
    </>
  ),
  faq: GRATUITY_FAQ,
});
