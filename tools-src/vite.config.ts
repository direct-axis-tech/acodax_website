import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Built into ../tools/ and served as static files at acodax.com/tools/… alongside the main site.
// Each tool is its own HTML entry so search engines get a real page per tool.
export default defineConfig(() => ({
  base: '/tools/',
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, '../tools'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 700, // html2pdf is lazy-loaded on "Download PDF" only
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        invoice: resolve(__dirname, 'invoice-generator/index.html'),
        quotation: resolve(__dirname, 'quotation-generator/index.html'),
        receipt: resolve(__dirname, 'receipt-generator/index.html'),
        purchaseOrder: resolve(__dirname, 'purchase-order-generator/index.html'),
        payslip: resolve(__dirname, 'payslip-generator/index.html'),
        vat: resolve(__dirname, 'vat-calculator/index.html'),
        gratuity: resolve(__dirname, 'gratuity-calculator/index.html'),
        corporateTax: resolve(__dirname, 'corporate-tax-calculator/index.html'),
      },
    },
  },
}));
