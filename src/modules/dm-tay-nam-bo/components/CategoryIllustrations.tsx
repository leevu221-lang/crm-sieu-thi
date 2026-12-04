import React from 'react';
import { DmIllustrationKey } from '../types';

interface CategoryIllustrationProps {
  type: DmIllustrationKey;
  className?: string;
}

/**
 * Bộ 8 hình minh họa vector SVG thiết kế riêng sát theo mẫu giao diện AdminTNB.com:
 * 1. POP-UP (Hai standee đỏ "ƯU ĐÃI NGON" kèm nơ vàng & khung trắng)
 * 2. STICKER (Tem bát giác viền đen kép đặt trước tờ giấy khổ dọc)
 * 3. HỖ TRỢ (Trang tài liệu viền vàng, máy tính, bảng ghi chú & cây bút)
 * 4. TRANG TRÍ (Hai khung viền xanh dương với hoa hồng đỏ & cánh bướm cam)
 * 5. VẬN HÀNH (Thư mục xám đậm chứa hồ sơ trắng có điểm nhấn đỏ rượu vang)
 * 6. HÌNH ẢNH (Cụm thiết bị điện máy: Tủ lạnh, Tivi, Máy lạnh, Máy giặt)
 * 7. HỘP THƯ TNB (Điện thoại hiển thị phong bì vàng mở, máy bay giấy & badge đỏ "1")
 * 8. TRIỂN KHAI (Túi mua sắm cam gắn thẻ tag "-50%" & hộp quà xanh hoàng gia nơ bạc)
 */
export const CategoryIllustration: React.FC<CategoryIllustrationProps> = ({
  type,
  className = 'w-full h-full',
}) => {
  switch (type) {
    case 'pop-up':
      return (
        <svg viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
          {/* Small left Pop-up standee */}
          <g>
            <rect x="24" y="64" width="44" height="92" rx="1.5" fill="#E95750" />
            <text x="46" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="800" fontFamily="Inter, sans-serif">
              ƯU ĐÃI
            </text>
            <text x="46" y="88.5" textAnchor="middle" fill="#FDE047" fontSize="11.5" fontWeight="900" fontFamily="Inter, sans-serif">
              NGON
            </text>
            {/* Mini bow */}
            <path d="M46 95 L38.5 91.5 L39.5 98 Z" fill="#FACC15" />
            <path d="M46 95 L53.5 91.5 L52.5 98 Z" fill="#FACC15" />
            <circle cx="46" cy="95" r="2.2" fill="#FEF08A" />
            <path d="M44.5 96.5 L41.5 101 L44 101.5 Z" fill="#EAB308" />
            <path d="M47.5 96.5 L50.5 101 L48 101.5 Z" fill="#EAB308" />
            {/* White price/content area */}
            <rect x="28.5" y="102" width="35" height="49" fill="#FFFFFF" />
          </g>

          {/* Main right Pop-up standee */}
          <g>
            <rect x="75" y="14" width="118" height="142" rx="2" fill="#E95750" />
            <text x="134" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="800" letterSpacing="0.5" fontFamily="Inter, sans-serif">
              ƯU ĐÃI
            </text>
            <text x="134" y="57" textAnchor="middle" fill="#FDE047" fontSize="24.5" fontWeight="900" letterSpacing="0.5" fontFamily="Inter, sans-serif">
              NGON
            </text>
            {/* Stylized yellow ribbon bow */}
            <g transform="translate(134, 71)">
              <path d="M-2 -1 C-13 -9 -22 -7 -21 1 C-20 7 -11 7 -2 2 Z" fill="#FACC15" />
              <path d="M2 -1 C13 -9 22 -7 21 1 C20 7 11 7 2 2 Z" fill="#FACC15" />
              <path d="M-4 2 L-13 13 L-7 13 L-2 4 Z" fill="#EAB308" />
              <path d="M4 2 L13 13 L7 13 L2 4 Z" fill="#EAB308" />
              <ellipse cx="0" cy="0.5" rx="4.5" ry="3.8" fill="#FEF08A" />
            </g>
            {/* Large white price/content area */}
            <rect x="83" y="83" width="102" height="65" fill="#FFFFFF" />
          </g>
        </svg>
      );

    case 'sticker':
      return (
        <svg viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
          {/* Background vertical A4 sheet */}
          <rect x="94" y="12" width="96" height="144" fill="#FFFFFF" stroke="#262626" strokeWidth="1.4" />

          {/* Foreground 10-sided decagon double-bordered sticker */}
          <g transform="translate(82, 92)">
            {/* Outer decagon */}
            <polygon
              points="0,-60 35.3,-48.5 57.1,-18.5 57.1,18.5 35.3,48.5 0,60 -35.3,48.5 -57.1,18.5 -57.1,-18.5 -35.3,-48.5"
              fill="#FFFFFF"
              stroke="#111827"
              strokeWidth="1.6"
            />
            {/* Inner thick decagon border */}
            <polygon
              points="0,-54.5 32,-44.1 51.8,-16.8 51.8,16.8 32,44.1 0,54.5 -32,44.1 -51.8,16.8 -51.8,-16.8 -32,-44.1"
              fill="#FFFFFF"
              stroke="#111827"
              strokeWidth="2.8"
            />
            {/* Top circular badge emblem */}
            <circle cx="0" cy="-54.5" r="7.2" fill="#111827" />
            <circle cx="0" cy="-54.5" r="5.5" fill="#FFFFFF" />
            <circle cx="0" cy="-54.5" r="4.2" fill="#111827" />
            <path d="M0 -57.5 L1.1 -55.3 L3.4 -55 L1.7 -53.4 L2.1 -51.1 L0 -52.2 L-2.1 -51.1 L-1.7 -53.4 L-3.4 -55 L-1.1 -55.3 Z" fill="#FFFFFF" />

            {/* Bottom two mini brand pill indicators */}
            <g transform="translate(0, 31)">
              <rect x="-36" y="-5.5" width="33" height="9" rx="4.5" fill="#111827" />
              <circle cx="-30.5" cy="-1" r="2.2" fill="#FFFFFF" />
              <rect x="-26.5" y="-2.2" width="19.5" height="2.4" rx="1.2" fill="#E5E7EB" />

              <rect x="2" y="-5.5" width="34" height="9" rx="4.5" fill="#FFFFFF" stroke="#111827" strokeWidth="1.2" />
              <circle cx="7.5" cy="-1" r="2.1" fill="#111827" />
              <rect x="11.5" y="-2.2" width="20.5" height="2.4" rx="1.2" fill="#111827" />
            </g>
          </g>
        </svg>
      );

    case 'ho-tro':
      return (
        <svg viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
          {/* Tilted white sheet at top */}
          <g transform="rotate(10 120 55)">
            <rect x="86" y="12" width="76" height="94" fill="#FFFFFF" stroke="#334155" strokeWidth="1.3" />
          </g>

          {/* Left dark tilted notepad/tablet */}
          <g transform="rotate(-17 58 108)">
            <rect x="34" y="64" width="52" height="86" rx="5" fill="#334155" />
            <rect x="39" y="72" width="42" height="68" rx="2" fill="#F8FAFC" />
            <rect x="44" y="80" width="24" height="4" rx="2" fill="#CBD5E1" />
            <rect x="44" y="89" width="31" height="3.5" rx="1.75" fill="#CBD5E1" />
            <rect x="44" y="97" width="27" height="3.5" rx="1.75" fill="#CBD5E1" />
            <rect x="44" y="105" width="32" height="3.5" rx="1.75" fill="#CBD5E1" />
          </g>

          {/* Right tilted mini calculator */}
          <g transform="rotate(15 162 112)">
            <rect x="136" y="76" width="50" height="72" rx="5" fill="#334155" />
            <rect x="142" y="83" width="38" height="14" rx="2" fill="#E2E8F0" />
            {/* Calculator buttons */}
            <rect x="142" y="103" width="9" height="8" rx="1.5" fill="#F8FAFC" />
            <rect x="154" y="103" width="9" height="8" rx="1.5" fill="#F8FAFC" />
            <rect x="166" y="103" width="14" height="8" rx="1.5" fill="#F59E0B" />

            <rect x="142" y="115" width="9" height="8" rx="1.5" fill="#F8FAFC" />
            <rect x="154" y="115" width="9" height="8" rx="1.5" fill="#F8FAFC" />
            <rect x="166" y="115" width="14" height="8" rx="1.5" fill="#F59E0B" />

            <rect x="142" y="127" width="9" height="8" rx="1.5" fill="#F8FAFC" />
            <rect x="154" y="127" width="9" height="8" rx="1.5" fill="#F8FAFC" />
            <rect x="166" y="127" width="14" height="8" rx="1.5" fill="#F59E0B" />
          </g>

          {/* Center golden-framed document clipboard */}
          <rect x="57" y="34" width="102" height="122" rx="2.5" fill="#E7B943" stroke="#D19F28" strokeWidth="1.5" />
          <rect x="65" y="42" width="86" height="106" fill="#FFFFFF" />
          {/* Document lines */}
          <rect x="75" y="57" width="58" height="5" rx="2.5" fill="#E2E8F0" />
          <rect x="75" y="70" width="66" height="4.5" rx="2.25" fill="#E2E8F0" />
          <rect x="75" y="83" width="66" height="4.5" rx="2.25" fill="#E2E8F0" />
          <rect x="75" y="96" width="66" height="4.5" rx="2.25" fill="#E2E8F0" />
          <rect x="75" y="109" width="66" height="4.5" rx="2.25" fill="#E2E8F0" />
          <rect x="75" y="122" width="44" height="4.5" rx="2.25" fill="#E2E8F0" />

          {/* Diagonal sleek pen across document */}
          <g transform="translate(132, 92) rotate(42)">
            {/* Shadow */}
            <rect x="-2" y="-44" width="6.5" height="92" rx="3" fill="#0F172A" opacity="0.14" transform="translate(3, 3)" />
            {/* Barrel upper dark */}
            <rect x="-3.5" y="-52" width="7" height="42" rx="2.5" fill="#1E293B" />
            {/* Metallic clip */}
            <rect x="2.2" y="-44" width="2.2" height="22" rx="1" fill="#94A3B8" />
            {/* Middle gold ring */}
            <rect x="-3.8" y="-11" width="7.6" height="4" fill="#F59E0B" />
            {/* Barrel lower silver */}
            <rect x="-3.2" y="-7" width="6.4" height="36" fill="#CBD5E1" />
            {/* Conical tip */}
            <polygon points="-3.2,29 3.2,29 0,42" fill="#475569" />
            <polygon points="-1.1,37 1.1,37 0,42" fill="#0F172A" />
          </g>
        </svg>
      );

    case 'trang-tri':
      return (
        <svg viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
          {/* Right overlapping blue-bordered frame */}
          <rect x="86" y="16" width="90" height="140" fill="#FFFFFF" stroke="#4D8FCC" strokeWidth="2.2" />

          {/* Left front blue-bordered frame */}
          <rect x="30" y="34" width="78" height="122" fill="#FFFFFF" stroke="#4D8FCC" strokeWidth="2.2" />

          {/* Red Rose inside left frame */}
          <g transform="translate(69, 98)">
            {/* Stem */}
            <path d="M0 -8 C-2 8 2 24 -4 45" stroke="#2F7D32" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            {/* Leaves */}
            <path d="M-1 14 C-13 10 -20 14 -21 20 C-14 23 -6 21 -1 16 Z" fill="#439A46" />
            <path d="M-1 15 L-17 18" stroke="#256628" strokeWidth="1" />
            <path d="M1 8 C12 2 19 4 20 10 C14 14 7 13 1 10 Z" fill="#2F7D32" />
            <path d="M1 9 L16 8" stroke="#1E4D20" strokeWidth="1" />
            <path d="M-2 27 C-12 24 -17 28 -17 33 C-11 35 -5 33 -2 29 Z" fill="#4CAF50" />
            {/* Calyx */}
            <path d="M-6 -8 L0 -3 L6 -8 L2 -11 L-2 -11 Z" fill="#2F7D32" />
            {/* Rose petals (rich layered crimson garden rose) */}
            <circle cx="0" cy="-22" r="15.5" fill="#991B1B" />
            <ellipse cx="-7" cy="-20" rx="9" ry="11" transform="rotate(-18 -7 -20)" fill="#B91C1C" />
            <ellipse cx="7" cy="-20" rx="9" ry="11" transform="rotate(18 7 -20)" fill="#B91C1C" />
            <ellipse cx="0" cy="-27" rx="11" ry="8.5" fill="#DC2626" />
            <path d="M-12 -21 C-13 -32 -2 -36 7 -32 C14 -28 14 -14 5 -11 C-4 -8 -11 -13 -12 -21 Z" fill="#DC2626" />
            <path d="M-8 -23 C-9 -31 2 -34 7 -28 C11 -23 8 -14 0 -14 C-7 -14 -8 -19 -8 -23 Z" fill="#EF4444" />
            <path d="M-4 -24 C-3 -29 4 -29 5 -24 C6 -20 1 -18 -2 -20 C-5 -21 -4 -24 -4 -24 Z" fill="#991B1B" />
            <path d="M-10 -16 C-4 -11 6 -11 11 -17" stroke="#7F1D1D" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
          </g>

          {/* Monarch Butterfly perched across right frame */}
          <g transform="translate(154, 62) rotate(-14)">
            {/* Antennae */}
            <path d="M-14 -12 C-24 -24 -30 -25 -34 -21" stroke="#1E293B" strokeWidth="1.3" strokeLinecap="round" fill="none" />
            <path d="M-10 -14 C-16 -28 -21 -32 -26 -30" stroke="#1E293B" strokeWidth="1.3" strokeLinecap="round" fill="none" />
            {/* Rear Wing */}
            <path
              d="M-6 2 C8 8 28 24 22 42 C16 54 -6 52 -16 38 C-23 28 -18 10 -6 2 Z"
              fill="#EA580C"
              stroke="#111827"
              strokeWidth="4.2"
            />
            {/* Fore Wing */}
            <path
              d="M-8 -4 C-2 -34 22 -52 38 -42 C48 -35 44 -8 28 8 C15 20 -2 12 -8 -4 Z"
              fill="#F97316"
              stroke="#111827"
              strokeWidth="4.6"
            />
            {/* Wing Veins */}
            <path d="M-5 -3 L32 -32 M-4 0 L36 -16 M-4 2 L27 2 M-6 6 L16 32 M-9 10 L2 42" stroke="#111827" strokeWidth="2.1" strokeLinecap="round" />
            {/* Inner wing glow */}
            <path d="M3 -10 C12 -24 24 -32 32 -29 C35 -23 28 -10 18 -3 Z" fill="#FB923C" opacity="0.7" />
            {/* White border dots */}
            <circle cx="38" cy="-36" r="1.8" fill="#FFFFFF" />
            <circle cx="41" cy="-27" r="1.6" fill="#FFFFFF" />
            <circle cx="40" cy="-18" r="1.6" fill="#FFFFFF" />
            <circle cx="36" cy="-9" r="1.5" fill="#FFFFFF" />
            <circle cx="20" cy="36" r="1.6" fill="#FFFFFF" />
            <circle cx="12" cy="43" r="1.5" fill="#FFFFFF" />
            <circle cx="3" cy="46" r="1.5" fill="#FFFFFF" />
            {/* Butterfly body */}
            <ellipse cx="-12" cy="6" rx="4.2" ry="18" transform="rotate(24 -12 6)" fill="#111827" />
            <circle cx="-18" cy="-10" r="3.8" fill="#111827" />
          </g>
        </svg>
      );

    case 'van-hanh':
      return (
        <svg viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
          {/* Back flap of folder */}
          <path
            d="M46 56 C46 51.5 49.5 48 54 48 H88 C92 48 95 50 97.5 53.5 L103 61 H166 C170.5 61 174 64.5 174 69 V146 C174 150.5 170.5 154 166 154 H54 C49.5 154 46 150.5 46 146 V56 Z"
            fill="#4B4B4B"
          />
          {/* White document sticking out */}
          <rect x="93" y="20" width="66" height="82" rx="2" fill="#F3F4F6" stroke="#E5E7EB" strokeWidth="1" />
          <rect x="101" y="29" width="46" height="4.5" rx="2" fill="#CBD5E1" />
          <rect x="101" y="38" width="50" height="3.8" rx="1.9" fill="#D1D5DB" />
          <rect x="101" y="46" width="50" height="3.8" rx="1.9" fill="#D1D5DB" />
          <rect x="101" y="54" width="38" height="3.8" rx="1.9" fill="#D1D5DB" />
          {/* Burgundy accent box on lower right of document */}
          <rect x="139" y="61" width="16" height="17" rx="1.5" fill="#9E2650" />

          {/* Front dark gray folder cover */}
          <path
            d="M46 66 C46 61.5 49.5 58 54 58 H88 C92 58 95 60 97.5 63.5 L103 71 H166 C170.5 71 174 74.5 174 79 V147 C174 151.5 170.5 155 166 155 H54 C49.5 155 46 151.5 46 147 V66 Z"
            fill="#606060"
          />
          {/* Subtle top highlight on front folder */}
          <path d="M54 61 H87 C90.2 61 92.8 62.6 95 65.5 L100.5 73 H166" stroke="#757575" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'hinh-anh':
      return (
        <svg viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
          {/* Tall side-by-side Refrigerator (center-back) */}
          <g>
            <rect x="64" y="10" width="76" height="145" rx="3" fill="#B5BDC4" stroke="#8C96A0" strokeWidth="1.2" />
            {/* Vertical center door split */}
            <line x1="99" y1="10" x2="99" y2="155" stroke="#7E8892" strokeWidth="1.4" />
            {/* Water & ice dispenser on left door */}
            <rect x="71" y="45" width="19" height="34" rx="2.5" fill="#475569" />
            <rect x="74" y="49" width="13" height="6" rx="1" fill="#94A3B8" />
            <rect x="75" y="59" width="11" height="16" rx="1.5" fill="#1E293B" />
            {/* Recessed vertical handles */}
            <rect x="94.5" y="44" width="2.2" height="36" rx="1" fill="#64748B" />
            <rect x="101.5" y="44" width="2.2" height="36" rx="1" fill="#64748B" />
          </g>

          {/* Split Air Conditioner unit (right middle-upper) */}
          <g>
            <rect x="142" y="48" width="58" height="24" rx="3" fill="#D5DCE2" stroke="#94A3B8" strokeWidth="1.1" />
            <line x1="142" y1="63" x2="200" y2="63" stroke="#94A3B8" strokeWidth="1" />
            <rect x="148" y="66" width="46" height="3" rx="1.5" fill="#64748B" />
            <rect x="184" y="53" width="10" height="3" rx="1.5" fill="#64748B" />
          </g>

          {/* Front-load Washing Machine (front-right) */}
          <g>
            <rect x="139" y="77" width="56" height="78" rx="3" fill="#B9C1C8" stroke="#7E8892" strokeWidth="1.2" />
            {/* Control panel */}
            <line x1="139" y1="92" x2="195" y2="92" stroke="#7E8892" strokeWidth="1.1" />
            <rect x="144" y="81.5" width="16" height="7" rx="1.2" fill="#DCE2E8" stroke="#8C96A0" strokeWidth="0.9" />
            <circle cx="167" cy="85" r="4.2" fill="#475569" />
            <circle cx="167" cy="85" r="2.2" fill="#E2E8F0" />
            <rect x="176" y="82.5" width="14" height="5" rx="1" fill="#334155" />
            {/* Circular front drum door */}
            <circle cx="167" cy="121" r="20.5" fill="#475569" stroke="#CBD5E1" strokeWidth="2.5" />
            <circle cx="167" cy="121" r="14.5" fill="#94A3B8" />
            <path d="M156 116 C160 110 172 110 177 117" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          </g>

          {/* Smart TV on stand (front-left) */}
          <g>
            <rect x="24" y="96" width="84" height="51" rx="2.5" fill="#475569" stroke="#1E293B" strokeWidth="2.2" />
            <rect x="28" y="100" width="76" height="43" fill="#64748B" />
            {/* Subtle glossy diagonal screen reflection */}
            <polygon points="28,100 66,100 44,143 28,143" fill="#94A3B8" opacity="0.28" />
            {/* Stand */}
            <rect x="61" y="147" width="10" height="6" fill="#334155" />
            <rect x="47" y="152" width="38" height="3.2" rx="1.5" fill="#1E293B" />
          </g>
        </svg>
      );

    case 'hop-thu-tnb':
      return (
        <svg viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
          {/* Paper airplane flying top-left */}
          <g transform="translate(54, 18) rotate(-12)">
            <polygon points="0,13 38,0 19,23" fill="#CBD5E1" />
            <polygon points="38,0 12,16 19,23" fill="#94A3B8" />
            <polygon points="12,16 16,25 19,23" fill="#64748B" />
          </g>

          {/* Smartphone body */}
          <rect x="74" y="16" width="76" height="140" rx="13" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.2" />
          {/* Top speaker notch */}
          <rect x="101" y="24" width="22" height="3.2" rx="1.6" fill="#1E293B" />
          {/* Bottom home indicator */}
          <rect x="98" y="147" width="28" height="2.6" rx="1.3" fill="#CBD5E1" />

          {/* Open envelope inside screen */}
          <g transform="translate(86, 68)">
            {/* Back envelope flap */}
            <polygon points="2,34 26,15 50,34" fill="#D98B24" />
            {/* White letter sheet sliding out */}
            <rect x="9" y="12" width="34" height="36" rx="2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="14" y="19" width="22" height="3" rx="1.5" fill="#93C5FD" />
            <rect x="14" y="25" width="24" height="2.6" rx="1.3" fill="#CBD5E1" />
            <rect x="14" y="31" width="18" height="2.6" rx="1.3" fill="#CBD5E1" />
            {/* Front golden-amber envelope body */}
            <path d="M2 34 H50 V66 C50 68.5 48 70.5 45.5 70.5 H6.5 C4 70.5 2 68.5 2 66 V34 Z" fill="#F4B248" />
            {/* Diagonal envelope fold lines */}
            <polygon points="2,34 26,53 50,34" fill="#E39A2B" opacity="0.45" />
            <path d="M2 34 L26 53 L50 34" stroke="#D98B24" strokeWidth="1.5" fill="none" />
            <path d="M2 69 L20 51 M50 69 L32 51" stroke="#D98B24" strokeWidth="1.3" opacity="0.65" />
          </g>

          {/* Red Notification Badge "1" */}
          <g transform="translate(133, 66)">
            <circle cx="0" cy="0" r="14.5" fill="#E05A50" />
            <text x="0" y="5.5" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="Inter, sans-serif">
              1
            </text>
          </g>
        </svg>
      );

    case 'trien-khai':
      return (
        <svg viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
          {/* Golden-orange shopping bag (left) */}
          <g>
            {/* Back handle */}
            <path d="M77 44 C77 23 103 23 103 44" stroke="#E5B67E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            {/* Bag side gusset */}
            <polygon points="116,44 134,47 137,154 116,154" fill="#D9821E" />
            {/* Bag front face */}
            <polygon points="44,44 116,44 120,154 36,154" fill="#F29E33" />
            {/* Front handle */}
            <path d="M64 49 C64 25 94 25 94 49" stroke="#F6C891" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Handle eyelets */}
            <circle cx="64" cy="51" r="2.2" fill="#B45309" />
            <circle cx="94" cy="51" r="2.2" fill="#B45309" />

            {/* Dangling tilted black "-50%" tag */}
            <g transform="translate(88, 92) rotate(17)">
              {/* String */}
              <path d="M-2 -34 L0 -12" stroke="#1E293B" strokeWidth="1.5" />
              {/* Tag body */}
              <polygon points="-13,-14 0,-26 13,-14 13,28 -13,28" fill="#1E293B" />
              <circle cx="0" cy="-16" r="2.4" fill="#F29E33" />
              {/* Vertical "-50%" text */}
              <text
                x="0"
                y="9"
                textAnchor="middle"
                fill="#FBBF24"
                fontSize="13.5"
                fontWeight="900"
                fontFamily="Inter, sans-serif"
                transform="rotate(-90 0 9)"
              >
                -50%
              </text>
            </g>
          </g>

          {/* Royal blue gift box with silver/white satin ribbon & bow (front-right) */}
          <g transform="translate(106, 62)">
            {/* Box base */}
            <rect x="8" y="34" width="72" height="58" rx="1.5" fill="#233787" />
            {/* Shadow under lid */}
            <rect x="8" y="34" width="72" height="6" fill="#182765" />
            {/* Box lid */}
            <rect x="4" y="19" width="80" height="17" rx="1.5" fill="#2E449E" />
            {/* Vertical silver ribbon */}
            <rect x="37.5" y="19" width="13" height="73" fill="#D1D5DB" />
            <rect x="41" y="19" width="6" height="73" fill="#F3F4F6" />

            {/* Satin Ribbon Bow on top */}
            <g transform="translate(44, 19)">
              {/* Left upper loop */}
              <path d="M-2 0 C-14 -20 -32 -16 -27 -4 C-23 5 -10 3 -2 0 Z" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.2" />
              <path d="M-5 -2 C-15 -14 -24 -10 -20 -4" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              {/* Right upper loop */}
              <path d="M2 0 C14 -20 32 -16 27 -4 C23 5 10 3 2 0 Z" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.2" />
              <path d="M5 -2 C15 -14 24 -10 20 -4" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              {/* Ribbon tails */}
              <path d="M-4 1 L-20 15 L-13 15 L-1 4 Z" fill="#D1D5DB" />
              <path d="M4 1 L20 15 L13 15 L1 4 Z" fill="#D1D5DB" />
              {/* Center knot */}
              <ellipse cx="0" cy="-1" rx="6.5" ry="5.5" fill="#F3F4F6" stroke="#9CA3AF" strokeWidth="1.1" />
            </g>
          </g>
        </svg>
      );
  }
};
