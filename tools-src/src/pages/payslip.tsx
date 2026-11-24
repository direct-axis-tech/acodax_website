import { PayslipGenerator } from '../payslip/Payslip';
import { mountTool } from './ToolPage';

mountTool({
  kind: 'payslip',
  app: <PayslipGenerator />,
  crumb: 'Payslip generator',
  h1: 'Free Payslip Generator',
  intro:
    'Create clear monthly payslips with basic salary, allowances and deductions. Net pay is calculated for you and written in words. Download a PDF for each employee. No signup needed.',
  guide: (
    <>
      <h2>How to create a payslip</h2>
      <ol>
        <li><strong>Add your company</strong> name, address and logo.</li>
        <li><strong>Enter the employee</strong>: name, ID, designation, department, joining date and bank details.</li>
        <li><strong>Pick the pay period</strong> and pay date, and the working days and days paid.</li>
        <li><strong>Enter earnings</strong> such as basic salary, housing and transport allowances, and any <strong>deductions</strong> such as advances or unpaid leave.</li>
        <li><strong>Download the PDF</strong>. Click “New” next month to start the next payslip with the same pay lines.</li>
      </ol>
      <h3>What goes on a UAE payslip?</h3>
      <p>
        A good payslip shows the employer and employee details, the pay period, the basic salary and each allowance separately,
        every deduction, and the net amount paid. Showing basic salary separately matters in the UAE because end-of-service gratuity
        is calculated on basic pay.
      </p>
    </>
  ),
  faq: [
    ['Is the payslip generator free?', 'Yes. Create and download as many payslips as you need with no account.'],
    ['Can I add allowances and deductions?', 'Yes. Rename, add or remove any earnings and deduction lines. Gross pay, total deductions and net pay update instantly.'],
    ['Does it show net pay in words?', 'Yes. Net pay is written in words in the payslip currency, for example “UAE Dirhams Five Thousand Only”. You can switch this off.'],
    ['How do I make next month’s payslip?', 'Click “New”. The pay period moves to the following month, the payslip number goes up by one and the employee and pay lines are kept.'],
    ['Is employee data uploaded anywhere?', 'No. Payslips are made in your browser and the draft is saved only on this device. Nothing is sent to a server.'],
  ],
});
