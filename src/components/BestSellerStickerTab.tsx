import React from 'react';
import { createPortal } from 'react-dom';

/**
 * Helper: Tạo tọa độ đa giác ngôi sao 5 cánh đều tâm (cx, cy), bán kính ngoài R, bán kính trong r
 */
function getFivePointStarPoints(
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
 * Một tem tròn SẢN PHẨM BÁN CHẠY dựng 100% bằng SVG vector trên hệ tọa độ chuẩn 300 × 300.
 * Khi đặt trong lưới trang A4 (viewBox 2100 × 2970 = 210mm × 297mm), scale 910/300 => đường kính chuẩn 910 units = 91mm.
 * - Tỷ lệ hình tròn 1:1 tuyệt đối, không kéo giãn/méo hình
 * - Viền ngoài đen dày, vòng tròn viền phụ bên trong + 2 dải cung đen đối xứng trái/phải
 * - 5 ngôi sao cung trên + biểu tượng trang trí tròn đen + 5 ngôi sao cung dưới
 * - Nội dung chính: SẢN PHẨM (cỡ lớn) / BÁN CHẠY (cỡ lớn nhất), căn giữa tuyệt đối, cỡ chữ tăng tương ứng dễ đọc khi in
 */
function BestSellerStickerGroup({
  offsetX,
  offsetY,
  scale,
  instanceId,
}: {
  offsetX: number;
  offsetY: number;
  scale: number;
  instanceId: string;
}) {
  const clipId = `bs-side-band-clip-${instanceId}`;
  const center = 150;
  const starTrackRadius = 132.5;

  // 5 ngôi sao xếp cong đều theo cung trên (quanh -90°)
  const topStarAngles = [-112, -101, -90, -79, -68];
  // 5 ngôi sao xếp cong đều theo cung dưới (quanh +90°)
  const bottomStarAngles = [68, 79, 90, 101, 112];

  return (
    <g transform={`translate(${offsetX}, ${offsetY}) scale(${scale})`}>
      <defs>
        {/* Cắt phẳng ngang tạo 2 dải cung đen trái/phải giữa viền ngoài và viền trong */}
        <clipPath id={clipId}>
          <rect x="0" y="75" width="300" height="150" />
        </clipPath>
      </defs>

      {/* Nền tròn trắng tuyệt đối */}
      <circle cx={center} cy={center} r="147" fill="#ffffff" />

      {/* Hai dải cung đen đậm hai bên trái/phải giữa vòng ngoài và vòng phụ trong */}
      <circle
        cx={center}
        cy={center}
        r="133.5"
        fill="none"
        stroke="#000000"
        strokeWidth="25"
        clipPath={`url(#${clipId})`}
      />

      {/* Viền ngoài màu đen, độ dày ~5.5–6px trên đường kính 75mm */}
      <circle
        cx={center}
        cy={center}
        r="146"
        fill="none"
        stroke="#000000"
        strokeWidth="6.4"
      />

      {/* Vòng tròn viền phụ bên trong */}
      <circle
        cx={center}
        cy={center}
        r="121"
        fill="none"
        stroke="#000000"
        strokeWidth="3.4"
      />

      {/* 5 ngôi sao cung trên */}
      {topStarAngles.map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const sx = center + starTrackRadius * Math.cos(rad);
        const sy = center + starTrackRadius * Math.sin(rad);
        return (
          <polygon
            key={`top-star-${idx}`}
            points={getFivePointStarPoints(sx, sy, 6.2, 2.55, deg + 90)}
            fill="#000000"
          />
        );
      })}

      {/* 5 ngôi sao cung dưới */}
      {bottomStarAngles.map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const sx = center + starTrackRadius * Math.cos(rad);
        const sy = center + starTrackRadius * Math.sin(rad);
        return (
          <polygon
            key={`bottom-star-${idx}`}
            points={getFivePointStarPoints(sx, sy, 6.2, 2.55, deg - 90)}
            fill="#000000"
          />
        );
      })}

      {/* Biểu tượng trang trí tròn đen phần trên */}
      <g transform="translate(150, 58)">
        <circle cx="0" cy="0" r="18.5" fill="#000000" />
        <g transform="translate(-17.5, -17.5) scale(0.35)">
          <circle cx="48" cy="27" r="8.2" fill="#ffffff" />
          <path
            d="M48 37 C46 42 42 51 40 58 C38 63 35 69 30 74 C28 75.5 30.5 77 32.5 75.5 C37.5 71 41.5 64 44.5 57 L50.5 72 C52.5 77 54.5 79 57.5 78 C59.5 77 58.5 74 56.5 70 L51.5 55 C53.5 52 56.5 48 60.5 46 C64.5 44 69.5 44 72.5 46 C74.5 47 75.5 45 73.5 43 C69.5 40 63.5 40 58.5 43 L52.5 39 C50.5 37 49 36 48 37 Z"
            fill="#ffffff"
          />
          <path
            d="M47 40 C43 42 38 45 33 47 C31 48 30 46 32 45 C36 42 41 39 45 37 Z"
            fill="#ffffff"
          />
          <circle cx="24" cy="33" r="4" fill="#ffffff" />
          <circle cx="20" cy="48" r="4" fill="#ffffff" />
          <circle cx="26" cy="64" r="4" fill="#ffffff" />
          <circle cx="70" cy="29" r="4" fill="#ffffff" />
          <circle cx="78" cy="43" r="4" fill="#ffffff" />
          <circle cx="74" cy="61" r="4" fill="#ffffff" />
          <circle cx="64" cy="73" r="4" fill="#ffffff" />
        </g>
      </g>

      {/* Nội dung chính bên trong: SẢN PHẨM / BÁN CHẠY - căn giữa tuyệt đối, cỡ chữ đậm lớn dễ đọc khi in */}
      <text
        x={center}
        y="142"
        textAnchor="middle"
        fill="#000000"
        stroke="#000000"
        strokeWidth="1.7"
        strokeLinejoin="round"
        paintOrder="stroke fill"
        fontSize="33"
        fontWeight="900"
        letterSpacing="-0.3"
        style={{
          fontFamily: '"UTM Avo", "Montserrat", "Inter", Arial, sans-serif',
        }}
      >
        SẢN PHẨM
      </text>

      <text
        x={center}
        y="196"
        textAnchor="middle"
        fill="#000000"
        stroke="#000000"
        strokeWidth="2.1"
        strokeLinejoin="round"
        paintOrder="stroke fill"
        fontSize="38.5"
        fontWeight="900"
        letterSpacing="-0.5"
        style={{
          fontFamily: '"UTM Avo", "Montserrat", "Inter", Arial, sans-serif',
        }}
      >
        BÁN CHẠY
      </text>
    </g>
  );
}

/**
 * Trang in A4 dọc chuẩn 210mm × 297mm (viewBox 2100 × 2970, tỉ lệ 10 units = 1mm):
 * - 2 cột × 3 hàng = 6 tem tròn đồng đều Ø91mm (910 units), tỷ lệ 1:1 tối đa vùng in A4
 * - Khoảng cách ngang 6mm (60 units), khoảng cách dọc 5mm (50 units) — tối ưu dễ cắt, không chồng lấn
 * - Căn giữa tuyệt đối toàn bộ cụm 6 tem trên trang giấy, giảm tối đa lề trắng nhưng vẫn an toàn vùng in máy in laser:
 *   Lề trái/phải = (210 - (91*2 + 6)) / 2 = 11mm (110 units)
 *   Lề trên/dưới = (297 - (91*3 + 5*2)) / 2 = 7mm (70 units)
 */
function BestSellerA4SvgSheet({
  prefix,
  forPrint = false,
}: {
  prefix: string;
  forPrint?: boolean;
}) {
  const stickerDiameter = 910; // 91mm (kích thước tối đa an toàn trên khổ A4 dọc cho 6 tem)
  const colGap = 60; // 6mm
  const rowGap = 50; // 5mm
  const startX = (2100 - (stickerDiameter * 2 + colGap)) / 2; // 110 (11mm)
  const startY = (2970 - (stickerDiameter * 3 + rowGap * 2)) / 2; // 70 (7mm)
  const stickerScale = stickerDiameter / 300; // 3.0333... (tỷ lệ 1:1)

  const positions: Array<{ x: number; y: number; index: number }> = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      positions.push({
        x: startX + col * (stickerDiameter + colGap),
        y: startY + row * (stickerDiameter + rowGap),
        index: row * 2 + col,
      });
    }
  }

  return (
    <svg
      viewBox="0 0 2100 2970"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Trang in A4 gồm 6 tem tròn Sản Phẩm Bán Chạy"
      className="bestseller-a4-sheet"
      style={
        forPrint
          ? {
              width: '210mm',
              height: '297mm',
              minWidth: '210mm',
              minHeight: '297mm',
              maxWidth: '210mm',
              maxHeight: '297mm',
              display: 'block',
              backgroundColor: '#ffffff',
              boxSizing: 'border-box',
              margin: '0 auto',
            }
          : {
              width: '100%',
              height: 'auto',
              display: 'block',
              backgroundColor: '#ffffff',
              boxSizing: 'border-box',
            }
      }
    >
      {/* Nền trang giấy A4 trắng tuyệt đối */}
      <rect x="0" y="0" width="2100" height="2970" fill="#ffffff" />

      {/* 6 tem tròn (2 cột × 3 hàng) */}
      {positions.map((pos) => (
        <BestSellerStickerGroup
          key={`${prefix}-stk-${pos.index}`}
          offsetX={pos.x}
          offsetY={pos.y}
          scale={stickerScale}
          instanceId={`${prefix}-${pos.index}`}
        />
      ))}
    </svg>
  );
}

/**
 * Icon máy in giống nút vàng mẫu hướng dẫn in
 */
function ClassicPrinterIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
      aria-hidden="true"
    >
      <rect x="8" y="3" width="16" height="9" rx="1" fill="#ffffff" stroke="#475569" strokeWidth="1.5" />
      <line x1="11" y1="6.5" x2="21" y2="6.5" stroke="#94a3b8" strokeWidth="1.3" />
      <line x1="11" y1="9" x2="18" y2="9" stroke="#94a3b8" strokeWidth="1.3" />
      <rect x="3" y="11" width="26" height="12" rx="2.5" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
      <rect x="5" y="13" width="22" height="4" rx="1" fill="#94a3b8" />
      <circle cx="24.5" cy="15" r="1.4" fill="#38bdf8" />
      <rect x="8" y="19" width="16" height="10" rx="1" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
      <line x1="11" y1="22.5" x2="21" y2="22.5" stroke="#64748b" strokeWidth="1.4" />
      <line x1="11" y1="25.5" x2="19" y2="25.5" stroke="#64748b" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Minh họa giao diện hộp thoại Chrome Print "More settings" bằng HTML/CSS sắc nét
 */
function ChromePrintSettingsMock() {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '4px',
        padding: '10px 10px 12px 10px',
        border: '1px solid #cbd5e1',
        fontFamily: 'Inter, Arial, sans-serif',
        color: '#202124',
        fontSize: '11px',
        lineHeight: 1.35,
        userSelect: 'none',
      }}
    >
      {/* Header: More settings ^ */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: '8px',
          marginBottom: '8px',
          borderBottom: '1px solid #e5e7eb',
        }}
      >
        <span
          style={{
            border: '1.5px solid #ef4444',
            padding: '2px 5px',
            fontWeight: 600,
            fontSize: '11px',
            color: '#202124',
          }}
        >
          More settings
        </span>
        <span style={{ color: '#5f6368', fontSize: '11px', fontWeight: 700 }}>^</span>
      </div>

      {/* Paper size: A4 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '88px 1fr',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '7px',
        }}
      >
        <span style={{ color: '#5f6368', fontSize: '10.5px' }}>Paper size</span>
        <div style={{ border: '1.5px solid #ef4444', padding: '2px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid #dadce0',
              borderRadius: '3px',
              padding: '3px 7px',
              backgroundColor: '#ffffff',
              fontSize: '10.5px',
              fontWeight: 600,
            }}
          >
            <span>A4</span>
            <span style={{ fontSize: '8px', color: '#5f6368' }}>▼</span>
          </div>
        </div>
      </div>

      {/* Pages per sheet: 1 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '88px 1fr',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '7px',
        }}
      >
        <span style={{ color: '#5f6368', fontSize: '10.5px' }}>Pages per sheet</span>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: '1px solid #dadce0',
            borderRadius: '3px',
            padding: '3px 7px',
            backgroundColor: '#ffffff',
            fontSize: '10.5px',
            margin: '0 3px',
          }}
        >
          <span>1</span>
          <span style={{ fontSize: '8px', color: '#5f6368' }}>▼</span>
        </div>
      </div>

      {/* Margins: None */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '88px 1fr',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '7px',
        }}
      >
        <span style={{ color: '#5f6368', fontSize: '10.5px' }}>Margins</span>
        <div style={{ border: '1.5px solid #ef4444', padding: '2px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid #dadce0',
              borderRadius: '3px',
              padding: '3px 7px',
              backgroundColor: '#ffffff',
              fontSize: '10.5px',
              fontWeight: 600,
            }}
          >
            <span>None</span>
            <span style={{ fontSize: '8px', color: '#5f6368' }}>▼</span>
          </div>
        </div>
      </div>

      {/* Scale: 100% */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '88px 1fr',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '9px',
        }}
      >
        <span style={{ color: '#5f6368', fontSize: '10.5px' }}>Scale</span>
        <div style={{ border: '1.5px solid #ef4444', padding: '2px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid #dadce0',
              borderRadius: '3px',
              padding: '3px 7px',
              backgroundColor: '#ffffff',
              fontSize: '10.5px',
              fontWeight: 600,
            }}
          >
            <span>100%</span>
            <span style={{ fontSize: '8px', color: '#5f6368' }}>▼</span>
          </div>
        </div>
      </div>

      {/* Options: Headers and footers (OFF) + Background graphics (ON) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '88px 1fr',
          alignItems: 'start',
          gap: '6px',
        }}
      >
        <span style={{ color: '#5f6368', fontSize: '10.5px', paddingTop: '3px' }}>Options</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {/* Headers and footers: Tắt */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '2px 4px',
            }}
          >
            <span
              style={{
                width: '13px',
                height: '13px',
                borderRadius: '2px',
                border: '1.5px solid #9aa0a6',
                backgroundColor: '#ffffff',
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            <span style={{ fontSize: '10px', color: '#5f6368' }}>
              Headers and footers <strong style={{ color: '#dc2626' }}>(Tắt)</strong>
            </span>
          </div>

          {/* Background graphics: Bật */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: '1.5px solid #ef4444',
              padding: '3px 4px',
            }}
          >
            <span
              style={{
                width: '13px',
                height: '13px',
                borderRadius: '2px',
                backgroundColor: '#1a73e8',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              ✓
            </span>
            <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#202124' }}>
              Background graphics
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Trang in tem SẢN PHẨM BÁN CHẠY (Tool Hỗ Trợ)
 * - Trái/Giữa: Xem trước đúng bố cục 1 trang A4 dọc gồm 6 tem tròn (2 cột × 3 hàng, Ø75mm), auto-fit 100% trên mọi màn hình
 * - Phải: Bảng HƯỚNG DẪN IN chuẩn phong cách hình mẫu + nút vàng nổi bật BẤM ĐỂ IN
 * - Khi nhấn BẤM ĐỂ IN -> window.print() chỉ in đúng 1 trang A4 gồm 6 tem (qua Portal tách biệt + @media print)
 */
export default function BestSellerStickerTab() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bestseller-screen-root w-full max-w-full overflow-x-hidden">
      {/* CSS tách biệt tuyệt đối chế độ Xem trước (screen) và Chế độ In (@media print) */}
      <style type="text/css">
        {`
          .bestseller-print-portal {
            display: none;
          }

          @media print {
            @page {
              size: A4 portrait;
              margin: 0 !important;
            }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              width: 210mm !important;
              height: 297mm !important;
              min-height: 0 !important;
              overflow: hidden !important;
              background: #ffffff !important;
              zoom: 1 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            /* Ẩn toàn bộ thanh điều hướng, nút bấm, bảng hướng dẫn và giao diện CRM khi in */
            body > *:not(.bestseller-print-portal) {
              display: none !important;
            }
            #root {
              display: none !important;
            }
            .bestseller-print-portal {
              display: block !important;
              position: static !important;
              margin: 0 !important;
              padding: 0 !important;
              width: 210mm !important;
              height: 297mm !important;
              overflow: hidden !important;
              background: #ffffff !important;
              page-break-after: avoid !important;
              break-after: avoid !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            .bestseller-print-portal .bestseller-a4-sheet {
              box-shadow: none !important;
              border: none !important;
              margin: 0 !important;
              page-break-after: avoid !important;
              break-after: avoid !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
          }
        `}
      </style>

      {/* Bố cục màn hình: Trái/Chính là trang xem trước A4 (6 tem tròn), Phải là bảng Hướng dẫn in */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden w-full max-w-full">
        <div className="flex flex-col lg:flex-row items-stretch w-full max-w-full">
          {/* CỘT TRÁI / CHÍNH: VÙNG XEM TRƯỚC TRANG IN A4 (6 TEM TRÒN) */}
          <div className="flex-1 min-w-0 max-w-full bg-slate-100/70 p-2.5 sm:p-5 lg:p-6 flex flex-col items-center">
            {/* Thanh thông tin tóm tắt nhỏ trên cùng (chỉ hiển thị xem trước) */}
            <div className="w-full max-w-[740px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 px-0.5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-black uppercase tracking-wider whitespace-nowrap shrink-0">
                  SẢN PHẨM BÁN CHẠY
                </span>
                <span className="text-[11.5px] sm:text-[13px] font-bold text-slate-600 leading-snug">
                  Khổ A4 dọc (210 × 297 mm) • 6 tem tròn lớn Ø91 mm (2 cột × 3 hàng)
                </span>
              </div>

              {/* Nút in nhanh cho Mobile (hiện ở màn hình nhỏ ngay phía trên bản xem trước) */}
              <button
                type="button"
                onClick={handlePrint}
                className="lg:hidden w-fit inline-flex items-center gap-2 px-4 py-2 rounded-md font-black text-[13px] uppercase tracking-wide shadow-sm active:scale-95 transition-transform cursor-pointer shrink-0"
                style={{
                  backgroundColor: '#ffd400',
                  color: '#000000',
                  border: '1px solid #d4af00',
                }}
              >
                <ClassicPrinterIcon />
                <span>BẤM ĐỂ IN</span>
              </button>
            </div>

            {/* Khung trang A4 xem trước responsive 100% bằng SVG viewBox chuẩn 2100 × 2970 */}
            <div className="w-full max-w-[740px] bg-white shadow-xl border border-slate-200 overflow-hidden">
              <BestSellerA4SvgSheet prefix="preview" forPrint={false} />
            </div>
          </div>

          {/* CỘT PHẢI: BẢNG HƯỚNG DẪN IN + NÚT VÀNG BẤM ĐỂ IN (ĐÚNG PHONG CÁCH MẪU) */}
          <aside
            className="w-full lg:w-[340px] xl:w-[360px] shrink-0 p-4 sm:p-5 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l border-slate-300"
            style={{
              backgroundColor: '#d9d9d9',
              color: '#111111',
            }}
          >
            {/* Nút vàng nổi bật: 🖨 BẤM ĐỂ IN */}
            <button
              type="button"
              onClick={handlePrint}
              className="w-fit inline-flex items-center gap-2.5 px-5 py-2.5 rounded-sm font-black uppercase tracking-tight shadow-sm hover:brightness-95 active:scale-[0.98] transition-all cursor-pointer"
              style={{
                backgroundColor: '#ffd400',
                color: '#000000',
                border: '1px solid #d4af00',
                fontFamily: '"UTM Avo", "Inter", sans-serif',
                fontSize: '17px',
              }}
            >
              <ClassicPrinterIcon />
              <span>BẤM ĐỂ IN</span>
            </button>

            {/* Tiêu đề & Hướng dẫn chi tiết */}
            <div
              className="space-y-3"
              style={{
                fontFamily: '"UTM Avo", "Inter", Arial, sans-serif',
              }}
            >
              <h3
                className="font-black uppercase tracking-tight text-black"
                style={{ fontSize: '17px' }}
              >
                HƯỚNG DẪN IN
              </h3>

              <p className="font-semibold leading-snug text-black" style={{ fontSize: '13.5px' }}>
                1. Sử Dụng Trình Duyệt <strong>GOOGLE CHROME</strong> Để In.
              </p>

              <p className="font-semibold leading-snug text-black" style={{ fontSize: '13.5px' }}>
                2. Khi In Điều Chỉnh Các Thông Số Như Sau:
              </p>

              <ul className="space-y-2 font-semibold text-black pl-0.5" style={{ fontSize: '13px' }}>
                <li className="flex items-start gap-2">
                  <span className="text-[10px] mt-1 shrink-0">▶</span>
                  <span>Chọn Cài Đặt Khác (More settings).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[10px] mt-1 shrink-0">▶</span>
                  <span>Paper size (Khổ giấy): <strong>A4</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[10px] mt-1 shrink-0">▶</span>
                  <span>Pages per sheet: <strong>1</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[10px] mt-1 shrink-0">▶</span>
                  <span>Margins (Lề): <strong>None (Không Có)</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[10px] mt-1 shrink-0">▶</span>
                  <span>Scale (Tỷ lệ): <strong>100%</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[10px] mt-1 shrink-0">▶</span>
                  <span>Tick Chọn: <strong>Background graphics</strong> (Hiển Thị Đồ Họa Nền).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[10px] mt-1 shrink-0">▶</span>
                  <span>Tắt <strong>Headers and footers</strong> (Bỏ chọn).</span>
                </li>
              </ul>
            </div>

            {/* Hình minh họa cài đặt Chrome Print More settings */}
            <div className="pt-1">
              <ChromePrintSettingsMock />
            </div>
          </aside>
        </div>
      </div>

      {/* PORTAL CHUYÊN DỤNG ĐỂ IN: Chỉ hiển thị khi @media print kích hoạt, xuất đúng 1 trang A4 gồm 6 tem */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="bestseller-print-portal">
            <BestSellerA4SvgSheet prefix="print" forPrint={true} />
          </div>,
          document.body
        )}
    </div>
  );
}
