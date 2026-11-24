import { VatCalculator } from '../vat/VatCalculator';
import { mountTool } from './ToolPage';

mountTool({
  kind: 'vat',
  app: <VatCalculator />,
  crumb: 'UAE VAT calculator',
  h1: 'UAE VAT Calculator',
  intro:
    'Add 5% VAT to a price or remove VAT from a VAT-inclusive amount, and see the net, VAT and gross figures instantly. Also works for Saudi Arabia (15%), Bahrain (10%), Oman (5%) or any custom rate.',
  guide: (
    <>
      <h2>How to calculate UAE VAT</h2>
      <h3>Adding VAT</h3>
      <p>Multiply the net amount by 5% to get the VAT, then add it on. For AED 1,000: VAT = 1,000 × 0.05 = AED 50, so the total is AED 1,050.</p>
      <h3>Removing VAT</h3>
      <p>
        Divide the VAT-inclusive amount by 1.05 to get the net amount. The difference is the VAT. For AED 1,050: net = 1,050 ÷ 1.05 = AED 1,000,
        and VAT = AED 50. Do not simply take 5% off the gross amount, which gives the wrong answer.
      </p>
      <h3>VAT rates in the GCC</h3>
      <ul>
        <li><strong>UAE:</strong> 5% standard rate</li>
        <li><strong>Saudi Arabia:</strong> 15%</li>
        <li><strong>Bahrain:</strong> 10%</li>
        <li><strong>Oman:</strong> 5%</li>
        <li><strong>Qatar and Kuwait:</strong> no VAT at present</li>
      </ul>
      <p>Some supplies are zero-rated or exempt. Check with your tax adviser or the Federal Tax Authority for your situation.</p>
    </>
  ),
  faq: [
    ['What is the VAT rate in the UAE?', 'The standard VAT rate in the UAE is 5%. Some supplies, such as certain exports, international transport and some education and healthcare, are zero-rated, and some, such as residential rent and local passenger transport, are exempt.'],
    ['How do I remove 5% VAT from a price?', 'Divide the VAT-inclusive price by 1.05. For example, AED 525 ÷ 1.05 = AED 500 net, so the VAT is AED 25.'],
    ['How do I add 5% VAT to a price?', 'Multiply the price by 1.05. For example, AED 500 × 1.05 = AED 525, of which AED 25 is VAT.'],
    ['Can I use this for Saudi VAT?', 'Yes. Choose the 15% Saudi Arabia rate, or type any custom rate.'],
    ['Is this calculator free?', 'Yes. It is free, needs no signup and runs entirely in your browser.'],
  ],
});
