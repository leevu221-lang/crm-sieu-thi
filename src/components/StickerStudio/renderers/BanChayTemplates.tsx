import React from 'react';
import { BrandConfig, StickerContentData, StickerRendererKey, StickerStyleConfig } from '../types';
import { computeAutoFontSize, getFivePointStarPoints, resolvePalette } from './svgHelpers';

interface GroupRendererProps {
  rendererKey: StickerRendererKey;
  content: StickerContentData;
  style: StickerStyleConfig;
  brand: BrandConfig;
  instanceId: string;
}

/**
 * Group 5: STICKER SẢN PHẨM BÁN CHẠY
 * Preserves 100% of the exact circular vector design from BestSellerStickerTab.tsx (300 × 300):
 * - 1:1 true circle, thick outer border, inner ring, two symmetrical side arcs
 * - 5 top curved stars + 5 bottom curved stars
 * - Top emblem (MWG running-man / DMX emblem / custom logo, toggleable!)
 * - Bold centered "SẢN PHẨM" / "BÁN CHẠY"
 * - Parameterized for customizable diameter (mm), borderThickness, colors, font, & count per page
 */
export const BanChayStickerSvg: React.FC<GroupRendererProps> = ({
  rendererKey,
  content,
  style,
  brand,
  instanceId,
}) => {
  const pal = resolvePalette(style);
  const bw = Math.max(0.5, Math.min(2, style.borderThickness || 1));
  const clipId = `bs-studio-side-${instanceId}`;
  const center = 150;
  const starTrackRadius = 132.5;

  const topStarAngles = [-112, -101, -90, -79, -68];
  const bottomStarAngles = [68, 79, 90, 101, 112];

  const line1 = (content.title || 'SẢN PHẨM').toUpperCase();
  const line2 = (content.subtitle || 'BÁN CHẠY').toUpperCase();
  const hasPricePill = rendererKey === 'bc-circle-price' && !!(content.newPrice?.trim() || content.badgeText?.trim());
  const pillText = (content.newPrice?.trim() || content.badgeText?.trim() || 'TOP #1').toUpperCase();

  const inkColor = pal.isMono ? '#000000' : pal.primary;
  const textInk = pal.isMono ? '#000000' : pal.text;
  const emblemFg = pal.isMono ? '#ffffff' : pal.secondary;

  const font1 = computeAutoFontSize(line1, hasPricePill ? 29 : 33, 9, 19, style.fontScale);
  const font2 = computeAutoFontSize(line2, hasPricePill ? 34 : 38.5, 9, 22, style.fontScale);

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="75" width="300" height="150" />
        </clipPath>
      </defs>

      {/* Circular background */}
      <circle cx={center} cy={center} r="147" fill={pal.bg} />

      {/* Symmetrical left/right solid arcs between outer and inner ring */}
      <circle
        cx={center}
        cy={center}
        r="133.5"
        fill="none"
        stroke={inkColor}
        strokeWidth={25 * Math.min(1.25, Math.max(0.75, bw))}
        clipPath={`url(#${clipId})`}
      />

      {/* Thick outer circle border */}
      <circle
        cx={center}
        cy={center}
        r="146"
        fill="none"
        stroke={inkColor}
        strokeWidth={6.4 * bw}
      />

      {/* Inner secondary circle ring */}
      <circle
        cx={center}
        cy={center}
        r="121"
        fill="none"
        stroke={inkColor}
        strokeWidth={3.4 * bw}
      />

      {/* 5 Top Curved Stars */}
      {topStarAngles.map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const sx = center + starTrackRadius * Math.cos(rad);
        const sy = center + starTrackRadius * Math.sin(rad);
        return (
          <polygon
            key={`top-star-${idx}`}
            points={getFivePointStarPoints(sx, sy, 6.2, 2.55, deg + 90)}
            fill={inkColor}
          />
        );
      })}

      {/* 5 Bottom Curved Stars */}
      {bottomStarAngles.map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const sx = center + starTrackRadius * Math.cos(rad);
        const sy = center + starTrackRadius * Math.sin(rad);
        return (
          <polygon
            key={`bottom-star-${idx}`}
            points={getFivePointStarPoints(sx, sy, 6.2, 2.55, deg - 90)}
            fill={inkColor}
          />
        );
      })}

      {/* Top Decorative Circular Brand Emblem (Dynamic — toggleable via style.showLogo) */}
      {style.showLogo && (
        <g transform="translate(150, 58)">
          <circle cx="0" cy="0" r="18.5" fill={inkColor} />
          {brand.customLogoDataUrl ? (
            <image
              href={brand.customLogoDataUrl}
              x="-13"
              y="-13"
              width="26"
              height="26"
              preserveAspectRatio="xMidYMid meet"
            />
          ) : brand.preset === 'dmx' && !pal.isMono ? (
            <g transform="translate(-12, -12) scale(0.75)">
              <rect x="6" y="7" width="20" height="14" rx="2.5" fill="none" stroke={emblemFg} strokeWidth="2.4" />
              <path d="M17.2 9.5 L12.8 14.8 H16.2 L14.8 18.8 L19.5 13.4 H16.1 Z" fill={emblemFg} />
              <line x1="11" y1="24.8" x2="21" y2="24.8" stroke={emblemFg} strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : (
            /* Exact iconic MWG running-man emblem from BestSellerStickerTab */
            <g transform="translate(-17.5, -17.5) scale(0.35)">
              <circle cx="48" cy="27" r="8.2" fill={emblemFg} />
              <path
                d="M48 37 C46 42 42 51 40 58 C38 63 35 69 30 74 C28 75.5 30.5 77 32.5 75.5 C37.5 71 41.5 64 44.5 57 L50.5 72 C52.5 77 54.5 79 57.5 78 C59.5 77 58.5 74 56.5 70 L51.5 55 C53.5 52 56.5 48 60.5 46 C64.5 44 69.5 44 72.5 46 C74.5 47 75.5 45 73.5 43 C69.5 40 63.5 40 58.5 43 L52.5 39 C50.5 37 49 36 48 37 Z"
                fill={emblemFg}
              />
              <path
                d="M47 40 C43 42 38 45 33 47 C31 48 30 46 32 45 C36 42 41 39 45 37 Z"
                fill={emblemFg}
              />
              <circle cx="24" cy="33" r="4" fill={emblemFg} />
              <circle cx="20" cy="48" r="4" fill={emblemFg} />
              <circle cx="26" cy="64" r="4" fill={emblemFg} />
              <circle cx="70" cy="29" r="4" fill={emblemFg} />
              <circle cx="78" cy="43" r="4" fill={emblemFg} />
              <circle cx="74" cy="61" r="4" fill={emblemFg} />
              <circle cx="64" cy="73" r="4" fill={emblemFg} />
            </g>
          )}
        </g>
      )}

      {/* Main Content: SẢN PHẨM / BÁN CHẠY */}
      <text
        x={center}
        y={hasPricePill ? '128' : style.showLogo ? '142' : '132'}
        textAnchor="middle"
        fill={textInk}
        stroke={textInk}
        strokeWidth="1.7"
        strokeLinejoin="round"
        paintOrder="stroke fill"
        fontSize={font1}
        fontWeight="900"
        letterSpacing="-0.3"
        style={{ fontFamily: style.fontFamily }}
      >
        {line1}
      </text>

      <text
        x={center}
        y={hasPricePill ? '174' : style.showLogo ? '196' : '188'}
        textAnchor="middle"
        fill={textInk}
        stroke={textInk}
        strokeWidth="2.1"
        strokeLinejoin="round"
        paintOrder="stroke fill"
        fontSize={font2}
        fontWeight="900"
        letterSpacing="-0.5"
        style={{ fontFamily: style.fontFamily }}
      >
        {line2}
      </text>

      {/* Optional Price / Top Badge Pill (for bc-circle-price variant) */}
      {hasPricePill && (
        <g transform="translate(150, 214)">
          <rect
            x="-78"
            y="-18"
            width="156"
            height="34"
            rx="17"
            fill={inkColor}
          />
          <text
            x="0"
            y="6"
            textAnchor="middle"
            fill={pal.isMono ? '#ffffff' : pal.secondary}
            fontSize={computeAutoFontSize(pillText, 19, 10, 12, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {pillText}
          </text>
        </g>
      )}

      {/* Optional store name caption at lower inside arc if toggled */}
      {style.showStoreName && brand.storeName?.trim() && (
        <text
          x={center}
          y={hasPricePill ? '252' : '240'}
          textAnchor="middle"
          fill={inkColor}
          fontSize="10.5"
          fontWeight="800"
          letterSpacing="0.4"
          style={{ fontFamily: style.fontFamily }}
        >
          {brand.storeName.trim().toUpperCase().slice(0, 22)}
        </text>
      )}
    </g>
  );
};
