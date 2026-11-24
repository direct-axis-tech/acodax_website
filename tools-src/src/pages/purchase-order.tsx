import { Generator } from '../generator/Generator';
import { mountTool } from './ToolPage';

mountTool({
  kind: 'purchase-order',
  app: <Generator kind="purchase-order" />,
  crumb: 'Purchase order generator',
  h1: 'Free Purchase Order Generator',
  intro:
    'Raise a clear purchase order for your suppliers with items, quantities, prices, VAT, delivery date and terms. Download a PDF ready to send. No signup needed.',
  guide: (
    <>
      <h2>How to create a purchase order</h2>
      <ol>
        <li><strong>Add your company details</strong> as the buyer, with your logo and TRN.</li>
        <li><strong>Enter the vendor</strong> you are ordering from, and a delivery address if it differs from yours.</li>
        <li><strong>List the items</strong> with quantity, agreed unit price and VAT rate.</li>
        <li><strong>Set the delivery date</strong> and reference the vendor’s quotation if you have one.</li>
        <li><strong>Add your terms</strong>, then download the PDF. Sign it in the “Authorized by” space and send it to the vendor.</li>
      </ol>
      <h3>Why use purchase orders?</h3>
      <p>
        A purchase order fixes the price, quantity and delivery date before goods arrive. When the supplier’s invoice comes in you can
        check it against the PO and goods received, which stops overbilling and duplicate payments.
      </p>
    </>
  ),
  faq: [
    ['Is the purchase order generator free?', 'Yes. Create and download unlimited purchase orders with no account.'],
    ['What should a purchase order include?', 'Your details, the vendor’s details, a unique PO number, the order date, items with quantities and agreed prices, taxes, delivery date and address, payment terms and an authorised signature.'],
    ['Can I add a delivery address?', 'Yes. Use the “Ship to” field under the vendor details. It appears on the PO when filled in.'],
    ['How do I number purchase orders?', 'Numbers start at PO-0001. Click “New” to start the next PO with the number increased by one and your company details kept.'],
    ['Is my data stored on a server?', 'No. Everything runs in your browser and the draft is saved only on this device.'],
  ],
});
