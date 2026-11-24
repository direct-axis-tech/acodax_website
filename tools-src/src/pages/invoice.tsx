import { Generator } from '../generator/Generator';
import { mountTool } from './ToolPage';

mountTool({
  kind: 'invoice',
  app: <Generator kind="invoice" />,
  crumb: 'Invoice generator',
  h1: 'Free Invoice Generator',
  intro:
    'Create a professional invoice in under a minute. Add your logo, line items and VAT, see a live preview, and download a PDF. No signup, nothing to install.',
  guide: (
    <>
      <h2>How to create an invoice</h2>
      <ol>
        <li><strong>Pick a design.</strong> Choose Modern, Classic or Minimal and set your brand colour.</li>
        <li><strong>Add your details.</strong> Upload your logo and enter your business and client details, including TRN if you are VAT registered.</li>
        <li><strong>Add line items.</strong> Enter each product or service with quantity, rate and VAT rate. Totals and tax update instantly.</li>
        <li><strong>Add payment details.</strong> Include bank details, payment terms and any notes.</li>
        <li><strong>Download.</strong> Click <em>Download PDF</em> to save, email or print your invoice.</li>
      </ol>
      <h3>What should a UAE tax invoice include?</h3>
      <p>
        A UAE tax invoice should show the words “Tax Invoice”, the supplier’s name, address and TRN, the customer’s details
        (and TRN where applicable), a sequential invoice number, the date of issue, a description of the goods or services,
        the quantity, unit price, VAT rate and VAT amount, and the total payable in AED. The generator includes fields for all of these.
      </p>
    </>
  ),
  faq: [
    ['Is this invoice generator really free?', 'Yes. You can create and download as many invoices as you like with no signup and no watermark beyond an optional “Made with Acodax” footer that you can switch off.'],
    ['Is my data stored on your servers?', 'No. Everything happens in your browser. Your draft is saved only in this browser on this device so you can come back to it, and nothing is uploaded.'],
    ['Can I add VAT or other taxes?', 'Yes. Turn on tax, set the tax name (VAT, GST, Sales tax) and a default rate, and change the rate on any line. The invoice shows a separate total for each rate.'],
    ['Can I add my company logo?', 'Yes. Drag and drop a PNG, JPG or SVG logo, or click to upload. It appears at the top of your invoice and in the PDF.'],
    ['How do I make the next invoice?', 'Click “New”. Your business details, logo, design and payment details are kept, the invoice number goes up by one, and the client and items are cleared.'],
    ['Can I record a partial payment?', 'Yes. Enter the amount already paid and the invoice shows the balance due. You can also add a PAID stamp.'],
  ],
});
