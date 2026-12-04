import React from 'react';
import { BrandConfig, StickerContentData, StickerRendererKey, StickerStyleConfig } from '../types';
import { BrandLogoSvg } from './BrandLogoSvg';
import {
  computeAutoFontSize,
  getFivePointStarPoints,
  getRegularPolygonPoints,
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

/** Crisp vector alarm clock icon */
function ClockIconSvg({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${size / 24})`}>
      <circle cx="12" cy="13" r="8.5" fill="none" stroke={color} strokeWidth="2.4" />
      <path d="M12 8.5 V13 L15.5 15" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.5 5.5 L7.5 3.2 M19.5 5.5 L16.5 3.2" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

/** Crisp vector lightning bolt icon */
function LightningIconSvg({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${size / 24})`}>
      <polygon points="13.5,2 4,13.5 11.2,13.5 9.8,22 20,10.2 12.8,10.2" fill={color} />
    </g>
  );
}

/**
 * Group 2: STICKER GIỜ VÀNG GIÁ SỐC
 * Supports: programName, productName, newPrice, oldPrice, startTime, endTime, applyDate, brand logo
 */
export const GioVangStickerSvg: React.FC<GroupRendererProps> = ({
  rendererKey,
  content,
  style,
  brand,
  instanceId,
}) => {
  const pal = resolvePalette(style);
  const bw = Math.max(0.5, Math.min(2, style.borderThickness || 1));
  const programName = (content.programName || 'GIỜ VÀNG GIÁ SỐC').toUpperCase();
  const timeRange = `${content.startTime || '08:00'} – ${content.endTime || '10:00'}`;
  const applyDate = (content.applyDate || 'THỨ 7 & CN • 06-07/12').toUpperCase();
  const priceText = content.newPrice || '1.990.000đ';

  // ================= VARIANT 1: CLOCK SHIELD HEXAGON (400 x 440) =================
  if (rendererKey === 'gv-clock-shield') {
    const cx = 200;
    const cy = 220;
    const clipId = `gv-shield-${instanceId}`;
    const outerPoly = getRegularPolygonPoints(cx, cy, 206, 6, -90, 0.96, 1.03);
    const innerPoly = getRegularPolygonPoints(cx, cy, 186 - (bw - 1) * 3, 6, -90, 0.96, 1.03);
    const clipPoly = getRegularPolygonPoints(cx, cy, 178 - (bw - 1) * 3, 6, -90, 0.96, 1.03);
    const productLines = wrapTextLines(content.productName || 'TÊN SẢN PHẨM', 22, 2);

    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <polygon points={clipPoly} />
          </clipPath>
        </defs>

        <polygon points={outerPoly} fill={pal.primary} strokeLinejoin="round" />
        <polygon points={getRegularPolygonPoints(cx, cy, 194, 6, -90, 0.96, 1.03)} fill="#ffffff" />
        <polygon points={innerPoly} fill={pal.bg} stroke={pal.primary} strokeWidth={5.5 * bw} strokeLinejoin="round" />

        {/* Header Band */}
        <g clipPath={`url(#${clipId})`}>
          <rect x="20" y="20" width="360" height="106" fill={pal.primary} />
          <LightningIconSvg x={188} y={40} size={24} color={pal.isMono ? '#ffffff' : pal.secondary} />
          <text
            x={cx}
            y="95"
            textAnchor="middle"
            fill={pal.accentText}
            fontSize={computeAutoFontSize(programName, 25, 16, 15.5, style.fontScale)}
            fontWeight="900"
            letterSpacing="0.4"
            style={{ fontFamily: style.fontFamily }}
          >
            {programName}
          </text>
          <rect x="20" y="118" width="360" height="7" fill={pal.isMono ? '#e5e7eb' : pal.secondary} />
        </g>

        {/* Time Slot Capsule */}
        <rect
          x="64"
          y="138"
          width="272"
          height="42"
          rx="21"
          fill={pal.isMono ? '#ffffff' : pal.secondary}
          stroke={pal.primary}
          strokeWidth={3.2 * bw}
        />
        <ClockIconSvg x={82} y={147} size={24} color={pal.isMono ? '#000000' : '#111111'} />
        <text
          x="212"
          y="167"
          textAnchor="middle"
          fill="#000000"
          fontSize={computeAutoFontSize(timeRange, 23, 13, 16, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {timeRange}
        </text>

        {/* Product Name */}
        {productLines.map((line, idx) => (
          <text
            key={idx}
            x={cx}
            y={productLines.length === 1 ? 210 : 202 + idx * 19}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 17, 22, 12, style.fontScale)}
            fontWeight="800"
            style={{ fontFamily: style.fontFamily }}
          >
            {line.toUpperCase()}
          </text>
        ))}

        {/* Old Price */}
        {content.oldPrice?.trim() && (
          <g>
            <text
              x={cx}
              y="246"
              textAnchor="middle"
              fill={pal.mutedText}
              fontSize={18 * style.fontScale}
              fontWeight="700"
              style={{ fontFamily: style.fontFamily }}
            >
              {content.oldPrice}
            </text>
            <line x1="130" y1="241" x2="270" y2="238" stroke={pal.primary} strokeWidth={2.4 * bw} />
          </g>
        )}

        {/* Huge Flash Price */}
        <text
          x={cx}
          y={content.oldPrice?.trim() ? '296' : '286'}
          textAnchor="middle"
          fill={pal.isMono ? '#000000' : pal.primary}
          stroke={pal.isMono ? '#000000' : pal.primary}
          strokeWidth="1.2"
          paintOrder="stroke fill"
          fontSize={computeAutoFontSize(priceText, 48, 10, 28, style.fontScale)}
          fontWeight="900"
          letterSpacing="-1"
          style={{ fontFamily: style.fontFamily }}
        >
          {priceText}
        </text>

        {/* Brand */}
        <BrandLogoSvg brand={brand} style={style} cx={cx} cy={326} maxWidth={230} maxHeight={24} compact />

        {/* Bottom Apply Date */}
        <g clipPath={`url(#${clipId})`}>
          <rect x="20" y="348" width="360" height="72" fill={pal.primary} />
          <text
            x={cx}
            y="372"
            textAnchor="middle"
            fill={pal.accentText}
            fontSize={computeAutoFontSize(applyDate, 13.5, 22, 10, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {applyDate}
          </text>
        </g>
      </g>
    );
  }

  // ================= VARIANT 2: VERTICAL POSTER FLASH (300 x 420) =================
  if (rendererKey === 'gv-vertical-flash') {
    const productLines = wrapTextLines(content.productName || 'TÊN SẢN PHẨM', 20, 2);
    return (
      <g>
        {/* Outer double border */}
        <rect x="4" y="4" width="292" height="412" rx="14" fill={pal.bg} stroke={pal.primary} strokeWidth={7 * bw} />
        <rect x="14" y="14" width="272" height="392" rx="9" fill="none" stroke={pal.primary} strokeWidth={2.2 * bw} />

        {/* Top Header Block */}
        <rect x="14" y="14" width="272" height="84" rx="7" fill={pal.primary} />
        <LightningIconSvg x={24} y={34} size={26} color={pal.isMono ? '#ffffff' : pal.secondary} />
        <LightningIconSvg x={250} y={34} size={26} color={pal.isMono ? '#ffffff' : pal.secondary} />
        <text
          x="150"
          y="50"
          textAnchor="middle"
          fill={pal.isMono ? '#ffffff' : pal.secondary}
          fontSize="12.5"
          fontWeight="900"
          letterSpacing="1.8"
          style={{ fontFamily: style.fontFamily }}
        >
          FLASH SALE • KHUNG GIỜ VÀNG
        </text>
        <text
          x="150"
          y="84"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={computeAutoFontSize(programName, 23, 15, 15, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {programName}
        </text>

        {/* Time Slot Big Box */}
        <rect
          x="26"
          y="112"
          width="248"
          height="58"
          rx="10"
          fill={pal.isMono ? '#f3f4f6' : pal.secondary}
          stroke={pal.primary}
          strokeWidth={2.6 * bw}
        />
        <text
          x="150"
          y="132"
          textAnchor="middle"
          fill="#000000"
          fontSize="11"
          fontWeight="800"
          letterSpacing="1"
          style={{ fontFamily: style.fontFamily }}
        >
          KHUNG GIỜ ÁP DỤNG
        </text>
        <text
          x="150"
          y="160"
          textAnchor="middle"
          fill="#000000"
          fontSize={computeAutoFontSize(timeRange, 25, 13, 17, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {timeRange}
        </text>

        {/* Product Name */}
        {productLines.map((line, idx) => (
          <text
            key={idx}
            x="150"
            y={productLines.length === 1 ? 204 : 196 + idx * 21}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 18, 19, 13, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {line.toUpperCase()}
          </text>
        ))}

        {/* Divider */}
        <line x1="36" y1="228" x2="264" y2="228" stroke={pal.primary} strokeWidth={1.6 * bw} strokeDasharray="5 3" />

        {/* Old Price */}
        {content.oldPrice?.trim() && (
          <g>
            <text
              x="150"
              y="258"
              textAnchor="middle"
              fill={pal.mutedText}
              fontSize={19 * style.fontScale}
              fontWeight="700"
              style={{ fontFamily: style.fontFamily }}
            >
              Giá niêm yết: {content.oldPrice}
            </text>
            <line x1="88" y1="252" x2="212" y2="252" stroke={pal.primary} strokeWidth={2.2 * bw} />
          </g>
        )}

        {/* New Shock Price */}
        <text
          x="150"
          y={content.oldPrice?.trim() ? '316' : '296'}
          textAnchor="middle"
          fill={pal.isMono ? '#000000' : pal.primary}
          stroke={pal.isMono ? '#000000' : pal.primary}
          strokeWidth="1.2"
          paintOrder="stroke fill"
          fontSize={computeAutoFontSize(priceText, 46, 10, 26, style.fontScale)}
          fontWeight="900"
          letterSpacing="-1"
          style={{ fontFamily: style.fontFamily }}
        >
          {priceText}
        </text>

        {/* Apply Date Ribbon */}
        <rect x="28" y="334" width="244" height="28" rx="6" fill={pal.primary} />
        <text
          x="150"
          y="353"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={computeAutoFontSize(applyDate, 13, 24, 10, style.fontScale)}
          fontWeight="800"
          style={{ fontFamily: style.fontFamily }}
        >
          NGÀY ÁP DỤNG: {applyDate}
        </text>

        {/* Brand Footer */}
        <BrandLogoSvg brand={brand} style={style} cx={150} cy={384} maxWidth={240} maxHeight={26} compact />
      </g>
    );
  }

  // ================= VARIANT 3: HORIZONTAL SHELF BANNER (420 x 297) =================
  if (rendererKey === 'gv-shelf-banner') {
    const productLines = wrapTextLines(content.productName || 'TÊN SẢN PHẨM', 18, 2);
    return (
      <g>
        <rect x="5" y="5" width="410" height="287" rx="12" fill={pal.bg} stroke={pal.primary} strokeWidth={7 * bw} />
        <rect x="14" y="14" width="392" height="269" rx="7" fill="none" stroke={pal.primary} strokeWidth={2 * bw} />

        {/* Left High-Contrast Time Column */}
        <rect x="14" y="14" width="146" height="269" rx="6" fill={pal.primary} />
        <LightningIconSvg x={71} y={28} size={32} color={pal.isMono ? '#ffffff' : pal.secondary} />
        {wrapTextLines(programName, 10, 3).map((line, i) => (
          <text
            key={i}
            x="87"
            y={82 + i * 24}
            textAnchor="middle"
            fill={pal.accentText}
            fontSize={computeAutoFontSize(line, 21, 9, 14, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {/* Clock & Time box inside left column */}
        <rect
          x="24"
          y="162"
          width="126"
          height="54"
          rx="8"
          fill={pal.isMono ? '#ffffff' : pal.secondary}
        />
        <text
          x="87"
          y="181"
          textAnchor="middle"
          fill="#000000"
          fontSize="10.5"
          fontWeight="800"
          style={{ fontFamily: style.fontFamily }}
        >
          KHUNG GIỜ
        </text>
        <text
          x="87"
          y="206"
          textAnchor="middle"
          fill="#000000"
          fontSize={computeAutoFontSize(timeRange, 18.5, 11, 13, style.fontScale)}
          fontWeight="900"
          style={{ fontFamily: style.fontFamily }}
        >
          {timeRange}
        </text>

        {/* Date bottom left */}
        {wrapTextLines(applyDate, 15, 2).map((line, i) => (
          <text
            key={i}
            x="87"
            y={238 + i * 16}
            textAnchor="middle"
            fill={pal.accentText}
            fontSize="11.5"
            fontWeight="800"
            style={{ fontFamily: style.fontFamily }}
          >
            {line}
          </text>
        ))}

        {/* Right Column: Product + Price + Brand */}
        {productLines.map((line, idx) => (
          <text
            key={idx}
            x="284"
            y={productLines.length === 1 ? 66 : 56 + idx * 24}
            textAnchor="middle"
            fill={pal.text}
            fontSize={computeAutoFontSize(line, 20, 17, 13.5, style.fontScale)}
            fontWeight="900"
            style={{ fontFamily: style.fontFamily }}
          >
            {line.toUpperCase()}
          </text>
        ))}

        <line x1="176" y1="98" x2="392" y2="98" stroke={pal.primary} strokeWidth={1.8 * bw} strokeDasharray="5 3" />

        {content.oldPrice?.trim() && (
          <g>
            <text
              x="284"
              y="134"
              textAnchor="middle"
              fill={pal.mutedText}
              fontSize={20 * style.fontScale}
              fontWeight="700"
              style={{ fontFamily: style.fontFamily }}
            >
              {content.oldPrice}
            </text>
            <line x1="216" y1="128" x2="352" y2="124" stroke={pal.primary} strokeWidth={2.5 * bw} />
          </g>
        )}

        <text
          x="284"
          y={content.oldPrice?.trim() ? '202' : '184'}
          textAnchor="middle"
          fill={pal.isMono ? '#000000' : pal.primary}
          stroke={pal.isMono ? '#000000' : pal.primary}
          strokeWidth="1.2"
          paintOrder="stroke fill"
          fontSize={computeAutoFontSize(priceText, 48, 9, 26, style.fontScale)}
          fontWeight="900"
          letterSpacing="-1.2"
          style={{ fontFamily: style.fontFamily }}
        >
          {priceText}
        </text>

        <line x1="176" y1="232" x2="392" y2="232" stroke={pal.primary} strokeWidth={1.2 * bw} />
        <BrandLogoSvg brand={brand} style={style} cx={284} cy={257} maxWidth={216} maxHeight={26} compact />
      </g>
    );
  }

  // ================= VARIANT 4: STARBURST FLASH BADGE (400 x 400) =================
  const productLines = wrapTextLines(content.productName || 'TÊN SẢN PHẨM', 20, 2);
  return (
    <g>
      <polygon
        points={getStarburstPoints(200, 200, 194, 174, 24)}
        fill={pal.primary}
        stroke={pal.primary}
        strokeWidth={2 * bw}
      />
      <circle cx="200" cy="200" r="165" fill="#ffffff" />
      <circle cx="200" cy="200" r="158" fill={pal.bg} stroke={pal.primary} strokeWidth={4.5 * bw} />

      {/* Top Ribbon */}
      <rect x="74" y="68" width="252" height="40" rx="20" fill={pal.primary} />
      <polygon points={getFivePointStarPoints(94, 88, 6.5, 2.8)} fill={pal.isMono ? '#ffffff' : pal.secondary} />
      <polygon points={getFivePointStarPoints(306, 88, 6.5, 2.8)} fill={pal.isMono ? '#ffffff' : pal.secondary} />
      <text
        x="200"
        y="95"
        textAnchor="middle"
        fill={pal.accentText}
        fontSize={computeAutoFontSize(programName, 19, 16, 13, style.fontScale)}
        fontWeight="900"
        style={{ fontFamily: style.fontFamily }}
      >
        {programName}
      </text>

      {/* Time Slot */}
      <rect
        x="96"
        y="118"
        width="208"
        height="34"
        rx="17"
        fill={pal.isMono ? '#f3f4f6' : pal.secondary}
        stroke={pal.primary}
        strokeWidth={2.5 * bw}
      />
      <ClockIconSvg x={108} y={125} size={20} color="#000000" />
      <text
        x="210"
        y="142"
        textAnchor="middle"
        fill="#000000"
        fontSize={computeAutoFontSize(timeRange, 19, 13, 14, style.fontScale)}
        fontWeight="900"
        style={{ fontFamily: style.fontFamily }}
      >
        {timeRange}
      </text>

      {/* Product */}
      {productLines.map((line, idx) => (
        <text
          key={idx}
          x="200"
          y={productLines.length === 1 ? 182 : 174 + idx * 18}
          textAnchor="middle"
          fill={pal.text}
          fontSize={computeAutoFontSize(line, 16.5, 20, 12, style.fontScale)}
          fontWeight="800"
          style={{ fontFamily: style.fontFamily }}
        >
          {line.toUpperCase()}
        </text>
      ))}

      {/* Price */}
      <text
        x="200"
        y="246"
        textAnchor="middle"
        fill={pal.isMono ? '#000000' : pal.primary}
        stroke={pal.isMono ? '#000000' : pal.primary}
        strokeWidth="1.2"
        paintOrder="stroke fill"
        fontSize={computeAutoFontSize(priceText, 46, 10, 26, style.fontScale)}
        fontWeight="900"
        letterSpacing="-1"
        style={{ fontFamily: style.fontFamily }}
      >
        {priceText}
      </text>

      {/* Date */}
      <rect x="96" y="264" width="208" height="24" rx="12" fill={pal.primary} />
      <text
        x="200"
        y="280"
        textAnchor="middle"
        fill={pal.accentText}
        fontSize={computeAutoFontSize(applyDate, 12, 20, 9.5, style.fontScale)}
        fontWeight="800"
        style={{ fontFamily: style.fontFamily }}
      >
        {applyDate}
      </text>

      {/* Brand */}
      <BrandLogoSvg brand={brand} style={style} cx={200} cy={314} maxWidth={195} maxHeight={24} compact />
    </g>
  );
};
