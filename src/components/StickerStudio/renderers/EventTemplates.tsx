import React from 'react';
import { BrandConfig, StickerContentData, StickerRendererKey, StickerStyleConfig } from '../types';
import { BrandLogoSvg } from './BrandLogoSvg';
import {
  computeAutoFontSize,
  getFivePointStarPoints,
  getStarburstPoints,
  resolvePalette,
  wrapTextLines,
} from './svgHelpers';

interface GroupRendererProps {
  rendererKey: StickerRendererKey;
  content: StickerContentData;
  style: StickerStyleConfig;
  brand: BrandConfig;
  instanceId: string;
}

/**
 * Group 4: STICKER EVENT
 * - ev-khai-truong (300 × 420): Khai trương siêu giảm giá
 * - ev-sinh-nhat (400 × 400): Mừng sinh nhật siêu thị
 * - ev-dai-tiec (420 × 297): Đại tiệc giảm giá
 * - ev-ngay-hoi (420 × 297): Ngày hội mua sắm (ticket style)
 * - ev-dac-biet (400 × 400): Chương trình đặc biệt (prestige crest)
 */
export const EventStickerSvg: React.FC<GroupRendererProps> = ({
  rendererKey,
  content,
  style,
  brand,
}) => {
  const pal = resolvePalette(style);
  const bw = Math.max(0.5, Math.min(2, style.borderThickness || 1));
  const title = (content.title || 'SỰ KIỆN ĐẶC BIỆT').toUpperCase();
  const subtitle = (content.subtitle || '').toUpperCase();
  const badgeText = (content.badgeText || content.discountPercent || '50%').toUpperCase();
  const eventDate = (content.applyDate || content.validityPeriod || '').toUpperCase();

  // ================= VARIANT 1: KHAI TRƯƠNG (300 x 420) =================
  if (rendererKey === 'ev-khai-truong') {
    const descLines = wrapTextLines(content.description || '', 26, 3);
    return (
      <g>
        <rect x="4" y="4" width="292" height="412" rx="14" fill={pal.bg} stroke={pal.primary} strokeWidth={7 * bw} />
        <rect x="14" y="14" width="272" height="392" rx="9" fill="none" stroke={pal.primary} strokeWidth={2.2 * bw} />

        {/* Festive Top Banner */}
        <path d="M14 14 H286 V102 L150 118 L14 102 Z" fill={pal.primary} />
        {/* Starburst accents */}
        <polygon points={getFivePointStarPoints(42, 42, 8, 3.2)} fill={pal.isMono ? '#ffffff' : pal.secondary} />
        <polygon points={getFivePointStarPoints(258, 42, 8, 3.2)} fill={pal.isMono ? '#ffffff' : pal.secondary} />
        <polygon points={getFivePointStarPoints(150, 32, 6, 2.5)} fill={pal.isMono ? '#ffffff' : pal.secondary} />

        <text
          x="150"
          y="74"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={computeAutoFontSize(title, 30, 12, 18, style.fontScale)}
          fontWeight="900"
          letterSpacing="0.6"
          style={{ fontFamily: style.fontFamily }}
        >
          {title}
        </text>
        {subtitle && (
          <text
            x="150"
            y="98"
            textAnchor="middle"
            fill={pal.isMono ? '#ffffff' : pal.secondary}
            fontSize={computeAutoFontSize(subtitle, 13, 24, 10, style.fontScale)}
            fontWeight="800"
            style={{ fontFamily: style.fontFamily }}
          >
            {subtitle}
          </text>
        )}

        {/* Giant Highlight Starburst Offer */}
        <g transform="translate(150, 198)">
          <polygon
            points={getStarburstPoints(0, 0, 74, 62, 18)}
            fill={pal.isMono ? '#ffffff' : pal.secondary}
            stroke={pal.primary}
            strokeWidth={3.5 * bw}
          />
          <text
            x="0"
            y="14"
            textAnchor="middle"
            fill="#000000"
            fontSize={computeAutoFontSize(badgeText, 44, 5, 22, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {badgeText}
          </text>
        </g>

        {/* Description lines */}
        {descLines.map((line, i) => (
          <text
            key={i}
            x="150"
            y={292 + i * 19}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 13.5, 26, 10.5, style.fontScale)}
            fontWeight="800"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {/* Event Date Pill */}
        {eventDate && (
          <g>
            <rect x="26" y="346" width="248" height="26" rx="13" fill={pal.primary} />
            <text
              x="150"
              y="363"
              textAnchor="middle"
              fill={pal.accentText}
              fontSize={computeAutoFontSize(eventDate, 12, 26, 9.5, style.fontScale)}
              fontWeight="900"
              style={{ fontFamily: style.fontFamily }}
            >
              {eventDate}
            </text>
          </g>
        )}

        {/* Dynamic Brand Identity */}
        <BrandLogoSvg brand={brand} style={style} cx={150} cy={390} maxWidth={246} maxHeight={24} compact />
      </g>
    );
  }

  // ================= VARIANT 2: SINH NHẬT (400 x 400) =================
  if (rendererKey === 'ev-sinh-nhat') {
    const descLines = wrapTextLines(content.description || '', 26, 2);
    return (
      <g>
        <circle cx="200" cy="200" r="192" fill={pal.primary} />
        <circle cx="200" cy="200" r="181" fill="#ffffff" />
        <circle cx="200" cy="200" r="174" fill={pal.bg} stroke={pal.primary} strokeWidth={5 * bw} />
        <circle cx="200" cy="200" r="163" fill="none" stroke={pal.primary} strokeWidth={1.6 * bw} strokeDasharray="6 4" />

        {/* Crown Emblem at Top */}
        <g transform="translate(200, 68)">
          <polygon
            points="-26,10 -20,-12 -8,0 0,-16 8,0 20,-12 26,10"
            fill={pal.isMono ? '#000000' : pal.secondary}
            stroke={pal.primary}
            strokeWidth={2.2 * bw}
            strokeLinejoin="round"
          />
          <rect x="-26" y="10" width="52" height="7" rx="2" fill={pal.primary} />
        </g>

        {/* Stars left/right */}
        <polygon points={getFivePointStarPoints(96, 86, 7, 3)} fill={pal.primary} />
        <polygon points={getFivePointStarPoints(304, 86, 7, 3)} fill={pal.primary} />

        {/* Title */}
        <text
          x="200"
          y="126"
          textAnchor="middle"
          fill={pal.isMono ? '#000000' : pal.primary}
          fontSize={computeAutoFontSize(title, 28, 15, 17, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {title}
        </text>
        {subtitle && (
          <text
            x="200"
            y="152"
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(subtitle, 15, 24, 11, style.fontScale)}
            fontWeight="800"
            style={{ fontFamily: style.fontFamily }}
          >
            {subtitle}
          </text>
        )}

        {/* Center Banner Offer */}
        <rect x="44" y="168" width="312" height="72" rx="14" fill={pal.primary} />
        <text
          x="200"
          y="218"
          textAnchor="middle"
          fill={pal.isMono ? '#ffffff' : pal.secondary}
          fontSize={computeAutoFontSize(badgeText, 38, 11, 20, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {badgeText}
        </text>

        {/* Description */}
        {descLines.map((line, i) => (
          <text
            key={i}
            x="200"
            y={266 + i * 19}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 14, 26, 10.5, style.fontScale)}
            fontWeight="700"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {/* Event Date */}
        {eventDate && (
          <g>
            <rect x="92" y="298" width="216" height="24" rx="12" fill={pal.isMono ? '#e5e7eb' : pal.secondary} stroke={pal.primary} strokeWidth={1.6 * bw} />
            <text
              x="200"
              y="314"
              textAnchor="middle"
              fill="#000000"
              fontSize={computeAutoFontSize(eventDate, 11.5, 24, 9.5, style.fontScale)}
              fontWeight="900"
              style={{ fontFamily: style.fontFamily }}
            >
              {eventDate}
            </text>
          </g>
        )}

        <BrandLogoSvg brand={brand} style={style} cx={200} cy={344} maxWidth={200} maxHeight={24} compact />
      </g>
    );
  }

  // ================= VARIANT 3: ĐẠI TIỆC GIẢM GIÁ (420 x 297) =================
  if (rendererKey === 'ev-dai-tiec') {
    const descLines = wrapTextLines(content.description || '', 36, 2);
    return (
      <g>
        <rect x="5" y="5" width="410" height="287" rx="12" fill={pal.bg} stroke={pal.primary} strokeWidth={7.5 * bw} />
        <rect x="15" y="15" width="390" height="267" rx="6" fill="none" stroke={pal.primary} strokeWidth={2 * bw} />

        {/* Dynamic Slanted Top Header */}
        <polygon points="15,15 405,15 405,84 15,96" fill={pal.primary} />
        <text
          x="210"
          y="60"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={computeAutoFontSize(title, 31, 18, 18, style.fontScale)}
          fontWeight="900"
          letterSpacing="0.8"
          style={{ fontFamily: style.fontFamily }}
        >
          {title}
        </text>
        {subtitle && (
          <text
            x="210"
            y="81"
            textAnchor="middle"
            fill={pal.isMono ? '#ffffff' : pal.secondary}
            fontSize={computeAutoFontSize(subtitle, 13, 30, 10, style.fontScale)}
            fontWeight="800"
            style={{ fontFamily: style.fontFamily }}
          >
            {subtitle}
          </text>
        )}

        {/* Giant Hero Offer */}
        <rect
          x="44"
          y="108"
          width="332"
          height="78"
          rx="14"
          fill={pal.isMono ? '#f3f4f6' : pal.secondary}
          stroke={pal.primary}
          strokeWidth={3.5 * bw}
        />
        <text
          x="210"
          y="164"
          textAnchor="middle"
          fill="#000000"
          fontSize={computeAutoFontSize(badgeText, 50, 10, 26, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {badgeText}
        </text>

        {/* Description */}
        {descLines.map((line, i) => (
          <text
            key={i}
            x="210"
            y={210 + i * 19}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 14, 34, 10.5, style.fontScale)}
            fontWeight="800"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {/* Bottom Split Footer */}
        <rect x="15" y="242" width="390" height="40" rx="5" fill={pal.primary} />
        <BrandLogoSvg
          brand={brand}
          style={style}
          cx={eventDate ? 120 : 210}
          cy={262}
          maxWidth={eventDate ? 190 : 350}
          maxHeight={24}
          surface="on-dark"
          compact
        />
        {eventDate && (
          <text
            x="312"
            y="267"
            textAnchor="middle"
            fill={pal.isMono ? '#ffffff' : pal.secondary}
            fontSize={computeAutoFontSize(eventDate, 13, 20, 10, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {eventDate}
          </text>
        )}
      </g>
    );
  }

  // ================= VARIANT 4: NGÀY HỘI MUA SẮM — TICKET COUPON (420 x 297) =================
  if (rendererKey === 'ev-ngay-hoi') {
    const descLines = wrapTextLines(content.description || '', 30, 2);
    // Ticket outline path with left & right semi-circle notches
    const ticketPath =
      'M 22,10 H 398 A 12,12 0 0 1 410,22 V 126 A 22,22 0 0 0 410,170 V 275 A 12,12 0 0 1 398,287 H 22 A 12,12 0 0 1 10,275 V 170 A 22,22 0 0 0 10,126 V 22 A 12,12 0 0 1 22,10 Z';
    return (
      <g>
        <path d={ticketPath} fill={pal.bg} stroke={pal.primary} strokeWidth={7 * bw} strokeLinejoin="round" />
        <rect x="26" y="22" width="368" height="253" rx="8" fill="none" stroke={pal.primary} strokeWidth={2 * bw} strokeDasharray="7 4" />

        {/* Header Strip */}
        <rect x="38" y="34" width="344" height="46" rx="8" fill={pal.primary} />
        <polygon points={getFivePointStarPoints(60, 57, 7, 3)} fill={pal.isMono ? '#ffffff' : pal.secondary} />
        <polygon points={getFivePointStarPoints(360, 57, 7, 3)} fill={pal.isMono ? '#ffffff' : pal.secondary} />
        <text
          x="210"
          y="65"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={computeAutoFontSize(title, 25, 18, 15, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {title}
        </text>

        {subtitle && (
          <text
            x="210"
            y="104"
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(subtitle, 15, 28, 11, style.fontScale)}
            fontWeight="900"
            letterSpacing="0.8"
            style={{ fontFamily: style.fontFamily }}
          >
            {subtitle}
          </text>
        )}

        {/* Center Highlight */}
        <rect x="64" y="116" width="292" height="62" rx="31" fill={pal.isMono ? '#000000' : pal.secondary} stroke={pal.primary} strokeWidth={3 * bw} />
        <text
          x="210"
          y="160"
          textAnchor="middle"
          fill={pal.isMono ? '#ffffff' : '#000000'}
          fontSize={computeAutoFontSize(badgeText, 36, 12, 20, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {badgeText}
        </text>

        {descLines.map((line, i) => (
          <text
            key={i}
            x="210"
            y={202 + i * 18}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 13.5, 30, 10.5, style.fontScale)}
            fontWeight="700"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {/* Footer */}
        <line x1="42" y1="234" x2="378" y2="234" stroke={pal.primary} strokeWidth={1.6 * bw} />
        <BrandLogoSvg
          brand={brand}
          style={style}
          cx={eventDate ? 132 : 210}
          cy={255}
          maxWidth={eventDate ? 176 : 320}
          maxHeight={22}
          compact
        />
        {eventDate && (
          <text
            x="306"
            y="260"
            textAnchor="middle"
            fill={pal.isMono ? '#000000' : pal.primary}
            fontSize={computeAutoFontSize(eventDate, 12.5, 20, 9.5, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {eventDate}
          </text>
        )}
      </g>
    );
  }

  // ================= VARIANT 5: CHƯƠNG TRÌNH ĐẶC BIỆT (400 x 400) =================
  const descLines = wrapTextLines(content.description || '', 28, 3);
  return (
    <g>
      <polygon
        points="200,8 358,64 392,200 358,336 200,392 42,336 8,200 42,64"
        fill={pal.primary}
        strokeLinejoin="round"
      />
      <polygon
        points="200,20 347,72 379,200 347,328 200,380 53,328 21,200 53,72"
        fill="#ffffff"
        strokeLinejoin="round"
      />
      <polygon
        points="200,28 340,78 370,200 340,322 200,372 60,322 30,200 60,78"
        fill={pal.bg}
        stroke={pal.primary}
        strokeWidth={4.5 * bw}
        strokeLinejoin="round"
      />

      {/* 3 Top Stars */}
      <polygon points={getFivePointStarPoints(172, 66, 6, 2.6)} fill={pal.primary} />
      <polygon points={getFivePointStarPoints(200, 58, 9, 3.8)} fill={pal.primary} />
      <polygon points={getFivePointStarPoints(228, 66, 6, 2.6)} fill={pal.primary} />

      {/* Title */}
      {wrapTextLines(title, 15, 2).map((line, i, arr) => (
        <text
          key={i}
          x="200"
          y={arr.length === 1 ? 114 : 102 + i * 26}
          textAnchor="middle"
          fill={pal.isMono ? '#000000' : pal.primary}
          fontSize={computeAutoFontSize(line, 25, 14, 15, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {line}
        </text>
      ))}

      {subtitle && (
        <text
          x="200"
          y="152"
          textAnchor="middle"
          fill={pal.text}
          fontSize={computeAutoFontSize(subtitle, 14, 24, 10.5, style.fontScale)}
          fontWeight="800"
          style={{ fontFamily: style.fontFamily }}
        >
          {subtitle}
        </text>
      )}

      {/* Center Offer */}
      <rect x="52" y="166" width="296" height="68" rx="14" fill={pal.primary} />
      <text
        x="200"
        y="214"
        textAnchor="middle"
        fill={pal.isMono ? '#ffffff' : pal.secondary}
        fontSize={computeAutoFontSize(badgeText, 38, 10, 20, style.fontScale)}
        fontWeight="900"
        style={{ fontFamily: style.fontFamily }}
      >
        {badgeText}
      </text>

      {descLines.map((line, i) => (
        <text
          key={i}
          x="200"
          y={258 + i * 19}
          textAnchor="middle"
          fill={pal.text}
          fontSize={computeAutoFontSize(line, 13.5, 26, 10.5, style.fontScale)}
          fontWeight="700"
          style={{ fontFamily: style.fontFamily }}
        >
          {line}
        </text>
      ))}

      {eventDate && (
        <text
          x="200"
          y="314"
          textAnchor="middle"
          fill={pal.isMono ? '#000000' : pal.primary}
          fontSize={computeAutoFontSize(eventDate, 12.5, 24, 10, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {eventDate}
        </text>
      )}

      <BrandLogoSvg brand={brand} style={style} cx={200} cy={342} maxWidth={180} maxHeight={22} compact />
    </g>
  );
};
