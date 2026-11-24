/** Copies the on-screen paper out of its scaled preview so it renders at true size. */
function detachedCopy(paper: HTMLElement, cls: string) {
  const copy = paper.cloneNode(true) as HTMLElement;
  copy.classList.add(cls);
  return copy;
}

export async function downloadPdf(paper: HTMLElement, filename: string, format: 'a4' | 'letter') {
  // Loaded on demand: the PDF library is large and only needed at click time.
  const { default: html2pdf } = await import('html2pdf.js');
  await document.fonts?.ready;

  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-10000px;top:0;z-index:-1;';
  const copy = detachedCopy(paper, 'exporting');
  holder.appendChild(copy);
  document.body.appendChild(holder);
  try {
    await html2pdf()
      .set({
        margin: [10, 0, 10, 0],
        filename,
        image: { type: 'jpeg', quality: 0.97 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', windowWidth: copy.offsetWidth },
        jsPDF: { unit: 'mm', format, orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.p-bottom', '.p-sign', '.p-block', '.p-foot'] },
      })
      .from(copy)
      .save();
  } finally {
    holder.remove();
  }
}

export function printPaper(paper: HTMLElement) {
  const copy = detachedCopy(paper, 'paper-print');
  document.body.appendChild(copy);
  const cleanup = () => { copy.remove(); window.removeEventListener('afterprint', cleanup); };
  window.addEventListener('afterprint', cleanup);
  window.print();
  setTimeout(cleanup, 1000);
}
