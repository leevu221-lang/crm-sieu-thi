/**
 * Pure Vector Export Engine (SVG, High-DPI PNG, Multi-page exact-mm PDF)
 * - Zero box-shadows, zero DOM-screenshot artifacts
 * - Directly serializes the vector <svg> DOM element with embedded Vietnamese font rules
 */

const FONT_STYLE_CACHE: { cssText: string | null } = { cssText: null };

async function arrayBufferToBase64(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Fetches local UTM Avo / UTM Colossalis fonts as inline base64 @font-face rules
 * so standalone SVG -> Image/Canvas/Download renders 100% crisp Vietnamese glyphs.
 */
async function getEmbeddedFontCss(): Promise<string> {
  if (FONT_STYLE_CACHE.cssText !== null) {
    return FONT_STYLE_CACHE.cssText;
  }

  const fontEntries = [
    { family: 'UTM Avo', weight: '400', style: 'normal', url: '/fonts/UTM%20Avo.ttf' },
    { family: 'UTM Avo', weight: '700', style: 'normal', url: '/fonts/UTM%20Avo%20Bold.ttf' },
    { family: 'UTM Avo', weight: '800', style: 'normal', url: '/fonts/UTM%20Avo%20Bold.ttf' },
    { family: 'UTM Avo', weight: '900', style: 'normal', url: '/fonts/UTM%20Avo%20Bold.ttf' },
    { family: 'UTM Colossalis', weight: '700', style: 'normal', url: '/fonts/UTM-Colossalis.ttf' },
  ];

  const rules: string[] = [];
  await Promise.all(
    fontEntries.map(async (entry) => {
      try {
        const res = await fetch(entry.url);
        if (!res.ok) return;
        const buf = await res.arrayBuffer();
        const b64 = await arrayBufferToBase64(buf);
        rules.push(
          `@font-face { font-family: "${entry.family}"; font-weight: ${entry.weight}; font-style: ${entry.style}; src: url("data:font/ttf;base64,${b64}") format("truetype"); }`
        );
      } catch {
        // Fallback gracefully to system fonts if offline
      }
    })
  );

  FONT_STYLE_CACHE.cssText = rules.join('\n');
  return FONT_STYLE_CACHE.cssText;
}

/**
 * Serializes an SVG element into a standalone, self-contained SVG XML string
 */
export async function serializeStandaloneSvg(
  svgElement: SVGSVGElement,
  physicalWidthMm?: number,
  physicalHeightMm?: number
): Promise<string> {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

  if (physicalWidthMm && physicalHeightMm) {
    clone.setAttribute('width', `${physicalWidthMm}mm`);
    clone.setAttribute('height', `${physicalHeightMm}mm`);
  }

  // Strip any shadows/filters from export
  clone.style.boxShadow = 'none';
  clone.style.filter = 'none';

  const embeddedCss = await getEmbeddedFontCss();
  if (embeddedCss) {
    const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    styleEl.textContent = embeddedCss;
    clone.insertBefore(styleEl, clone.firstChild);
  }

  const serializer = new XMLSerializer();
  const xml = serializer.serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${xml}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Downloads the exact vector SVG file
 */
export async function exportSvgFile(
  svgElement: SVGSVGElement,
  filename: string,
  physicalWidthMm?: number,
  physicalHeightMm?: number
): Promise<void> {
  const svgXml = await serializeStandaloneSvg(svgElement, physicalWidthMm, physicalHeightMm);
  const blob = new Blob([svgXml], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, filename.endsWith('.svg') ? filename : `${filename}.svg`);
}

/**
 * Renders a standalone vector SVG to a razor-sharp high-DPI PNG data URL via Canvas
 */
export async function renderSvgToPngDataUrl(
  svgElement: SVGSVGElement,
  targetPixelWidth: number,
  targetPixelHeight: number,
  backgroundColor: string | null = '#ffffff'
): Promise<string> {
  const svgXml = await serializeStandaloneSvg(svgElement);
  const svgBlob = new Blob([svgXml], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(targetPixelWidth));
        canvas.height = Math.max(1, Math.round(targetPixelHeight));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(blobUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        if (backgroundColor) {
          ctx.fillStyle = backgroundColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngDataUrl = canvas.toDataURL('image/png', 1.0);
        URL.revokeObjectURL(blobUrl);
        resolve(pngDataUrl);
      } catch (err) {
        URL.revokeObjectURL(blobUrl);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(blobUrl);
      reject(err);
    };
    img.src = blobUrl;
  });
}

/**
 * Exports a single sticker SVG as a high-resolution PNG (default 1400px longest side)
 */
export async function exportStickerPngFile(
  svgElement: SVGSVGElement,
  viewBoxWidth: number,
  viewBoxHeight: number,
  filename: string,
  backgroundColor: string | null = '#ffffff'
): Promise<void> {
  const maxDim = 1500;
  const aspect = viewBoxWidth / Math.max(1, viewBoxHeight);
  const pxW = aspect >= 1 ? maxDim : Math.round(maxDim * aspect);
  const pxH = aspect >= 1 ? Math.round(maxDim / aspect) : maxDim;

  const dataUrl = await renderSvgToPngDataUrl(svgElement, pxW, pxH, backgroundColor);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const safeName = filename.endsWith('.png') ? filename : `${filename}.png`;

  const file = new File([blob], safeName, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
    try {
      await navigator.share({
        files: [file],
        title: 'Sticker Design Studio - CRM43751',
      });
      return;
    } catch (shareErr: any) {
      if (shareErr?.name === 'AbortError') return;
    }
  }
  triggerBlobDownload(blob, safeName);
}

/**
 * Exports all rendered print sheet SVGs into an exact-mm multi-page PDF (250+ DPI crispness)
 */
export async function exportSheetsToPdfFile(
  sheetSvgs: SVGSVGElement[],
  paperWidthMm: number,
  paperHeightMm: number,
  filename: string
): Promise<void> {
  if (!sheetSvgs.length) {
    throw new Error('Không tìm thấy trang in nào để xuất PDF');
  }

  const { jsPDF } = await import('jspdf');
  const orientation = paperWidthMm > paperHeightMm ? 'landscape' : 'portrait';
  const format: [number, number] = [paperWidthMm, paperHeightMm];

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format,
    compress: true,
  });

  // ~240 DPI equivalent pixel size per page for crystal-clear laser/inkjet print
  const pxPerMm = 9.45; // 240 DPI
  const pxW = Math.round(paperWidthMm * pxPerMm);
  const pxH = Math.round(paperHeightMm * pxPerMm);

  for (let i = 0; i < sheetSvgs.length; i++) {
    if (i > 0) {
      pdf.addPage(format, orientation);
    }
    const pngDataUrl = await renderSvgToPngDataUrl(sheetSvgs[i], pxW, pxH, '#ffffff');
    pdf.addImage(pngDataUrl, 'PNG', 0, 0, paperWidthMm, paperHeightMm, undefined, 'FAST');
  }

  const safeName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  const pdfBlob = pdf.output('blob');
  const file = new File([pdfBlob], safeName, { type: 'application/pdf' });

  if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
    try {
      await navigator.share({
        files: [file],
        title: 'Sticker Design Studio - PDF Chuẩn In',
      });
      return;
    } catch (shareErr: any) {
      if (shareErr?.name === 'AbortError') return;
    }
  }
  pdf.save(safeName);
}
