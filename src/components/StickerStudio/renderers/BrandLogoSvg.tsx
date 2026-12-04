import React from 'react';
import { BrandConfig, StickerStyleConfig } from '../types';

interface BrandLogoSvgProps {
  brand: BrandConfig;
  style: StickerStyleConfig;
  cx: number;
  cy: number;
  maxWidth: number;
  maxHeight: number;
  /** 'on-light' renders dark/brand ink; 'on-dark' renders light/yellow ink */
  surface?: 'on-light' | 'on-dark';
  compact?: boolean;
}

/**
 * Dynamic Brand Mark SVG renderer.
 * Brand identity is NEVER hardcoded inside sticker templates:
 * - Supports Điện Máy Xanh, Thế Giới Di Động, Custom Store Name, and optional uploaded logo
 * - Adapts automatically between Laser Monochrome (B&W) and Full Brand Color
 * - Respects per-template showLogo & showStoreName toggles
 */
export const BrandLogoSvg: React.FC<BrandLogoSvgProps> = ({
  brand,
  style,
  cx,
  cy,
  maxWidth,
  maxHeight,
  surface = 'on-light',
  compact = false,
}) => {
  if (!style.showLogo && !style.showStoreName) {
    return null;
  }

  const isMono = style.monochromePrint;
  const isOnDark = surface === 'on-dark';

  const primaryInk = isMono
    ? isOnDark
      ? '#ffffff'
      : '#000000'
    : isOnDark
    ? '#ffffff'
    : brand.primaryColor || '#003DA5';

  const secondaryInk = isMono
    ? isOnDark
      ? '#000000'
      : '#ffffff'
    : brand.secondaryColor || '#FFD400';

  const iconBg = isMono
    ? isOnDark
      ? '#ffffff'
      : '#000000'
    : brand.preset === 'dmx'
    ? '#003DA5'
    : brand.preset === 'tgdd'
    ? '#111111'
    : brand.primaryColor || '#0F172A';

  const iconFg = isMono
    ? isOnDark
      ? '#000000'
      : '#ffffff'
    : brand.preset === 'dmx' || brand.preset === 'tgdd'
    ? '#FFD400'
    : '#ffffff';

  const displayTitle = (
    style.showStoreName && brand.storeName?.trim()
      ? brand.storeName.trim()
      : brand.brandName?.trim() || 'ĐIỆN MÁY XANH'
  ).toUpperCase();

  const iconSize = Math.min(maxHeight * 0.88, compact ? 22 : 28);
  const fontSize = Math.min(
    maxHeight * (compact ? 0.44 : 0.48),
    displayTitle.length > 22 ? 10.5 : displayTitle.length > 15 ? 12.5 : 14.5
  );

  // Estimate width to center icon + text group horizontally around cx
  const estCharW = fontSize * 0.62;
  const textWidth = style.showStoreName || !brand.customLogoDataUrl ? Math.min(maxWidth - (style.showLogo ? iconSize + 8 : 0), displayTitle.length * estCharW) : 0;
  const gap = style.showLogo && (style.showStoreName || !brand.customLogoDataUrl) ? 7 : 0;
  const totalW = (style.showLogo ? iconSize : 0) + gap + textWidth;
  const leftX = cx - totalW / 2;

  return (
    <g>
      {style.showLogo && (
        <g transform={`translate(${leftX}, ${cy - iconSize / 2})`}>
          {brand.customLogoDataUrl ? (
            <image
              href={brand.customLogoDataUrl}
              x="0"
              y="0"
              width={iconSize}
              height={iconSize}
              preserveAspectRatio="xMidYMid meet"
            />
          ) : brand.preset === 'dmx' ? (
            /* Stylized Vector Emblem for Điện Máy Xanh (scalable to infinite DPI) */
            <g transform={`scale(${iconSize / 32})`}>
              <rect x="1" y="1" width="30" height="30" rx="7" fill={iconBg} stroke={isOnDark && !isMono ? '#FFD400' : 'none'} strokeWidth="1.4" />
              {/* Screen / Roof emblem + dynamic lightning spark */}
              <rect x="6" y="7" width="20" height="14" rx="2.5" fill="none" stroke={iconFg} strokeWidth="2.4" />
              <path d="M17.2 9.5 L12.8 14.8 H16.2 L14.8 18.8 L19.5 13.4 H16.1 Z" fill={iconFg} />
              <line x1="11" y1="24.8" x2="21" y2="24.8" stroke={iconFg} strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : brand.preset === 'tgdd' ? (
            /* Vector Emblem for Thế Giới Di Động (MWG Running Man Orb) */
            <g transform={`scale(${iconSize / 32})`}>
              <circle cx="16" cy="16" r="15" fill={iconBg} stroke={isOnDark && !isMono ? '#FFD400' : 'none'} strokeWidth="1.4" />
              <g transform="translate(2.5, 2.5) scale(0.27)">
                <circle cx="48" cy="27" r="8.2" fill={iconFg} />
                <path
                  d="M48 37 C46 42 42 51 40 58 C38 63 35 69 30 74 C28 75.5 30.5 77 32.5 75.5 C37.5 71 41.5 64 44.5 57 L50.5 72 C52.5 77 54.5 79 57.5 78 C59.5 77 58.5 74 56.5 70 L51.5 55 C53.5 52 56.5 48 60.5 46 C64.5 44 69.5 44 72.5 46 C74.5 47 75.5 45 73.5 43 C69.5 40 63.5 40 58.5 43 L52.5 39 C50.5 37 49 36 48 37 Z"
                  fill={iconFg}
                />
                <circle cx="24" cy="33" r="4.2" fill={iconFg} />
                <circle cx="20" cy="48" r="4.2" fill={iconFg} />
                <circle cx="26" cy="64" r="4.2" fill={iconFg} />
                <circle cx="70" cy="29" r="4.2" fill={iconFg} />
                <circle cx="78" cy="43" r="4.2" fill={iconFg} />
                <circle cx="74" cy="61" r="4.2" fill={iconFg} />
              </g>
            </g>
          ) : (
            /* Custom Brand Emblem */
            <g transform={`scale(${iconSize / 32})`}>
              <rect x="1" y="1" width="30" height="30" rx="8" fill={iconBg} />
              <polygon
                points="16,6 19.1,12.3 26,13.3 21,18.1 22.2,25 16,21.7 9.8,25 11,18.1 6,13.3 12.9,12.3"
                fill={secondaryInk}
              />
            </g>
          )}
        </g>
      )}

      {(style.showStoreName || (style.showLogo && !brand.customLogoDataUrl)) && (
        <text
          x={style.showLogo ? leftX + iconSize + gap : cx}
          y={cy + fontSize * 0.35}
          textAnchor={style.showLogo ? 'start' : 'middle'}
          fill={primaryInk}
          fontSize={fontSize}
          fontWeight="900"
          letterSpacing="0.4"
          style={{ fontFamily: style.fontFamily }}
        >
          {displayTitle.length > 28 ? `${displayTitle.slice(0, 27)}…` : displayTitle}
        </text>
      )}
    </g>
  );
};
