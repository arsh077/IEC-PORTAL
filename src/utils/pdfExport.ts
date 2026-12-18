import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { computeExactPdfPageLayout } from './pdfGeometry';

async function waitForImages(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    })
  );
}

export async function exportCertificateToPdf(
  element: HTMLElement,
  fileName: string
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  await waitForImages(element);

  const width = element.offsetWidth || 740;
  const height = element.scrollHeight || element.offsetHeight || 910;

  const dataUrl = await toPng(element, {
    cacheBust: true,
    backgroundColor: '#ffffff',
    pixelRatio: 3,
    width,
    height,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
      boxShadow: 'none',
    },
  });

  const layout = computeExactPdfPageLayout(width, height, 210, 3);
  const orientation = layout.pageHeightMm >= layout.pageWidthMm ? 'portrait' : 'landscape';

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [layout.pageWidthMm, layout.pageHeightMm],
    compress: true,
  });

  pdf.addImage(
    dataUrl,
    'PNG',
    layout.x,
    layout.y,
    layout.drawWidth,
    layout.drawHeight,
    undefined,
    'FAST'
  );
  pdf.save(fileName);
}
