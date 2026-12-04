import React from 'react';
import { BrandConfig, StickerContentData, StickerRendererKey, StickerStyleConfig } from '../types';
import { BrandLogoSvg } from './BrandLogoSvg';
import {
  computeAutoFontSize,
  getFivePointStarPoints,
  getRegularPolygonPoints,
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
 * Group 1: STICKER SẢN PHẨM GIÁ SỐC (Hexagonal Multi-Layer Designs)
 * ViewBox: 400 × 440 — Pointy-top hexagon with iconic multi-layer black/white frames
 * Variants:
 * - gs-hex-dual: Giá cũ gạch ngang + Giá mới nổi bật
 * - gs-hex-k: Giá bán dạng K (VD: 199K, 490K)
 * - gs-hex-trieu: Giá bán hàng triệu (VD: 5,99 TRIỆU)
 * - gs-hex-percent: Giảm sốc theo phần trăm (-50%)
 * - gs-hex-color: Lục giác màu sắc thương hiệu kèm badge % giảm
 */
export const GiaSocStickerSvg: React.FC<GroupRendererProps> = ({
  rendererKey,
  content,
  style,
  brand,
  instanceId,
}) => {
  const pal = resolvePalette(style);
  const bw = Math.max(0.5, Math.min(2, style.borderThickness || 1));
  const cx = 200;
  const cy = 220;

  // Multi-layer hexagonal geometry (tall crisp hexagon matching TNB / DMX retail style)
  const outerHex = getRegularPolygonPoints(cx, cy, 206, 6, -90, 0.96, 1.03);
  const gapHex = getRegularPolygonPoints(cx, cy, 193 - (bw - 1) * 3, 6, -90, 0.96, 1.03);
  const innerStrokeHex = getRegularPolygonPoints(cx, cy, 184 - (bw - 1) * 3, 6, -90, 0.96, 1.03);
  const fineHex = getRegularPolygonPoints(cx, cy, 173 - (bw - 1) * 2.5, 6, -90, 0.96, 1.03);

  const clipId = `gs-hex-clip-${instanceId}`;
  const productLines = wrapTextLines(content.productName || 'TÊN SẢN PHẨM', 22, 2);
  const titleText = (content.title || 'GIẢM SỐC').toUpperCase();
  const titleSize = computeAutoFontSize(titleText, 30, 11, 18, style.fontScale);

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <polygon points={fineHex} />
        </clipPath>
      </defs>

      {/* Layer 1: Outermost thick ink frame */}
      <polygon points={outerHex} fill={pal.primary} stroke={pal.primary} strokeWidth={2 * bw} strokeLinejoin="round" />

      {/* Layer 2: Crisp white separation ring */}
      <polygon points={gapHex} fill="#ffffff" stroke="#ffffff" strokeWidth="1" strokeLinejoin="round" />

      {/* Layer 3: Inner bold black/brand border */}
      <polygon
        points={innerStrokeHex}
        fill={pal.bg}
        stroke={pal.primary}
        strokeWidth={6.5 * bw}
        strokeLinejoin="round"
      />

      {/* Layer 4: Subtle inner precision pinstripe */}
      <polygon
        points={fineHex}
        fill="none"
        stroke={pal.primary}
        strokeWidth={1.6 * bw}
        strokeDasharray={rendererKey === 'gs-hex-percent' ? '6 4' : undefined}
        strokeLinejoin="round"
      />

      {/* Top Crown Header Banner inside hexagon */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="20" y="34" width="360" height="86" fill={pal.primary} />
        {/* Decorative angled accent line under header */}
        <rect
          x="20"
          y="114"
          width="360"
          height="6"
          fill={pal.isMono ? '#ffffff' : pal.secondary}
        />
        <line x1="20" y1="121" x2="380" y2="121" stroke={pal.primary} strokeWidth={2 * bw} />

        {/* Small stars flanking header */}
        <polygon points={getFivePointStarPoints(118, 72, 6, 2.5)} fill={pal.accentText} />
        <polygon points={getFivePointStarPoints(282, 72, 6, 2.5)} fill={pal.accentText} />
        <polygon points={getFivePointStarPoints(200, 56, 7.5, 3)} fill={pal.isMono ? '#ffffff' : pal.secondary} />

        {/* Main Header Title: GIẢM SỐC */}
        <text
          x={cx}
          y="102"
          textAnchor="middle"
          fill={pal.accentText}
          fontSize={titleSize}
          fontWeight="900"
          letterSpacing="0.8"
          style={{ fontFamily: style.fontFamily }}
        >
          {titleText}
        </text>
      </g>

      {/* ================= VARIANT A: DUAL PRICE (GIÁ CŨ + GIÁ MỚI) ================= */}
      {rendererKey === 'gs-hex-dual' && (
        <g>
          {/* Product Name */}
          {productLines.map((line, idx) => (
            <text
              key={idx}
              x={cx}
              y={productLines.length === 1 ? 156 : 146 + idx * 21}
              textAnchor="middle"
              fill={pal.text}
              fontSize={computeAutoFontSize(line, 18, 20, 12.5, style.fontScale)}
              fontWeight="800"
              style={{ fontFamily: style.fontFamily }}
            >
              {line.toUpperCase()}
            </text>
          ))}

          {/* Divider line */}
          <line x1="68" y1="176" x2="332" y2="176" stroke={pal.primary} strokeWidth={1.4 * bw} strokeDasharray="5 3" />

          {/* Old Price with crisp diagonal/horizontal strikethrough */}
          {content.oldPrice?.trim() && (
            <g>
              <text
                x={cx}
                y="206"
                textAnchor="middle"
                fill={pal.mutedText}
                fontSize={computeAutoFontSize(content.oldPrice, 22, 12, 15, style.fontScale)}
                fontWeight="700"
                style={{ fontFamily: style.fontFamily }}
              >
                {content.oldPrice}
              </text>
              <line
                x1={cx - Math.min(115, Math.max(48, content.oldPrice.length * 7.8))}
                y1="201"
                x2={cx + Math.min(115, Math.max(48, content.oldPrice.length * 7.8))}
                y2="195"
                stroke={pal.primary}
                strokeWidth={2.8 * bw}
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Hero New Price */}
          <text
            x={cx}
            y={content.oldPrice?.trim() ? '272' : '256'}
            textAnchor="middle"
            fill={pal.isMono ? '#000000' : pal.primary}
            stroke={pal.isMono ? '#000000' : pal.primary}
            strokeWidth="1.2"
            paintOrder="stroke fill"
            fontSize={computeAutoFontSize(content.newPrice || '8.990.000đ', 54, 9, 30, style.fontScale)}
            fontWeight="900"
            letterSpacing="-1.2"
            style={{ fontFamily: style.fontFamily }}
          >
            {content.newPrice || '8.990.000đ'}
          </text>

          {/* Optional discount badge pill if entered */}
          {content.discountPercent?.trim() && (
            <g transform="translate(274, 183)">
              <rect
                x="-34"
                y="-14"
                width="68"
                height="24"
                rx="12"
                fill={pal.primary}
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill={pal.accentText}
                fontSize="13.5"
                fontWeight="900"
                style={{ fontFamily: style.fontFamily }}
              >
                {content.discountPercent}
              </text>
            </g>
          )}
        </g>
      )}

      {/* ================= VARIANT B: GIÁ BÁN DẠNG K (VD: 199K) ================= */}
      {rendererKey === 'gs-hex-k' && (
        <g>
          {/* Product Name */}
          {productLines.map((line, idx) => (
            <text
              key={idx}
              x={cx}
              y={productLines.length === 1 ? 154 : 144 + idx * 20}
              textAnchor="middle"
              fill={pal.text}
              fontSize={computeAutoFontSize(line, 18, 20, 12.5, style.fontScale)}
              fontWeight="800"
              style={{ fontFamily: style.fontFamily }}
            >
              {line.toUpperCase()}
            </text>
          ))}

          {/* Subtitle / Old price line */}
          {content.oldPrice?.trim() && (
            <g>
              <text
                x={cx}
                y="192"
                textAnchor="middle"
                fill={pal.mutedText}
                fontSize={18 * style.fontScale}
                fontWeight="700"
                style={{ fontFamily: style.fontFamily }}
              >
                Giá gốc: {content.oldPrice}
              </text>
              <line x1="125" y1="186" x2="275" y2="186" stroke={pal.primary} strokeWidth={2.2 * bw} />
            </g>
          )}

          {/* Giant Number + Bold "K" Suffix */}
          <g transform="translate(200, 272)">
            {(() => {
              const numVal = (content.newPrice || '199').replace(/[kK]$/g, '').trim();
              const suffix = (content.priceSuffix || 'K').toUpperCase();
              const numFont = computeAutoFontSize(numVal, 94, 3, 52, style.fontScale);
              const approxNumW = numVal.length * numFont * 0.56;
              const badgeW = Math.max(44, suffix.length * 26 + 16);
              const totalW = approxNumW + badgeW + 6;
              const numX = -totalW / 2 + approxNumW / 2;
              const badgeX = -totalW / 2 + approxNumW + 6;

              return (
                <>
                  <text
                    x={numX}
                    y="6"
                    textAnchor="middle"
                    fill={pal.isMono ? '#000000' : pal.primary}
                    stroke={pal.isMono ? '#000000' : pal.primary}
                    strokeWidth="1.6"
                    paintOrder="stroke fill"
                    fontSize={numFont}
                    fontWeight="900"
                    letterSpacing="-2"
                    style={{ fontFamily: style.fontFamily }}
                  >
                    {numVal}
                  </text>
                  <rect
                    x={badgeX}
                    y={-numFont * 0.68}
                    width={badgeW}
                    height={numFont * 0.56}
                    rx="10"
                    fill={pal.primary}
                  />
                  <text
                    x={badgeX + badgeW / 2}
                    y={-numFont * 0.24}
                    textAnchor="middle"
                    fill={pal.accentText}
                    fontSize={Math.max(24, numFont * 0.44)}
                    fontWeight="900"
                    style={{ fontFamily: style.fontFamily }}
                  >
                    {suffix}
                  </text>
                  <line
                    x1={badgeX + 4}
                    y1={2}
                    x2={badgeX + badgeW - 4}
                    y2={2}
                    stroke={pal.primary}
                    strokeWidth={4 * bw}
                    strokeLinecap="round"
                  />
                </>
              );
            })()}
          </g>
        </g>
      )}

      {/* ================= VARIANT C: GIÁ BÁN HÀNG TRIỆU (VD: 5,99 TR) ================= */}
      {rendererKey === 'gs-hex-trieu' && (
        <g>
          {/* Product Name */}
          {productLines.map((line, idx) => (
            <text
              key={idx}
              x={cx}
              y={productLines.length === 1 ? 152 : 142 + idx * 19}
              textAnchor="middle"
              fill={pal.text}
              fontSize={computeAutoFontSize(line, 17.5, 21, 12.5, style.fontScale)}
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
                y="188"
                textAnchor="middle"
                fill={pal.mutedText}
                fontSize={18 * style.fontScale}
                fontWeight="700"
                style={{ fontFamily: style.fontFamily }}
              >
                {content.oldPrice}
              </text>
              <line x1="130" y1="183" x2="270" y2="179" stroke={pal.primary} strokeWidth={2.5 * bw} />
            </g>
          )}

          {/* Subtitle pill: CHỈ CÒN */}
          {content.subtitle?.trim() && (
            <g transform="translate(200, 206)">
              <rect x="-56" y="-11" width="112" height="20" rx="10" fill={pal.isMono ? '#000000' : pal.secondary} />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill={pal.isMono ? '#ffffff' : '#111111'}
                fontSize="11.5"
                fontWeight="900"
                letterSpacing="0.8"
                style={{ fontFamily: style.fontFamily }}
              >
                {content.subtitle.toUpperCase()}
              </text>
            </g>
          )}

          {/* Oversized Million Value + TRIỆU stamp */}
          <g transform="translate(200, 276)">
            {(() => {
              const numVal = (content.newPrice || '5,99').trim();
              const suffix = (content.priceSuffix || 'TRIỆU').toUpperCase();
              const numFont = computeAutoFontSize(numVal, 78, 4, 46, style.fontScale);
              const approxNumW = numVal.length * numFont * 0.52;
              const badgeW = Math.max(62, suffix.length * 12 + 16);
              const totalW = approxNumW + badgeW + 6;
              const numX = -totalW / 2 + approxNumW / 2;
              const badgeX = -totalW / 2 + approxNumW + 6;

              return (
                <>
                  <text
                    x={numX}
                    y="4"
                    textAnchor="middle"
                    fill={pal.isMono ? '#000000' : pal.primary}
                    stroke={pal.isMono ? '#000000' : pal.primary}
                    strokeWidth="1.4"
                    paintOrder="stroke fill"
                    fontSize={numFont}
                    fontWeight="900"
                    letterSpacing="-1.5"
                    style={{ fontFamily: style.fontFamily }}
                  >
                    {numVal}
                  </text>
                  <rect
                    x={badgeX}
                    y={-numFont * 0.62}
                    width={badgeW}
                    height={36}
                    rx="7"
                    fill={pal.primary}
                  />
                  <text
                    x={badgeX + badgeW / 2}
                    y={-numFont * 0.62 + 24}
                    textAnchor="middle"
                    fill={pal.accentText}
                    fontSize="16"
                    fontWeight="900"
                    style={{ fontFamily: style.fontFamily }}
                  >
                    {suffix}
                  </text>
                  <text
                    x={badgeX + badgeW / 2}
                    y={4}
                    textAnchor="middle"
                    fill={pal.text}
                    fontSize="12"
                    fontWeight="800"
                    style={{ fontFamily: style.fontFamily }}
                  >
                    VNĐ
                  </text>
                </>
              );
            })()}
          </g>
        </g>
      )}

      {/* ================= VARIANT D: GIẢM THEO PHẦN TRĂM (-50%) ================= */}
      {rendererKey === 'gs-hex-percent' && (
        <g>
          {/* Subtitle above percentage */}
          {content.subtitle?.trim() && (
            <text
              x={cx}
              y="150"
              textAnchor="middle"
              fill={pal.text}
              fontSize={computeAutoFontSize(content.subtitle, 18, 22, 13, style.fontScale)}
              fontWeight="900"
              letterSpacing="1"
              style={{ fontFamily: style.fontFamily }}
            >
              {content.subtitle.toUpperCase()}
            </text>
          )}

          {/* Flanking lightning rays */}
          <g stroke={pal.primary} strokeWidth={3 * bw} strokeLinecap="round">
            <line x1="68" y1="196" x2="86" y2="205" />
            <line x1="62" y1="220" x2="84" y2="220" />
            <line x1="68" y1="244" x2="86" y2="235" />
            <line x1="332" y1="196" x2="314" y2="205" />
            <line x1="338" y1="220" x2="316" y2="220" />
            <line x1="332" y1="244" x2="314" y2="235" />
          </g>

          {/* Massive Percentage */}
          <text
            x={cx}
            y="246"
            textAnchor="middle"
            fill={pal.isMono ? '#000000' : pal.primary}
            stroke={pal.isMono ? '#000000' : pal.primary}
            strokeWidth="2"
            paintOrder="stroke fill"
            fontSize={computeAutoFontSize(content.discountPercent || '50%', 92, 4, 52, style.fontScale)}
            fontWeight="900"
            letterSpacing="-2"
            style={{ fontFamily: style.fontFamily }}
          >
            {content.discountPercent || '50%'}
          </text>

          {/* Product / Category Scope */}
          {productLines.map((line, idx) => (
            <text
              key={idx}
              x={cx}
              y={274 + idx * 18}
              textAnchor="middle"
              fill={pal.text}
              fontSize={computeAutoFontSize(line, 15.5, 24, 12, style.fontScale)}
              fontWeight="800"
              style={{ fontFamily: style.fontFamily }}
            >
              {line.toUpperCase()}
            </text>
          ))}
        </g>
      )}

      {/* ================= VARIANT E: LỤC GIÁC MÀU SẮC NỔI BẬT + BADGE % ================= */}
      {rendererKey === 'gs-hex-color' && (
        <g>
          {/* Product Name */}
          {productLines.map((line, idx) => (
            <text
              key={idx}
              x={cx}
              y={productLines.length === 1 ? 152 : 143 + idx * 19}
              textAnchor="middle"
              fill={pal.text}
              fontSize={computeAutoFontSize(line, 17.5, 22, 12.5, style.fontScale)}
              fontWeight="800"
              style={{ fontFamily: style.fontFamily }}
            >
              {line.toUpperCase()}
            </text>
          ))}

          {/* Old Price + Discount Pill inline */}
          <g transform="translate(200, 192)">
            {content.oldPrice?.trim() && (
              <g transform={content.discountPercent?.trim() ? 'translate(-44, 0)' : 'translate(0, 0)'}>
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill={pal.mutedText}
                  fontSize={19 * style.fontScale}
                  fontWeight="700"
                  style={{ fontFamily: style.fontFamily }}
                >
                  {content.oldPrice}
                </text>
                <line x1="-58" y1="-5" x2="58" y2="-8" stroke={pal.primary} strokeWidth={2.4 * bw} />
              </g>
            )}
            {content.discountPercent?.trim() && (
              <g transform={content.oldPrice?.trim() ? 'translate(74, -6)' : 'translate(0, -6)'}>
                <rect x="-36" y="-13" width="72" height="24" rx="12" fill={pal.primary} />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill={pal.accentText}
                  fontSize="13.5"
                  fontWeight="900"
                  style={{ fontFamily: style.fontFamily }}
                >
                  {content.discountPercent}
                </text>
              </g>
            )}
          </g>

          {/* Highlight Price Capsule */}
          <rect
            x="56"
            y="208"
            width="288"
            height="74"
            rx="16"
            fill={pal.isMono ? '#000000' : pal.secondary}
            stroke={pal.primary}
            strokeWidth={3.5 * bw}
          />
          <text
            x={cx}
            y="262"
            textAnchor="middle"
            fill={pal.isMono ? '#ffffff' : '#111111'}
            fontSize={computeAutoFontSize(content.newPrice || '7.490.000đ', 48, 9, 28, style.fontScale)}
            fontWeight="900"
            letterSpacing="-1"
            style={{ fontFamily: style.fontFamily }}
          >
            {content.newPrice || '7.490.000đ'}
          </text>
        </g>
      )}

      {/* ================= SHARED FOOTER: BRAND LOGO + VALIDITY PERIOD ================= */}
      {/* Brand Logo Strip */}
      <BrandLogoSvg
        brand={brand}
        style={style}
        cx={cx}
        cy={312}
        maxWidth={240}
        maxHeight={28}
        surface="on-light"
        compact
      />

      {/* Bottom Validity Period Bar clipped cleanly inside bottom point of hexagon */}
      {content.validityPeriod?.trim() && (
        <g clipPath={`url(#${clipId})`}>
          <rect x="30" y="336" width="340" height="72" fill={pal.primary} />
          <text
            x={cx}
            y="362"
            textAnchor="middle"
            fill={pal.accentText}
            fontSize={computeAutoFontSize(content.validityPeriod, 14, 24, 10.5, style.fontScale)}
            fontWeight="800"
            letterSpacing="0.4"
            style={{ fontFamily: style.fontFamily }}
          >
            {content.validityPeriod.toUpperCase()}
          </text>
        </g>
      )}
    </g>
  );
};
