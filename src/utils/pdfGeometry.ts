export interface ExactPdfPageLayout {
  pageWidthMm: number;
  pageHeightMm: number;
  x: number;
  y: number;
  drawWidth: number;
  drawHeight: number;
}

export function computeExactPdfPageLayout(
  imgWidth: number,
  imgHeight: number,
  pageWidthMm = 210,
  marginMm = 3
): ExactPdfPageLayout {
  const safeWidth = imgWidth > 0 ? imgWidth : 740;
  const safeHeight = imgHeight > 0 ? imgHeight : 910;

  const drawWidth = Number((pageWidthMm - marginMm * 2).toFixed(2));
  const drawHeight = Number(((drawWidth * safeHeight) / safeWidth).toFixed(2));
  const pageHeightMm = Number((drawHeight + marginMm * 2).toFixed(2));

  return {
    pageWidthMm,
    pageHeightMm,
    x: marginMm,
    y: marginMm,
    drawWidth,
    drawHeight,
  };
}
