import { Generator } from '../generator/Generator';
import { mountTool } from './ToolPage';

mountTool({
  kind: 'quotation',
  app: <Generator kind="quotation" />,
  crumb: 'Quotation generator',
  h1: 'Free Quotation & Estimate Generator',
  intro:
    'Send polished quotes that win work. Add your logo, line items, VAT, a validity date and terms, then download a PDF. When the client says yes, turn it into an invoice in one click.',
  guide: (
    <>
      <h2>How to make a quotation</h2>
      <ol>
        <li><strong>Choose a design</strong> and brand colour that matches your business.</li>
        <li><strong>Enter your details and your client’s</strong>, with your logo and TRN.</li>
        <li><strong>List what you are quoting</strong>: products or services, quantities, rates and VAT.</li>
        <li><strong>Set a validity date</strong> so the client knows how long your prices hold.</li>
        <li><strong>Add your terms</strong>, such as advance payment, delivery time and what is excluded.</li>
        <li><strong>Download the PDF</strong> and send it. Signature lines let the client sign and return it.</li>
      </ol>
      <h3>Quotation vs estimate vs invoice</h3>
      <p>
        A <strong>quotation</strong> is a fixed price offer that is valid for a set period. An <strong>estimate</strong> is an approximate
        price that may change. An <strong>invoice</strong> is a request for payment after the work is agreed or delivered. You can rename
        this document to “Estimate” using the Document title field, and use <em>Convert to invoice</em> once it is accepted.
      </p>
    </>
  ),
  faq: [
    ['Is the quotation generator free?', 'Yes. Create and download unlimited quotations and estimates for free, with no account needed.'],
    ['Can I make an estimate instead of a quotation?', 'Yes. Change the Document title to “Estimate” (or “Proforma Invoice”) and everything else works the same.'],
    ['How do I set how long the quote is valid?', 'Use the “Valid until” date in Quote details. It defaults to 15 days after the quote date and is printed on the quotation.'],
    ['Can I convert a quotation into an invoice?', 'Yes. Click “Convert to invoice”. The invoice generator opens with the same client, items and prices, and a new invoice number that references your quote.'],
    ['Where is my quotation saved?', 'Only in your browser on this device. Nothing is uploaded to a server. Download the PDF to keep a permanent copy.'],
    ['Can the client sign the quotation?', 'Yes. Turn on “Acceptance signature lines” to add spaces for the client’s signature and date.'],
  ],
});
