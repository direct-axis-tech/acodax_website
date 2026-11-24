import { Generator } from '../generator/Generator';
import { mountTool } from './ToolPage';

mountTool({
  kind: 'receipt',
  app: <Generator kind="receipt" />,
  crumb: 'Receipt generator',
  h1: 'Free Receipt Generator',
  intro:
    'Issue a professional payment receipt for cash, card, cheque or bank transfer. Add your logo, what was paid for and VAT, then download a PDF. No signup needed.',
  guide: (
    <>
      <h2>How to make a receipt</h2>
      <ol>
        <li><strong>Add your business details</strong> and logo, including your TRN if you are VAT registered.</li>
        <li><strong>Enter who paid you</strong> under “Received from”.</li>
        <li><strong>Pick the payment method</strong> (cash, bank transfer, card, cheque or online) and the payment date.</li>
        <li><strong>List what the payment was for</strong>, with VAT if it applies, and add the invoice number it settles.</li>
        <li><strong>Download the PDF</strong> and send it to your customer. A PAID stamp is added for you, and you can remove it.</li>
      </ol>
      <h3>Receipt or invoice?</h3>
      <p>
        An <strong>invoice</strong> asks for payment. A <strong>receipt</strong> confirms that payment has been received. Many
        businesses issue an invoice first and then a receipt once the customer pays, quoting the invoice number on the receipt.
      </p>
    </>
  ),
  faq: [
    ['Is the receipt generator free?', 'Yes. Create and download as many receipts as you need, with no account and no watermark beyond an optional “Made with Acodax” footer.'],
    ['Can I make a cash receipt?', 'Yes. Choose “Cash” as the payment method. You can also choose bank transfer, card, cheque or online payment.'],
    ['Can I include VAT on a receipt?', 'Yes. Turn on tax, set the rate (5% for the UAE) and the receipt shows the VAT amount and the total received.'],
    ['How do I link a receipt to an invoice?', 'Enter the invoice number in the “Invoice no.” field. It is printed on the receipt so both sides can match the payment.'],
    ['Is my data uploaded anywhere?', 'No. The receipt is created in your browser and the draft is saved only on this device.'],
  ],
});
