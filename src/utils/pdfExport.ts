import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { computeA4FitPlacement } from './pdfGeometry';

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

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const placement = computeA4FitPlacement(width, height);
  pdf.addImage(
    dataUrl,
    'PNG',
    placement.x,
    placement.y,
    placement.width,
    placement.height,
    undefined,
    'FAST'
  );
  pdf.save(fileName);
}
