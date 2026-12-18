export interface A4Placement {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function computeA4FitPlacement(
  imgWidth: number,
  imgHeight: number,
  pageWidthMm = 210,
  pageHeightMm = 297,
  marginMm = 8
): A4Placement {
  const maxWidth = pageWidthMm - marginMm * 2;
  const maxHeight = pageHeightMm - marginMm * 2;

  if (imgWidth <= 0 || imgHeight <= 0) {
    return { x: marginMm, y: marginMm, width: maxWidth, height: maxHeight };
  }

  const ratio = imgHeight / imgWidth;
  let drawWidth = maxWidth;
  let drawHeight = drawWidth * ratio;

  if (drawHeight > maxHeight) {
    drawHeight = maxHeight;
    drawWidth = drawHeight / ratio;
  }

  const x = (pageWidthMm - drawWidth) / 2;
  const y = marginMm;

  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    width: Number(drawWidth.toFixed(2)),
    height: Number(drawHeight.toFixed(2)),
  };
}
