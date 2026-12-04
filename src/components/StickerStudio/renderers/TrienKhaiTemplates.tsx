import React from 'react';
import { BrandConfig, StickerContentData, StickerRendererKey, StickerStyleConfig } from '../types';
import { BrandLogoSvg } from './BrandLogoSvg';
import {
  computeAutoFontSize,
  getFivePointStarPoints,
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
 * Group 3: STICKER TRIỂN KHAI (In-Store Supermarket Deployment Templates)
 * - tk-tra-cham (420 × 297): Trả chậm 0% lãi suất
 * - tk-dac-quyen (400 × 400): Đặc quyền mua sắm / Quà tặng
 * - tk-hoan-tien (420 × 297): Thu cũ đổi mới / Hoàn tiền trợ giá
 * - tk-thong-bao (300 × 420): Thông báo chương trình siêu thị tùy biến
 */
export const TrienKhaiStickerSvg: React.FC<GroupRendererProps> = ({
  rendererKey,
  content,
  style,
  brand,
}) => {
  const pal = resolvePalette(style);
  const bw = Math.max(0.5, Math.min(2, style.borderThickness || 1));

  const title = (content.title || 'TRẢ CHẬM 0% LÃI SUẤT').toUpperCase();
  const subtitle = (content.subtitle || '0Đ TRẢ TRƯỚC • DUYỆT NHANH 5 PHÚT').toUpperCase();
  const badgeText = (content.badgeText || '0%').toUpperCase();
  const descLines = wrapTextLines(content.description || '', 32, 3);
  const validity = (content.validityPeriod || '').toUpperCase();

  // ================= VARIANT 1: TRẢ CHẬM 0% (420 x 297) =================
  if (rendererKey === 'tk-tra-cham') {
    return (
      <g>
        <rect x="5" y="5" width="410" height="287" rx="14" fill={pal.bg} stroke={pal.primary} strokeWidth={7 * bw} />
        <rect x="15" y="15" width="390" height="267" rx="9" fill="none" stroke={pal.primary} strokeWidth={2 * bw} />

        {/* Header Bar */}
        <rect x="15" y="15" width="390" height="58" rx="7" fill={pal.primary} />
        <text
          x="210"
          y="53"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={computeAutoFontSize(title, 26, 20, 16, style.fontScale)}
          fontWeight="900"
          letterSpacing="0.5"
          style={{ fontFamily: style.fontFamily }}
        >
          {title}
        </text>

        {/* Left Big Emblem Badge (0%) */}
        <circle
          cx="88"
          cy="154"
          r="56"
          fill={pal.isMono ? '#ffffff' : pal.secondary}
          stroke={pal.primary}
          strokeWidth={5 * bw}
        />
        <circle cx="88" cy="154" r="47" fill="none" stroke={pal.primary} strokeWidth={1.6 * bw} strokeDasharray="5 3" />
        <text
          x="88"
          y="169"
          textAnchor="middle"
          fill="#000000"
          fontSize={computeAutoFontSize(badgeText, 44, 3, 22, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {badgeText}
        </text>

        {/* Right Details */}
        <rect
          x="160"
          y="92"
          width="230"
          height="34"
          rx="8"
          fill={pal.isMono ? '#000000' : pal.primary}
        />
        <text
          x="275"
          y="114"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={computeAutoFontSize(subtitle, 13.5, 24, 10, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {subtitle}
        </text>

        {descLines.map((line, i) => (
          <text
            key={i}
            x="275"
            y={152 + i * 21}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 14.5, 28, 11, style.fontScale)}
            fontWeight="700"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {/* Footer divider */}
        <line x1="26" y1="226" x2="394" y2="226" stroke={pal.primary} strokeWidth={1.6 * bw} />

        {/* Left: Brand, Right: Validity */}
        <BrandLogoSvg
          brand={brand}
          style={style}
          cx={validity ? 124 : 210}
          cy={255}
          maxWidth={validity ? 190 : 340}
          maxHeight={26}
          compact
        />
        {validity && (
          <g>
            <rect x="232" y="241" width="158" height="28" rx="6" fill={pal.isMono ? '#f3f4f6' : pal.secondary} stroke={pal.primary} strokeWidth={1.6 * bw} />
            <text
              x="311"
              y="259"
              textAnchor="middle"
              fill="#000000"
              fontSize={computeAutoFontSize(validity, 11.5, 18, 9, style.fontScale)}
              fontWeight="800"
              style={{ fontFamily: style.fontFamily }}
            >
              {validity}
            </text>
          </g>
        )}
      </g>
    );
  }

  // ================= VARIANT 2: ĐẶC QUYỀN / QUÀ TẶNG (400 x 400) =================
  if (rendererKey === 'tk-dac-quyen') {
    const descWrapped = wrapTextLines(content.description || '', 28, 3);
    return (
      <g>
        <rect x="6" y="6" width="388" height="388" rx="26" fill={pal.bg} stroke={pal.primary} strokeWidth={7.5 * bw} />
        <rect x="18" y="18" width="364" height="364" rx="18" fill="none" stroke={pal.primary} strokeWidth={2.2 * bw} />

        {/* Top Emblem Ribbon */}
        <rect x="44" y="34" width="312" height="54" rx="27" fill={pal.primary} />
        <polygon points={getFivePointStarPoints(70, 61, 8, 3.4)} fill={pal.isMono ? '#ffffff' : pal.secondary} />
        <polygon points={getFivePointStarPoints(330, 61, 8, 3.4)} fill={pal.isMono ? '#ffffff' : pal.secondary} />
        <text
          x="200"
          y="69"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={computeAutoFontSize(title, 22, 18, 14, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {title}
        </text>

        {/* Big Highlight Value */}
        <rect
          x="42"
          y="108"
          width="316"
          height="92"
          rx="16"
          fill={pal.isMono ? '#f3f4f6' : pal.secondary}
          stroke={pal.primary}
          strokeWidth={3.5 * bw}
        />
        <text
          x="200"
          y="140"
          textAnchor="middle"
          fill="#000000"
          fontSize={computeAutoFontSize(subtitle, 15, 26, 11, style.fontScale)}
          fontWeight="800"
          style={{ fontFamily: style.fontFamily }}
        >
          {subtitle}
        </text>
        <text
          x="200"
          y="185"
          textAnchor="middle"
          fill="#000000"
          fontSize={computeAutoFontSize(badgeText, 38, 10, 22, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {badgeText}
        </text>

        {/* Multi-line Description */}
        {descWrapped.map((line, i) => (
          <text
            key={i}
            x="200"
            y={234 + i * 23}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 15.5, 26, 11.5, style.fontScale)}
            fontWeight="700"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {/* Validity Bar */}
        {validity && (
          <g>
            <rect x="52" y="308" width="296" height="28" rx="14" fill={pal.primary} />
            <text
              x="200"
              y="326"
              textAnchor="middle"
              fill={pal.accentText}
              fontSize={computeAutoFontSize(validity, 12.5, 26, 10, style.fontScale)}
              fontWeight="800"
              style={{ fontFamily: style.fontFamily }}
            >
              {validity}
            </text>
          </g>
        )}

        {/* Brand */}
        <BrandLogoSvg brand={brand} style={style} cx={200} cy={358} maxWidth={280} maxHeight={26} compact />
      </g>
    );
  }

  // ================= VARIANT 3: THU CŨ ĐỔI MỚI / HOÀN TIỀN (420 x 297) =================
  if (rendererKey === 'tk-hoan-tien') {
    return (
      <g>
        <rect x="5" y="5" width="410" height="287" rx="12" fill={pal.bg} stroke={pal.primary} strokeWidth={7 * bw} />
        <rect x="15" y="15" width="390" height="267" rx="7" fill="none" stroke={pal.primary} strokeWidth={2 * bw} />

        {/* Left Dark Accent Highlight Column */}
        <rect x="15" y="15" width="166" height="267" rx="6" fill={pal.primary} />
        <text
          x="98"
          y="58"
          textAnchor="middle"
          fill={pal.isMono ? '#ffffff' : pal.secondary}
          fontSize={computeAutoFontSize(subtitle, 13.5, 16, 10, style.fontScale)}
          fontWeight="900"
          letterSpacing="0.8"
          style={{ fontFamily: style.fontFamily }}
        >
          {subtitle}
        </text>

        <rect
          x="27"
          y="78"
          width="142"
          height="112"
          rx="12"
          fill={pal.isMono ? '#ffffff' : pal.secondary}
        />
        {wrapTextLines(badgeText, 8, 2).map((line, i, arr) => (
          <text
            key={i}
            x="98"
            y={arr.length === 1 ? 148 : 124 + i * 38}
            textAnchor="middle"
            fill="#000000"
            fontSize={computeAutoFontSize(line, arr.length === 1 ? 38 : 30, 7, 18, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {validity && (
          <g>
            {wrapTextLines(validity, 18, 2).map((line, i) => (
              <text
                key={i}
                x="98"
                y={224 + i * 17}
                textAnchor="middle"
                fill={pal.accentText}
                fontSize="11.5"
                fontWeight="800"
                style={{ fontFamily: style.fontFamily }}
              >
                {line}
              </text>
            ))}
          </g>
        )}

        {/* Right Side: Program Title + Description + Brand */}
        {wrapTextLines(title, 16, 2).map((line, i, arr) => (
          <text
            key={i}
            x="294"
            y={arr.length === 1 ? 74 : 58 + i * 28}
            textAnchor="middle"
            fill={pal.isMono ? '#000000' : pal.primary}
            fontSize={computeAutoFontSize(line, 24, 15, 16, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        <line x1="198" y1="106" x2="390" y2="106" stroke={pal.primary} strokeWidth={2.5 * bw} />

        {wrapTextLines(content.description || '', 26, 4).map((line, i) => (
          <text
            key={i}
            x="294"
            y={136 + i * 22}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 14.5, 24, 11, style.fontScale)}
            fontWeight="700"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        <line x1="198" y1="230" x2="390" y2="230" stroke={pal.primary} strokeWidth={1.4 * bw} />
        <BrandLogoSvg brand={brand} style={style} cx={294} cy={256} maxWidth={198} maxHeight={26} compact />
      </g>
    );
  }

  // ================= VARIANT 4: THÔNG BÁO CHƯƠNG TRÌNH SIÊU THỊ (300 x 420) =================
  const titleLines = wrapTextLines(title, 16, 2);
  const bodyLines = wrapTextLines(content.description || '', 26, 4);
  return (
    <g>
      <rect x="4" y="4" width="292" height="412" rx="14" fill={pal.bg} stroke={pal.primary} strokeWidth={7 * bw} />
      <rect x="14" y="14" width="272" height="392" rx="9" fill="none" stroke={pal.primary} strokeWidth={2 * bw} />

      {/* Top Brand Header Strip */}
      <rect x="14" y="14" width="272" height="48" rx="7" fill={pal.primary} />
      <BrandLogoSvg
        brand={brand}
        style={style}
        cx={150}
        cy={38}
        maxWidth={250}
        maxHeight={28}
        surface="on-dark"
        compact
      />

      {/* Subtitle Pill */}
      {subtitle && (
        <g>
          <rect x="44" y="76" width="212" height="24" rx="12" fill={pal.isMono ? '#e5e7eb' : pal.secondary} />
          <text
            x="150"
            y="92"
            textAnchor="middle"
            fill="#000000"
            fontSize={computeAutoFontSize(subtitle, 11.5, 24, 9.5, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {subtitle}
          </text>
        </g>
      )}

      {/* Program Title */}
      {titleLines.map((line, i) => (
        <text
          key={i}
          x="150"
          y={titleLines.length === 1 ? 142 : 132 + i * 28}
          textAnchor="middle"
          fill={pal.isMono ? '#000000' : pal.primary}
          fontSize={computeAutoFontSize(line, 25, 14, 16, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {line}
        </text>
      ))}

      {/* Highlight Metric Box */}
      {badgeText && (
        <g>
          <rect x="28" y="176" width="244" height="66" rx="12" fill={pal.primary} />
          <text
            x="150"
            y="220"
            textAnchor="middle"
            fill={pal.isMono ? '#ffffff' : pal.secondary}
            fontSize={computeAutoFontSize(badgeText, 30, 11, 18, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {badgeText}
          </text>
        </g>
      )}

      {/* Multi-line Body Content */}
      {bodyLines.map((line, i) => (
        <text
          key={i}
          x="150"
          y={272 + i * 21}
          textAnchor="middle"
          fill={pal.text}
          fontSize={computeAutoFontSize(line, 13.5, 26, 10.5, style.fontScale)}
          fontWeight="700"
          style={{ fontFamily: style.fontFamily }}
        >
          {line}
        </text>
      ))}

      {/* Bottom Validity Strip */}
      {validity && (
        <g>
          <rect x="24" y="362" width="252" height="32" rx="7" fill={pal.isMono ? '#000000' : pal.secondary} stroke={pal.primary} strokeWidth={1.6 * bw} />
          <text
            x="150"
            y="383"
            textAnchor="middle"
            fill={pal.isMono ? '#ffffff' : '#000000'}
            fontSize={computeAutoFontSize(validity, 12.5, 26, 9.5, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {validity}
          </text>
        </g>
      )}
    </g>
  );
};
