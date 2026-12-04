/**
 * Geometry, Vietnamese typography & price formatting helpers for SVG Sticker Renderers
 */

/**
 * Generates points string for a regular polygon (e.g. 6-sided hexagon).
 * rotationDeg = -90 produces a pointy-top hexagon with tall vertical left/right walls.
 */
export function getRegularPolygonPoints(
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  rotationDeg = -90,
  scaleX = 1,
  scaleY = 1
): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angleRad = ((rotationDeg + (360 / sides) * i) * Math.PI) / 180;
    const x = cx + radius * Math.cos(angleRad) * scaleX;
    const y = cy + radius * Math.sin(angleRad) * scaleY;
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join(' ');
}

/**
 * Generates points string for a 5-point star centered at (cx, cy)
 */
export function getFivePointStarPoints(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  rotationDeg = 0
): string {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angleDeg = -90 + i * 36 + rotationDeg;
    const angleRad = (angleDeg * Math.PI) / 180;
    const x = cx + r * Math.cos(angleRad);
    const y = cy + r * Math.sin(angleRad);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return points.join(' ');
}

/**
 * Generates a jagged starburst/badge polygon (great for flash sales & events)
 */
export function getStarburstPoints(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  spikes = 20,
  rotationDeg = 0
): string {
  const points: string[] = [];
  const total = spikes * 2;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angleRad = ((rotationDeg + (360 / total) * i) * Math.PI) / 180;
    const x = cx + r * Math.cos(angleRad);
    const y = cy + r * Math.sin(angleRad);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return points.join(' ');
}

/**
 * Wraps Vietnamese text nicely along spaces into up to `maxLines` lines
 */
export function wrapTextLines(text: string, maxCharsPerLine: number, maxLines = 2): string[] {
  const cleaned = (text || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];
  if (cleaned.length <= maxCharsPerLine || maxLines <= 1) {
    return [cleaned];
  }

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word);
        current = '';
      }
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }

  // Collect remaining words into the last line
  const usedWordsCount = lines.reduce((acc, l) => acc + l.split(' ').length, 0);
  const remainingWords = words.slice(usedWordsCount);
  if (remainingWords.length > 0) {
    lines.push(remainingWords.join(' '));
  } else if (current) {
    lines.push(current);
  }

  return lines.slice(0, maxLines);
}

/**
 * Auto-fits font size based on string length & user fontScale multiplier
 */
export function computeAutoFontSize(
  text: string,
  baseSize: number,
  comfortLength: number,
  minSize: number,
  fontScale = 1
): number {
  const len = (text || '').trim().length;
  let size = baseSize;
  if (len > comfortLength) {
    const ratio = comfortLength / len;
    size = Math.max(minSize, baseSize * Math.pow(ratio, 0.82));
  }
  return Math.round(size * fontScale * 10) / 10;
}

/**
 * Parses numeric digits out of a price string (e.g. "12.990.000đ" -> 12990000)
 */
export function parseNumericPrice(raw: string): number | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  // Support "5,99" or "5.99" million format
  if (trimmed.includes('tr') || trimmed.includes('triệu')) {
    const match = trimmed.replace(/\./g, '').replace(',', '.').match(/[\d.]+/);
    if (match) {
      const val = parseFloat(match[0]);
      if (!isNaN(val)) return Math.round(val * 1_000_000);
    }
  }
  if (trimmed.endsWith('k')) {
    const match = trimmed.replace(/\./g, '').replace(',', '.').match(/[\d.]+/);
    if (match) {
      const val = parseFloat(match[0]);
      if (!isNaN(val)) return Math.round(val * 1_000);
    }
  }
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return null;
  const num = parseInt(digits, 10);
  return isNaN(num) ? null : num;
}

/**
 * Formats integer VND cleanly: 8990000 -> "8.990.000"
 */
export function formatDotNumber(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return raw || '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Calculates integer discount percentage between old & new price
 */
export function calculateDiscountPercent(oldPriceRaw: string, newPriceRaw: string): string | null {
  const oldVal = parseNumericPrice(oldPriceRaw);
  const newVal = parseNumericPrice(newPriceRaw);
  if (!oldVal || !newVal || oldVal <= newVal) return null;
  const pct = Math.round(((oldVal - newVal) / oldVal) * 100);
  if (pct <= 0 || pct >= 100) return null;
  return `-${pct}%`;
}

/**
 * Returns monochrome-safe ink colors when monochromePrint is enabled
 */
export function resolvePalette(style: {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentTextColor: string;
  monochromePrint: boolean;
}) {
  if (style.monochromePrint) {
    return {
      primary: '#000000',
      secondary: '#e5e7eb',
      bg: '#ffffff',
      text: '#000000',
      accentText: '#ffffff',
      mutedText: '#1f2937',
      highlightFill: '#ffffff',
      highlightText: '#000000',
      isMono: true,
    };
  }
  return {
    primary: style.primaryColor || '#003DA5',
    secondary: style.secondaryColor || '#FFD400',
    bg: style.backgroundColor || '#ffffff',
    text: style.textColor || '#0B1F4D',
    accentText: style.accentTextColor || '#ffffff',
    mutedText: '#475569',
    highlightFill: style.secondaryColor || '#FFD400',
    highlightText: '#111111',
    isMono: false,
  };
}
