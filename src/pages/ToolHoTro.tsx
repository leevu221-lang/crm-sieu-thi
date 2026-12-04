import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wrench, Printer, Trash2, Info, Archive, ShieldAlert, FilePlus, X,
  ChevronDown, CheckCircle2, Save, Loader2, Calendar, ArrowUpDown, 
  SortAsc, SortDesc, PieChart, Users, UploadCloud, Settings, 
  ChevronRight, LayoutGrid, FileText, Tag, Scan, MapPin, ClipboardList,
  RefreshCw, AlertCircle, Banknote, RotateCcw,
  ShoppingCart, Plus, ShoppingBag, Minus, Search, ExternalLink, FileSpreadsheet,
  QrCode, Camera, History, Undo2, Clock, Zap, ZapOff, Sparkles, Layers,
  BarChart3, Store, Mail, Eye, Check, ZoomIn, ZoomOut
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import * as XLSX from 'xlsx';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import StickerPrintModal, { Sticker, DcnbCard } from '../components/StickerPrintModal';
import PrintLayoutModal from '../components/PrintLayoutModal';
import PhanCaTable from '../components/PhanCaTable';
import PhanCaTuanTable from '../components/PhanCaTuanTable';
import BienBanTinhTrangHangHoa from '../components/BienBanTinhTrangHangHoa';
import BaoGiaCongTyModal from '../components/BaoGiaCongTyModal';
import StickerTemplateTab from '../components/StickerTemplateTab';
import LaptopStickerTab from '../components/LaptopStickerTab';
import BestSellerStickerTab from '../components/BestSellerStickerTab';
import StickerDesignStudio from '../components/StickerStudio/StickerDesignStudio';
import InventoryManagement from '../components/InventoryManagement';
import { RoadshowManagement } from '../components/RoadshowManagement';
import BbkqTab from '../components/BbkqTab';
import GvgsEfficiencyReportTable from './RTST/components/GvgsEfficiencyReportTable';

import { STORAGE_KEYS } from './RTST/types';
import { normalizeStoreId, isValidStoreName } from './RTST/utils';
import { useStore } from '../contexts/StoreContext';
import type { AddressFlyerData } from '../utils/addressFlyerUtil';
import {
  DEFAULT_ADDRESS_DATA,
  ADDRESS_CATEGORY_OPTIONS,
  resolveAddressFlyerFooterTitle,
  normalizeAddressFlyerData,
  extractProvinceOrLocation,
  getDefaultAddressData
} from '../utils/addressFlyerUtil';
export type { AddressFlyerData };
export {
  DEFAULT_ADDRESS_DATA,
  ADDRESS_CATEGORY_OPTIONS,
  resolveAddressFlyerFooterTitle,
  normalizeAddressFlyerData,
  extractProvinceOrLocation,
  getDefaultAddressData
};

export interface PhieuBHData {
  tenSieuThi: string;
  sanPhamBh: string;
  remoteBh: string;
  giaoTruocNgay: string;
  giaoTruocText: string;
  hoTroMuaHang: string;
  row2Line1: string;
  row2Line2: string;
  row2Line3: string;
  row2Line4: string;
  row2Line5: string;
  row4Text: string;
  row5Text: string;
  row6Line1: string;
  row7Text: string;
}

export const DEFAULT_PHIEU_BH: PhieuBHData = {
  tenSieuThi: "",
  sanPhamBh: "",
  remoteBh: "",
  giaoTruocNgay: "",
  giaoTruocText: "",
  hoTroMuaHang: "",
  row2Line1: "- Trong 30 ngày đầu hư gì đổi nấy cùng model, cùng kiểu dáng, màu sắc (HÃNG SẼ THẨM ĐỊNH VÀ ĐỔI MỚI SAU KHI CÓ BIÊN BẢN XÁC NHẬN LỖI)",
  row2Line2: "- Qua 30 ngày nếu lỗi bảo hành theo chính sách hãng hoặc đổi mới chịu phí",
  row2Line3: "- sản phẩm : Không lỗi hoặc có Lỗi nếu đổi sang mẫu khác:",
  row2Line4: "+ THÁNG ĐẦU: TRỪ 20% .",
  row2Line5: "+ MỖI THÁNG TIẾP THEO THÊM 10%",
  row4Text: "Chưa bao gồm phí vật tư phát sinh (nếu có)",
  row5Text: "Đã tư vấn đúng model, nhu cầu KH, đầy đủ tính năng sản phẩm, thiết kế, khuyến mãi",
  row6Line1: "- Tổng đài bảo hành: 1900.23.24.65",
  row7Text: ""
};

export function renderLineWithBold(text: string) {
  if (!text) return "";
  const regex = /(\(HÃNG SẼ THẨM ĐỊNH VÀ ĐỔI MỚI SAU KHI CÓ BIÊN BẢN XÁC NHẬN LỖI\)|Không lỗi|Lỗi|TRỪ \d+%|THÊM \d+%|1900\.23\.24\.65|Tổng đài bảo hành: 1900\.23\.24\.65)/g;
  const parts = text.split(regex);
  return parts.map((part, index) => {
    const isBold = regex.test(part);
    return isBold ? <strong key={index} className="font-extrabold">{part}</strong> : <span key={index}>{part}</span>;
  });
}

export function AddressFlyerPreview({
  item,
  variant = 'preview',
  storeName,
}: {
  item: AddressFlyerData;
  variant?: 'preview' | 'print';
  storeName?: string;
}) {
  const isPrint = variant === 'print';
  const effectiveStore = (item.storeName || storeName || '').trim();
  const rawHeader = (item.headerTitle || effectiveStore || 'ĐIỆN MÁY XANH').trim();
  const dmxPrefixMatch = rawHeader.match(/^(ĐIỆN\s+MÁY\s+XANH)\s+(.+)$/i);

  const rawEventDesc = (item.eventDescription || "tham gia sự kiện KHAI TRƯƠNG SIÊU GIẢM GIÁ ĐẾN").trim();
  const isDefaultEventDesc = rawEventDesc.toUpperCase() === "THAM GIA SỰ KIỆN KHAI TRƯƠNG SIÊU GIẢM GIÁ ĐẾN";

  const footerDisplayTitle = useMemo(() => {
    return resolveAddressFlyerFooterTitle(item.headerTitle, item.footerTitle, effectiveStore);
  }, [item.footerTitle, item.headerTitle, effectiveStore]);

  const headerFontSize = isPrint
    ? (rawHeader.length > 28 ? '16.5px' : '19.5px')
    : (rawHeader.length > 28 ? '13.5px' : '16px');

  const footerFontSize = isPrint
    ? (footerDisplayTitle.length > 32 ? '9.2px' : '10.4px')
    : (footerDisplayTitle.length > 32 ? '7.8px' : '8.8px');

  return (
    <div
      className="bg-white flex flex-col justify-between box-border select-none overflow-hidden"
      style={{
        width: isPrint ? '66mm' : '236px',
        height: isPrint ? '142mm' : '334px',
        padding: isPrint ? '10px 9px' : '7px 8px',
        border: '1.5px solid #000000',
        borderRadius: '3px',
        backgroundColor: '#ffffff',
        color: '#000000',
        fontFamily: "'Inter', 'UTM Avo', Arial, sans-serif",
        boxShadow: 'none',
      }}
    >
      {/* 1 & 2. Tên siêu thị & Địa chỉ / Ghi chú */}
      <div className="text-center shrink-0">
        <div
          style={{
            fontWeight: 900,
            fontSize: headerFontSize,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
            color: '#000000',
          }}
        >
          {dmxPrefixMatch ? (
            <>
              <div>{dmxPrefixMatch[1].toUpperCase()}</div>
              <div>{dmxPrefixMatch[2].toUpperCase()}</div>
            </>
          ) : (
            rawHeader
          )}
        </div>
        <div
          style={{
            fontWeight: 600,
            fontSize: isPrint ? '10px' : '8.4px',
            lineHeight: 1.18,
            marginTop: isPrint ? '3px' : '2px',
            color: '#000000',
          }}
        >
          {item.headerSubtitle || "(Ngã tư đèn xanh đèn đỏ đường Nguyễn Tất Thành)"}
        </div>
      </div>

      {/* Đường phân cách */}
      <div
        className="w-full shrink-0"
        style={{
          height: '1px',
          backgroundColor: '#000000',
          margin: isPrint ? '4px 0' : '2.5px 0',
        }}
      />

      {/* 3 & 4. Tiêu đề thư mời & Đối tượng khách mời */}
      <div className="text-center shrink-0">
        <div
          style={{
            fontWeight: 900,
            fontSize: isPrint ? '15.5px' : '13px',
            lineHeight: 1.12,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
            color: '#000000',
          }}
        >
          {item.invitationTitle || "THƯ MỜI, THỨ 7 TUẦN NÀY"}
        </div>
        <div
          style={{
            fontWeight: 700,
            fontSize: isPrint ? '11px' : '9.4px',
            lineHeight: 1.18,
            marginTop: isPrint ? '3px' : '1.5px',
            color: '#000000',
          }}
        >
          {item.invitationTarget || "Kính mời: Quý Khách Hàng thân yêu"}
        </div>
      </div>

      {/* 5. Thời gian & địa điểm sự kiện (Thanh nền đen chữ trắng) */}
      <div className="w-full flex justify-center shrink-0">
        <div
          style={{
            backgroundColor: '#000000',
            color: '#ffffff',
            borderRadius: '4px',
            padding: isPrint ? '4px 8px' : '2.5px 6px',
            width: '98%',
            textAlign: 'center',
            fontWeight: 800,
            fontSize: isPrint ? '11px' : '9.3px',
            lineHeight: 1.15,
            letterSpacing: '-0.01em',
            textTransform: 'uppercase',
          }}
        >
          {item.eventTimeLocation || (effectiveStore ? `Ngày 28/03 đến ${effectiveStore}` : "Ngày 28/03 đến ĐIỆN MÁY XANH")}
        </div>
      </div>

      {/* 6. Nội dung sự kiện */}
      <div
        className="text-center shrink-0"
        style={{
          fontWeight: 900,
          fontSize: isPrint ? '13px' : '10.8px',
          lineHeight: 1.15,
          letterSpacing: '-0.01em',
          textTransform: 'uppercase',
          color: '#000000',
        }}
      >
        {isDefaultEventDesc ? (
          <>
            <div>THAM GIA SỰ KIỆN KHAI</div>
            <div>TRƯƠNG SIÊU GIẢM GIÁ ĐẾN</div>
          </>
        ) : (
          rawEventDesc
        )}
      </div>

      {/* 7. Mức giảm giá nổi bật + tia nhấn đen */}
      <div className="flex items-center justify-center shrink-0" style={{ gap: isPrint ? '6px' : '4px' }}>
        <svg
          width={isPrint ? '18' : '14'}
          height={isPrint ? '42' : '32'}
          viewBox="0 0 14 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          <line x1="12" y1="7" x2="3" y2="2.5" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="11" y1="16" x2="1.5" y2="16" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="25" x2="3" y2="29.5" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <div
          style={{
            fontWeight: 900,
            fontSize: isPrint ? '58px' : '45px',
            lineHeight: 0.9,
            letterSpacing: '-0.03em',
            color: '#000000',
            textAlign: 'center',
          }}
        >
          {item.discountPercentage || "50%"}
        </div>
        <svg
          width={isPrint ? '18' : '14'}
          height={isPrint ? '42' : '32'}
          viewBox="0 0 14 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          <line x1="2" y1="7" x2="11" y2="2.5" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="3" y1="16" x2="12.5" y2="16" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="2" y1="25" x2="11" y2="29.5" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>

      {/* 8. Thời gian áp dụng (Thanh nền đen chữ trắng) */}
      <div className="w-full flex justify-center shrink-0">
        <div
          style={{
            backgroundColor: '#000000',
            color: '#ffffff',
            borderRadius: '4px',
            padding: isPrint ? '4px 10px' : '2.5px 10px',
            minWidth: '86%',
            textAlign: 'center',
            fontWeight: 800,
            fontSize: isPrint ? '11.2px' : '9.4px',
            lineHeight: 1.15,
            letterSpacing: '0.01em',
            textTransform: 'uppercase',
          }}
        >
          {item.duration || "1 NGÀY DUY NHẤT 28/03"}
        </div>
      </div>

      {/* 9. Danh mục sản phẩm */}
      <div
        className="text-center shrink-0"
        style={{
          fontWeight: 800,
          fontSize: isPrint ? '9.6px' : '8px',
          lineHeight: 1.28,
          letterSpacing: '-0.01em',
          textTransform: 'uppercase',
          color: '#000000',
        }}
      >
        {item.categoriesLine1 && <div>{item.categoriesLine1}</div>}
        {item.categoriesLine2 && <div>{item.categoriesLine2}</div>}
        {item.categoriesLine3 && <div>{item.categoriesLine3}</div>}
      </div>

      {/* 10. Thông tin cuối tờ rơi (Khung viền đen bo góc) */}
      <div
        className="w-full text-center shrink-0 box-border"
        style={{
          border: '1.5px solid #000000',
          borderRadius: '5px',
          padding: isPrint ? '5px 4px' : '3px 4px',
          backgroundColor: '#ffffff',
          color: '#000000',
        }}
      >
        <div
          style={{
            fontWeight: 900,
            fontSize: footerFontSize,
            lineHeight: 1.18,
            letterSpacing: '-0.01em',
            textTransform: 'uppercase',
            color: '#000000',
          }}
        >
          {footerDisplayTitle}
        </div>
        <div
          style={{
            fontWeight: 700,
            fontSize: isPrint ? '8.8px' : '7.4px',
            lineHeight: 1.22,
            marginTop: '1px',
            textTransform: 'uppercase',
            color: '#000000',
          }}
        >
          {item.footerLine1 || "CAM KẾT GIÁ RẺ - HÀNG CHÍNH HÃNG"}
        </div>
        <div
          style={{
            fontWeight: 700,
            fontSize: isPrint ? '8.8px' : '7.4px',
            lineHeight: 1.22,
            textTransform: 'uppercase',
            color: '#000000',
          }}
        >
          {item.footerLine2 || "GIAO HÀNG NHANH - HỖ TRỢ TẬN NHÀ"}
        </div>
      </div>
    </div>
  );
}

export function PhieuBHPreview({ item, layout }: { item: PhieuBHData; layout?: string }) {
  const isRightLayout = layout === 'right';
  const width = isRightLayout ? '98mm' : '105mm';
  const height = isRightLayout ? '132mm' : '148.5mm';
  return (
    <div className="bg-white flex flex-col p-2 box-border text-black select-none border border-slate-300 shadow-sm" style={{ width, height, fontFamily: 'Arial, sans-serif' }}>
      <style>{`
        .phieu-bh-preview-table td {
          white-space: normal !important;
          word-break: break-word !important;
        }
      `}</style>
      <table className="phieu-bh-preview-table animate-[fadeIn_0.2s_ease-out]" style={{ width: '100%', height: '100%', borderCollapse: 'collapse', border: '1.5px solid black', tableLayout: 'fixed', whiteSpace: 'normal', wordBreak: 'break-word' }}>
        <tbody>
          <tr style={{ borderBottom: '1px solid black' }}>
            <td style={{ width: '10%', borderRight: '1px solid black', background: 'black', color: 'white', fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px' }}>1</td>
            <td style={{ padding: '4px 6px', fontSize: '15px', lineHeight: '1.25', verticalAlign: 'middle', whiteSpace: 'normal', wordBreak: 'break-word' }}>
              <div>
                Tên siêu thị:
                <span style={{ fontWeight: 'bold', margin: '0 4px', borderBottom: '1px dotted black', paddingBottom: '2px', display: 'inline-block', minWidth: '120px', textAlign: 'center' }}>
                  {item.tenSieuThi || "                    "}
                </span>
              </div>
              <div style={{ marginTop: '1px' }}>
                Sản phẩm bảo hành:
                <span style={{ fontWeight: 'bold', margin: '0 4px', borderBottom: '1px dotted black', paddingBottom: '2px', display: 'inline-block', minWidth: '40px', textAlign: 'center' }}>
                  {item.sanPhamBh || "     "}
                </span>
                tháng/năm
              </div>
              <div style={{ marginTop: '1px', paddingLeft: '12px' }}>
                BH Phụ kiện (nếu có):
                <span style={{ fontWeight: 'bold', margin: '0 4px', borderBottom: '1px dotted black', paddingBottom: '2px', display: 'inline-block', minWidth: '30px', textAlign: 'center' }}>
                  {item.remoteBh || "    "}
                </span>
                tháng
              </div>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid black' }}>
            <td style={{ borderRight: '1px solid black', fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px' }}>2</td>
            <td style={{ padding: '4px 6px', fontSize: '13px', lineHeight: '1.25', verticalAlign: 'middle', whiteSpace: 'normal', wordBreak: 'break-word' }}>
              <div style={{ marginBottom: '1px' }}>{renderLineWithBold(item.row2Line1)}</div>
              <div style={{ marginBottom: '1px' }}>{renderLineWithBold(item.row2Line2)}</div>
              <div style={{ marginBottom: '1px' }}>{renderLineWithBold(item.row2Line3)}</div>
              <div style={{ paddingLeft: '12px', marginBottom: '1px' }}>{renderLineWithBold(item.row2Line4)}</div>
              <div style={{ paddingLeft: '12px' }}>{renderLineWithBold(item.row2Line5)}</div>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid black' }}>
            <td style={{ borderRight: '1px solid black', fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px' }}>3</td>
            <td style={{ padding: '4px 6px', fontSize: '15px', lineHeight: '1.25', verticalAlign: 'middle', whiteSpace: 'normal', wordBreak: 'break-word' }}>
              <div>
                Giao trước{" "}
                <span style={{ fontWeight: 'bold', margin: '0 4px', borderBottom: '1px dotted black', paddingBottom: '2px', display: 'inline-block', minWidth: '30px', textAlign: 'center' }}>
                  {item.giaoTruocNgay || "    "}
                </span>
                ngày{" "}
                <span style={{ fontWeight: 'bold', margin: '0 4px', borderBottom: '1px dotted black', paddingBottom: '2px', display: 'inline-block', minWidth: '120px', textAlign: 'center' }}>
                  {item.giaoTruocText || "                    "}
                </span>
              </div>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid black' }}>
            <td style={{ borderRight: '1px solid black', fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px' }}>4</td>
            <td style={{ padding: '4px 6px', fontSize: '15px', lineHeight: '1.25', verticalAlign: 'middle', whiteSpace: 'normal', wordBreak: 'break-word' }}>
              <div>{item.row4Text}</div>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid black' }}>
            <td style={{ borderRight: '1px solid black', fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px' }}>5</td>
            <td style={{ padding: '4px 6px', fontSize: '13px', lineHeight: '1.25', verticalAlign: 'middle', whiteSpace: 'normal', wordBreak: 'break-word' }}>
              <div>{item.row5Text}</div>
            </td>
          </tr>
          <tr style={{ borderBottom: '1px solid black' }}>
            <td style={{ borderRight: '1px solid black', fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px' }}>6</td>
            <td style={{ padding: '4px 6px', fontSize: '15px', lineHeight: '1.25', verticalAlign: 'middle', whiteSpace: 'normal', wordBreak: 'break-word' }}>
              <div style={{ marginBottom: '1px' }}>{renderLineWithBold(item.row6Line1)}</div>
              <div>
                - Hỗ trợ và mua hàng:{" "}
                <span style={{ fontWeight: 'bold', margin: '0 4px', borderBottom: '1px dotted black', paddingBottom: '2px', display: 'inline-block', minWidth: '120px', textAlign: 'center' }}>
                  {item.hoTroMuaHang || "                    "}
                </span>
              </div>
            </td>
          </tr>
          <tr>
            <td style={{ borderRight: '1px solid black', fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px' }}>7</td>
            <td style={{ padding: '4px 6px', fontSize: '15px', lineHeight: '1.25', verticalAlign: 'middle', whiteSpace: 'normal', wordBreak: 'break-word' }}>
              <div>{item.row7Text}</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const formatPriceInput = (val: string) => {
  const digits = val.replace(/[^\d]/g, '');
  if (!digits) return '';
  return parseInt(digits, 10).toLocaleString('vi-VN');
};

// Safe localStorage wrapper: catches quota errors, clears old sticker caches, and retries
const STICKER_CACHE_KEYS = [
  'rtst_sticker_mau81_price_data', 'rtst_sticker_mau81_inventory_data',
  'rtst_sticker_mln_price_data', 'rtst_sticker_mln_inventory_data',
  'rtst_sticker_gvgs_price_data', 'rtst_sticker_gvgs_inventory_data',
  'rtst_sticker_dcnb_price_data', 'rtst_sticker_dcnb_inventory_data',
  'rtst_sticker_event_dmx_price_data', 'rtst_sticker_event_dmx_inventory_data',
  'rtst_sticker_ce_price_data', 'rtst_sticker_ce_inventory_data',
  'rtst_sticker_lk_price_data', 'rtst_sticker_lk_inventory_data',
  'rtst_sticker_popup_all_sp_price_data', 'rtst_sticker_popup_all_sp_inventory_data',
  'rtst_sticker_price_data', 'rtst_sticker_inventory_data',
  'rtst_sticker_dong_gia_100k_price_data', 'rtst_sticker_dong_gia_100k_inventory_data'
];
function safeLocalStorageSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (e: any) {
    if (e?.name === 'QuotaExceededError' || e?.code === 22 || e?.code === 1014) {
      console.warn('[Storage] Quota exceeded, clearing old sticker caches...');
      // Clear all sticker cache keys except the one we're trying to write
      STICKER_CACHE_KEYS.forEach(k => { if (k !== key) try { localStorage.removeItem(k); } catch {} });
      try {
        localStorage.setItem(key, value);
      } catch {
        console.error('[Storage] Still exceeded after cleanup, skipping save for:', key);
      }
    } else {
      console.error('[Storage] setItem error:', e);
    }
  }
}

export interface EventDmxCartItem {
  id: string;
  maSanPham: string;
  productCode?: string;
  name: string;
  tonKho?: number;
  originalPrice?: number | string;
  discountPrice?: number | string;
  nganhHang?: string;
  nhomHang?: string;
  qrData?: string;
  quantity: number;
  addedAt?: string;
}

export interface PosmCartItem {
  id: string;
  maSanPham: string;
  productCode?: string;
  name: string;
  originalPrice: number;
  discountPrice: number;
  quantity: number;
  nganhHang?: string;
  nhomHang?: string;
  qrData?: string;
  updatedAt?: string;
}

export interface PosmDeletedCartRecord {
  id: string;
  deletedAt: string;
  items: PosmCartItem[];
  totalItems: number;
  totalStickers: number;
  storeId?: string;
  deletedBy?: string;
}

export default function ToolHoTro({ pageMaintenanceState = {}, isUser43751Local = false }: { pageMaintenanceState?: Record<string, boolean>, isUser43751Local?: boolean }) {
  const { userProfile } = useAuth();
  const maKho = userProfile?.ma_kho || '';
  const { currentStoreId, activeToolHoTroTab, setActiveToolHoTroTab } = useStore();
  const activeTab = (activeToolHoTroTab === 'bbkq' ? 'all-sticker' : activeToolHoTroTab) || 'all-sticker';
  const setActiveTab = (tab: string) => setActiveToolHoTroTab(tab);
  const { showNotification } = useNotification();

  const configuredStoreName = useMemo(() => {
    if (currentStoreId && currentStoreId !== 'ALL' && isValidStoreName(currentStoreId)) {
      return currentStoreId.trim();
    }
    if (userProfile?.ten_sieu_thi && isValidStoreName(userProfile.ten_sieu_thi)) {
      return userProfile.ten_sieu_thi.trim();
    }
    return '';
  }, [currentStoreId, userProfile?.ten_sieu_thi]);

  const [addressFlyerData, setAddressFlyerData] = useState<AddressFlyerData>(() =>
    getDefaultAddressData(configuredStoreName)
  );
  const [addressPreviewMode, setAddressPreviewMode] = useState<'6' | '1'>('6');
  const [addressSingleZoom, setAddressSingleZoom] = useState<number>(1.25);
  const [isAddressGuideOpen, setIsAddressGuideOpen] = useState<boolean>(false);
  const [isCustomCategoryChecked, setIsCustomCategoryChecked] = useState<boolean>(false);
  const [customCategoryText, setCustomCategoryText] = useState<string>('');
  const addressPreviewBoxRef = useRef<HTMLDivElement>(null);
  const [addressGridScale, setAddressGridScale] = useState<number>(0.78);

  useEffect(() => {
    if (activeTab !== 'in-dia-chi') return;
    const el = addressPreviewBoxRef.current;
    if (!el) return;
    const updateGridScale = () => {
      if (!addressPreviewBoxRef.current) return;
      const w = addressPreviewBoxRef.current.clientWidth;
      if (w > 0) {
        const usableW = Math.max(200, w - 16);
        const nextScale = Math.min(1.05, Math.max(0.28, usableW / 738));
        setAddressGridScale(nextScale);
      }
    };
    updateGridScale();
    const timer = setTimeout(updateGridScale, 60);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateGridScale);
      ro.observe(el);
    }
    window.addEventListener('resize', updateGridScale);
    return () => {
      clearTimeout(timer);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateGridScale);
    };
  }, [activeTab, addressPreviewMode]);

  const normalizeCatText = (s: string) =>
    (s || '')
      .toUpperCase()
      .replace(/[–—]/g, '-')
      .replace(/\s*-\s*/g, ' - ')
      .replace(/\s+/g, ' ')
      .trim();

  const selectedAddressCategories = useMemo(() => {
    const combined = normalizeCatText(
      [addressFlyerData.categoriesLine1, addressFlyerData.categoriesLine2, addressFlyerData.categoriesLine3].join(' | ')
    );
    return ADDRESS_CATEGORY_OPTIONS.filter(opt => combined.includes(normalizeCatText(opt.value))).map(opt => opt.value);
  }, [addressFlyerData.categoriesLine1, addressFlyerData.categoriesLine2, addressFlyerData.categoriesLine3]);

  const applyCategoriesToAddressData = (selectedValues: string[], extraText: string) => {
    const line1 = selectedValues.includes('ĐIỆN THOẠI & LAPTOP') ? 'ĐIỆN THOẠI & LAPTOP' : '';
    const line2 = ['TIVI - TỦ LẠNH', 'MÁY GIẶT - MÁY LỌC NƯỚC']
      .filter(v => selectedValues.includes(v))
      .join(' - ');
    const line3Parts = ['MÁY LẠNH - QUẠT ĐIỀU HÒA', 'GIA DỤNG - NHÀ BẾP'].filter(v => selectedValues.includes(v));
    if (extraText.trim()) {
      line3Parts.push(extraText.trim().toUpperCase());
    }
    const line3 = line3Parts.join(' - ');
    setAddressFlyerData(prev => ({
      ...prev,
      categoriesLine1: line1,
      categoriesLine2: line2,
      categoriesLine3: line3,
    }));
  };

  const handleToggleAddressCategory = (catValue: string) => {
    const exists = selectedAddressCategories.includes(catValue);
    const nextSelected = exists
      ? selectedAddressCategories.filter(v => v !== catValue)
      : [...selectedAddressCategories, catValue];
    applyCategoriesToAddressData(nextSelected, isCustomCategoryChecked ? customCategoryText : '');
  };

  const handleResetAddressContent = () => {
    setAddressFlyerData(getDefaultAddressData(configuredStoreName));
    setIsCustomCategoryChecked(false);
    setCustomCategoryText('');
    showNotification('Đã đặt lại nội dung tờ rơi về mặc định!', 'success');
  };

  const handleDirectPrintAddressFlyer = () => {
    window.print();
  };
  const [phieuBhData, setPhieuBhData] = useState<PhieuBHData>(DEFAULT_PHIEU_BH);
  const [phieuBhPrintLayout, setPhieuBhPrintLayout] = useState<string>('2');
  const [lkPrintLayout, setLkPrintLayout] = useState<string>('1');
  const [popupPrintLayout, setPopupPrintLayout] = useState<string>('a4_ngang');
  const [googleSheetProducts, setGoogleSheetProducts] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('rtst_popup_all_sp_sheet_products');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() => {
    return localStorage.getItem('rtst_popup_all_sp_last_sync') || '';
  });
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const [cePrintLayout, setCePrintLayout] = useState<string>('1');
  const [mlnPrintLayout, setMlnPrintLayout] = useState<string>('1');
  const [gvgsPrintLayout, setGvgsPrintLayout] = useState<string>('1');
  const [gvgsViewMode, setGvgsViewMode] = useState<'report' | 'print'>(() => {
    return (localStorage.getItem('gvgs_active_view_mode') as 'report' | 'print') || 'report';
  });
  const [dcnbPages, setDcnbPages] = useState<number>(1);
  const [eventPrintLayout, setEventPrintLayout] = useState<string>('4');
  const [inventoryFile, setInventoryFile] = useState<File | null>(null);
  const [priceFile, setPriceFile] = useState<File | null>(null);
  const [inventoryData, setInventoryData] = useState<any[]>([]);
  const [priceData, setPriceData] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [updatedBy, setUpdatedBy] = useState<string>('43751');
  const [lastUpdateInventory, setLastUpdateInventory] = useState<string | null>(null);
  const [lastUpdatePrice, setLastUpdatePrice] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error' | '', text: string }>({ type: '', text: '' });

  const [cartItems, setCartItems] = useState<EventDmxCartItem[]>(() => {
    try {
      const saved = localStorage.getItem('rtst_sticker_event_dmx_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const cartItemsRef = useRef<EventDmxCartItem[]>([]);
  useEffect(() => {
    cartItemsRef.current = cartItems;
  }, [cartItems]);
  const [isSavingEventCart, setIsSavingEventCart] = useState<boolean>(false);
  const [isCartModalOpen, setIsCartModalOpen] = useState<boolean>(false);
  const [printSource, setPrintSource] = useState<'table' | 'cart' | 'posm_cart'>('table');
  const [tableCurrentPage, setTableCurrentPage] = useState<number>(1);
  const [tablePageSize, setTablePageSize] = useState<number>(50);

  // GIỎ IN CHO POSM ALL SP
  const [posmCartItems, setPosmCartItems] = useState<PosmCartItem[]>([]);
  const posmCartItemsRef = useRef<PosmCartItem[]>([]);
  useEffect(() => {
    posmCartItemsRef.current = posmCartItems;
  }, [posmCartItems]);
  const [isPosmCartModalOpen, setIsPosmCartModalOpen] = useState<boolean>(false);
  const [isSavingPosmCart, setIsSavingPosmCart] = useState<boolean>(false);
  const [posmDeletedCarts, setPosmDeletedCarts] = useState<PosmDeletedCartRecord[]>([]);
  const [isPosmHistoryModalOpen, setIsPosmHistoryModalOpen] = useState<boolean>(false);
  const [posmHistoryPreviewId, setPosmHistoryPreviewId] = useState<string | null>(null);

  const totalPosmCartStickers = useMemo(() => {
    return posmCartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }, [posmCartItems]);

  useEffect(() => {
    try {
      safeLocalStorageSet('rtst_sticker_event_dmx_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Error saving cart to localStorage:', e);
    }
  }, [cartItems]);

  const totalCartStickers = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }, [cartItems]);

  const getStorageKeysForTab = (tab: string) => {
    switch (tab) {
      case 'sticker-lk':
        return {
          inventory: STORAGE_KEYS.STICKER_LK_INVENTORY_DATA,
          price: STORAGE_KEYS.STICKER_LK_PRICE_DATA
        };
      case 'popup-all-sp':
        return {
          inventory: 'rtst_sticker_popup_all_sp_inventory_data',
          price: 'rtst_sticker_popup_all_sp_price_data'
        };
      case 'sticker-ce':
        return {
          inventory: STORAGE_KEYS.STICKER_CE_INVENTORY_DATA,
          price: STORAGE_KEYS.STICKER_CE_PRICE_DATA
        };
      case 'sticker-mln':
        return {
          inventory: 'rtst_sticker_mln_inventory_data',
          price: 'rtst_sticker_mln_price_data'
        };
      case 'sticker-gvgs':
        return {
          inventory: 'rtst_sticker_gvgs_inventory_data',
          price: 'rtst_sticker_gvgs_price_data'
        };
      case 'sticker-dcnb':
        return {
          inventory: 'rtst_sticker_dcnb_inventory_data',
          price: 'rtst_sticker_dcnb_price_data'
        };
      case 'sticker-event-dmx':
        return {
          inventory: 'rtst_sticker_event_dmx_inventory_data',
          price: 'rtst_sticker_event_dmx_price_data'
        };
      case 'sticker-dong-gia-100k':
        return {
          inventory: 'rtst_sticker_dong_gia_100k_inventory_data',
          price: 'rtst_sticker_dong_gia_100k_price_data'
        };
      case 'all-sticker':
      case 'sticker-event':
      default:
        return {
          inventory: 'rtst_sticker_mau81_inventory_data',
          price: 'rtst_sticker_mau81_price_data'
        };
    }
  };

  const [mlnHeaderTemplate, setMlnHeaderTemplate] = useState<string>(() => {
    return localStorage.getItem('mln_header_template') || '{nganhHang}';
  });
  const [mlnFooterTemplate, setMlnFooterTemplate] = useState<string>(() => {
    return localStorage.getItem('mln_footer_template') || 'Khuyến mãi áp dụng đến hết ngày {date}';
  });

  const [gvgsHeaderTemplate, setGvgsHeaderTemplate] = useState<string>(() => {
    return localStorage.getItem('gvgs_header_template') || 'GIỜ VÀNG GIÁ SỐC';
  });
  const [gvgsFooterTemplate, setGvgsFooterTemplate] = useState<string>(() => {
    const saved = localStorage.getItem('gvgs_footer_template');
    if (!saved || saved.includes('Khuyến mãi áp dụng') || saved.includes('KHUYẾN MÃI ÁP DỤNG')) {
      return 'Khuyến mãi chỉ áp dụng 3 ngày Thứ 6, 7, Chủ Nhật';
    }
    return saved;
  });

  const [manualData, setManualData] = useState({
    productCode: '',
    name: '',
    originalPrice: '',
    discountPrice: '',
    nganhHang: '',
    endDate: ''
  });

  const DEFAULT_POPUP_SHEET_CSV = 'https://docs.google.com/spreadsheets/d/10lNW3vdP6Y3IOao2ZsLCza-71s0Pxi5Bz1X9tlcztWo/export?format=csv';

  const handleSyncGoogleSheetAllSp = async () => {
    setIsSyncingSheet(true);
    try {
      const res = await fetch(DEFAULT_POPUP_SHEET_CSV);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const csvText = await res.text();
      
      const workbook = XLSX.read(csvText, { type: 'string' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

      let products: any[] = [];

      if (rawRows.length > 1) {
        const headers = (rawRows[0] || []).map((h: any) => String(h || '').trim().toUpperCase());
        let colMa = headers.findIndex((h: string) => h === 'MÃ SẢN PHẨM' || (h.includes('MÃ') && !h.includes('GIẢM')) || h.includes('CODE'));
        let colTen = headers.findIndex((h: string) => h === 'TÊN SẢN PHẨM' || (h.includes('TÊN') && !h.includes('MÃ')) || h.includes('NAME'));
        let colGiaGoc = headers.findIndex((h: string) => h.includes('GỐC') || h.includes('ORIGINAL'));
        let colGiaGiam = headers.findIndex((h: string) => h.includes('GIẢM') || h.includes('KHUYẾN MÃI') || h.includes('KM') || h.includes('DISCOUNT') || h.includes('BÁN'));

        if (colMa === -1) colMa = 1;
        if (colTen === -1) colTen = 2;
        if (colGiaGoc === -1) colGiaGoc = 3;
        if (colGiaGiam === -1) colGiaGiam = 4;

        const parseNum = (v: any) => {
          const digits = String(v ?? '').replace(/[^\d]/g, '');
          return digits ? parseInt(digits, 10) : 0;
        };

        for (let i = 1; i < rawRows.length; i++) {
          const cols = rawRows[i];
          if (!cols || cols.length === 0) continue;
          const ma = String(cols[colMa] ?? '').trim();
          const ten = String(cols[colTen] ?? '').trim();
          if (!ma && !ten) continue;

          products.push({
            id: `gg_${i}_${ma || Date.now()}`,
            productCode: ma,
            maSanPham: ma,
            name: ten,
            originalPrice: parseNum(cols[colGiaGoc]),
            discountPrice: parseNum(cols[colGiaGiam]),
            nganhHang: 'POSM ALL SP',
            nhomHang: 'GOOGLE SHEET',
            qrData: ma || '00000',
            isManual: false
          });
        }
      }

      if (products.length === 0) {
        products = [
          { id: 'sample_1', productCode: 'LK001', maSanPham: 'LK001', name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, nganhHang: 'POSM ALL SP', qrData: 'LK001' },
          { id: 'sample_2', productCode: 'LK002', maSanPham: 'LK002', name: 'Loa kéo Dalton TS-12G350N', originalPrice: 6200000, discountPrice: 4890000, nganhHang: 'POSM ALL SP', qrData: 'LK002' },
          { id: 'sample_3', productCode: 'TV001', maSanPham: 'TV001', name: 'Smart Tivi Samsung 4K 55 inch Crystal UHD', originalPrice: 14900000, discountPrice: 10490000, nganhHang: 'POSM ALL SP', qrData: 'TV001' },
          { id: 'sample_4', productCode: 'TL001', maSanPham: 'TL001', name: 'Tủ lạnh Toshiba Inverter 249 lít GR-RT325WE', originalPrice: 8990000, discountPrice: 6690000, nganhHang: 'POSM ALL SP', qrData: 'TL001' },
          { id: 'sample_5', productCode: 'MG001', maSanPham: 'MG001', name: 'Máy giặt Toshiba 9 kg AW-M1000FV(MK)', originalPrice: 6490000, discountPrice: 4790000, nganhHang: 'POSM ALL SP', qrData: 'MG001' },
          { id: 'sample_6', productCode: 'MLN01', maSanPham: 'MLN01', name: 'Máy lọc nước RO Kangaroo 10 lõi KG10A3', originalPrice: 7990000, discountPrice: 5490000, nganhHang: 'POSM ALL SP', qrData: 'MLN01' },
          { id: 'sample_7', productCode: 'QD001', maSanPham: 'QD001', name: 'Quạt điều hoà Sunhouse SHD7746', originalPrice: 5490000, discountPrice: 3490000, nganhHang: 'POSM ALL SP', qrData: 'QD001' }
        ];
        showNotification('Đã nạp danh sách sản phẩm mẫu (Google Sheet chưa có dòng sản phẩm)! Hãy thêm dòng trên Sheet rồi bấm Đồng bộ lại.', 'success');
      }

      setGoogleSheetProducts(products);
      safeLocalStorageSet('rtst_popup_all_sp_sheet_products', JSON.stringify(products));
      const nowStr = new Date().toLocaleString('vi-VN');
      setLastSyncTime(nowStr);
      safeLocalStorageSet('rtst_popup_all_sp_last_sync', nowStr);
      setLastUpdatePrice(nowStr);

      // Điền trực tiếp danh sách Mã SP & Tên SP từ Google Sheet vào bảng "DỮ LIỆU BẢNG GIÁ" (priceData)
      setPriceData(prevPriceData => {
        const existingPriceMap = new Map<string, any>();
        prevPriceData.forEach(item => {
          const key = (item.maSanPham || item.productCode || '').trim();
          if (key) existingPriceMap.set(key, item);
        });

        const syncedPriceItems = products.map((p, idx) => {
          const key = (p.maSanPham || p.productCode || '').trim();
          const existing = key ? existingPriceMap.get(key) : null;
          return {
            id: p.id || `gg_${idx}_${p.productCode || Date.now()}`,
            productCode: p.productCode || p.maSanPham || '',
            maSanPham: p.maSanPham || p.productCode || '',
            name: p.name || '',
            originalPrice: (existing && existing.originalPrice) ? existing.originalPrice : (p.originalPrice || 0),
            discountPrice: (existing && existing.discountPrice) ? existing.discountPrice : (p.discountPrice || 0),
            nganhHang: 'POSM ALL SP',
            nhomHang: 'GOOGLE SHEET',
            qrData: p.maSanPham || p.productCode || '00000',
            isManual: false
          };
        });

        const manualItems = prevPriceData.filter(item => item.isManual && !products.some(p => (p.maSanPham || p.productCode) === (item.maSanPham || item.productCode)));
        const finalPriceList = [...manualItems, ...syncedPriceItems];

        const keys = getStorageKeysForTab('popup-all-sp');
        safeLocalStorageSet(keys.price, JSON.stringify({
          data: finalPriceList,
          timestamp: new Date().toISOString()
        }));

        return finalPriceList;
      });

      setTableCurrentPage(1);
      showNotification(`Đã đồng bộ thành công ${products.length} sản phẩm (Mã SP & Tên SP) từ Google Sheet vào bảng DỮ LIỆU BẢNG GIÁ!`, 'success');
    } catch (err: any) {
      console.error('Lỗi đồng bộ Google Sheet:', err);
      showNotification(`Không thể tải từ Google Sheet: ${err?.message || 'Lỗi mạng hoặc chưa mở link'}`, 'error');
    } finally {
      setIsSyncingSheet(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'popup-all-sp' && priceData.length === 0 && googleSheetProducts.length === 0) {
      handleSyncGoogleSheetAllSp();
    }
  }, [activeTab]);

  const filteredGoogleSheetProducts = useMemo(() => {
    if (!productSearchQuery.trim()) return googleSheetProducts.slice(0, 15);
    const q = productSearchQuery.toLowerCase().trim();
    const qNorm = q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    return googleSheetProducts.filter(item => {
      const code = (item.productCode || item.maSanPham || '').toLowerCase();
      const name = (item.name || '').toLowerCase();
      const nameNorm = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
      return code.includes(q) || name.includes(q) || nameNorm.includes(qNorm);
    }).slice(0, 20);
  }, [googleSheetProducts, productSearchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(e.target as Node)) {
        setIsSearchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Real-time Firestore sync cho Giỏ In ALL STICKER & Giỏ In POSM ALL SP theo siêu thị
  useEffect(() => {
    const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
    const storeDocId = normalizeStoreId(targetStore);
    const localPosmKey = `rtst_posm_cart_${storeDocId}`;
    const localPosmHistoryKey = `rtst_posm_deleted_carts_${storeDocId}`;
    const localEventCartKey = `rtst_sticker_event_dmx_cart_${storeDocId}`;

    // 1. Tải cache cục bộ trước
    const cachedEventCart = localStorage.getItem(localEventCartKey) || localStorage.getItem('rtst_sticker_event_dmx_cart');
    if (cachedEventCart) {
      try {
        const parsed = JSON.parse(cachedEventCart);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCartItems(parsed);
          cartItemsRef.current = parsed;
        }
      } catch (e) {
        console.error('Error parsing cached event cart:', e);
      }
    }

    const cachedPosm = localStorage.getItem(localPosmKey);
    if (cachedPosm) {
      try {
        const parsedPosm = JSON.parse(cachedPosm);
        if (Array.isArray(parsedPosm)) {
          setPosmCartItems(parsedPosm);
          posmCartItemsRef.current = parsedPosm;
        }
      } catch (e) {
        console.error('Error parsing cached posm cart:', e);
      }
    } else {
      setPosmCartItems([]);
    }

    const cachedHistory = localStorage.getItem(localPosmHistoryKey);
    if (cachedHistory) {
      try {
        setPosmDeletedCarts(JSON.parse(cachedHistory));
      } catch (e) {
        console.error('Error parsing cached posm deleted carts:', e);
      }
    } else {
      setPosmDeletedCarts([]);
    }

    // 2. Lắng nghe Firestore onSnapshot theo siêu thị
    const docRef = doc(db, 'store', storeDocId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();

        // Đồng bộ Giỏ In ALL STICKER (Event ĐMX)
        if (data && data.sticker_event_dmx_cart !== undefined) {
          try {
            const parsed = typeof data.sticker_event_dmx_cart === 'string'
              ? JSON.parse(data.sticker_event_dmx_cart)
              : data.sticker_event_dmx_cart;
            if (Array.isArray(parsed)) {
              setCartItems(parsed);
              cartItemsRef.current = parsed;
              safeLocalStorageSet(localEventCartKey, JSON.stringify(parsed));
              safeLocalStorageSet('rtst_sticker_event_dmx_cart', JSON.stringify(parsed));
            }
          } catch (err) {
            console.error('Lỗi khi đọc sticker_event_dmx_cart từ Firestore:', err);
          }
        }

        // Đồng bộ Giỏ In POSM ALL SP
        if (data && data.posm_all_sp_cart !== undefined) {
          try {
            const parsed = typeof data.posm_all_sp_cart === 'string'
              ? JSON.parse(data.posm_all_sp_cart)
              : data.posm_all_sp_cart;
            if (Array.isArray(parsed)) {
              setPosmCartItems(parsed);
              posmCartItemsRef.current = parsed;
              safeLocalStorageSet(localPosmKey, JSON.stringify(parsed));
            }
          } catch (err) {
            console.error('Lỗi khi đọc posm_all_sp_cart từ Firestore:', err);
          }
        }

        if (data && data.posm_all_sp_deleted_carts !== undefined) {
          try {
            const parsedHistory = typeof data.posm_all_sp_deleted_carts === 'string'
              ? JSON.parse(data.posm_all_sp_deleted_carts)
              : data.posm_all_sp_deleted_carts;
            if (Array.isArray(parsedHistory)) {
              setPosmDeletedCarts(parsedHistory);
              safeLocalStorageSet(localPosmHistoryKey, JSON.stringify(parsedHistory));
            }
          } catch (err) {
            console.error('Lỗi khi đọc posm_all_sp_deleted_carts từ Firestore:', err);
          }
        }
      }
    }, (err) => {
      console.warn('[Firestore] cart onSnapshot listener error:', err);
    });

    return () => unsubscribe();
  }, [currentStoreId]);

  const posmSyncTimeoutRef = useRef<any>(null);
  const debounceSyncPosmCartToDb = (cartToSync: PosmCartItem[]) => {
    if (posmSyncTimeoutRef.current) {
      clearTimeout(posmSyncTimeoutRef.current);
    }
    posmSyncTimeoutRef.current = setTimeout(async () => {
      try {
        const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
        const storeDocId = normalizeStoreId(targetStore);
        const docRef = doc(db, 'store', storeDocId);
        await setDoc(docRef, {
          posm_all_sp_cart: JSON.stringify(cartToSync),
          ten_sieu_thi: targetStore,
          updated_at: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.error('Lỗi debounce đồng bộ POSM cart lên Firestore:', err);
      }
    }, 1500);
  };

  const flushPosmCartSync = async () => {
    if (posmSyncTimeoutRef.current) {
      clearTimeout(posmSyncTimeoutRef.current);
      posmSyncTimeoutRef.current = null;
      try {
        const currentCart = posmCartItemsRef.current || [];
        const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
        const storeDocId = normalizeStoreId(targetStore);
        const docRef = doc(db, 'store', storeDocId);
        await setDoc(docRef, {
          posm_all_sp_cart: JSON.stringify(currentCart),
          ten_sieu_thi: targetStore,
          updated_at: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.error('Lỗi flush POSM cart lên Firestore:', err);
      }
    }
  };

  const savePosmCartToDb = async (newCart: PosmCartItem[], notifyText?: string) => {
    posmCartItemsRef.current = newCart;
    setPosmCartItems(newCart);
    const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
    const storeDocId = normalizeStoreId(targetStore);
    const localKey = `rtst_posm_cart_${storeDocId}`;
    safeLocalStorageSet(localKey, JSON.stringify(newCart));

    setIsSavingPosmCart(true);
    try {
      const docRef = doc(db, 'store', storeDocId);
      await setDoc(docRef, {
        posm_all_sp_cart: JSON.stringify(newCart),
        ten_sieu_thi: targetStore,
        updated_at: new Date().toISOString()
      }, { merge: true });
      if (notifyText) {
        showNotification(notifyText, 'success');
      }
    } catch (err: any) {
      console.error('Lỗi lưu Giỏ In POSM lên Firebase:', err);
      showNotification('Đã lưu cục bộ nhưng lỗi đồng bộ Firestore: ' + (err?.message || ''), 'error');
    } finally {
      setIsSavingPosmCart(false);
    }
  };

  const saveEventCartToDb = async (newCart: EventDmxCartItem[], notifyText?: string) => {
    cartItemsRef.current = newCart;
    setCartItems(newCart);
    const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
    const storeDocId = normalizeStoreId(targetStore);
    safeLocalStorageSet('rtst_sticker_event_dmx_cart', JSON.stringify(newCart));
    safeLocalStorageSet(`rtst_sticker_event_dmx_cart_${storeDocId}`, JSON.stringify(newCart));

    setIsSavingEventCart(true);
    try {
      const docRef = doc(db, 'store', storeDocId);
      await setDoc(docRef, {
        sticker_event_dmx_cart: JSON.stringify(newCart),
        ten_sieu_thi: targetStore,
        updated_at: new Date().toISOString()
      }, { merge: true });
      if (notifyText) {
        showNotification(notifyText, 'success');
      }
    } catch (err: any) {
      console.error('Lỗi lưu Giỏ In ALL STICKER lên Firebase:', err);
      showNotification('Đã lưu cục bộ nhưng lỗi đồng bộ Firestore: ' + (err?.message || ''), 'error');
    } finally {
      setIsSavingEventCart(false);
    }
  };

  const handleAddToCartPosm = (prod: any, qty: number = 1, silentNotify: boolean = false) => {
    const currentCart = posmCartItemsRef.current || [];
    const code = String(prod.productCode || prod.maSanPham || 'MANUAL').trim();
    const existingIndex = currentCart.findIndex(item => 
      (code && (item.maSanPham === code || item.productCode === code)) || 
      (item.name && item.name === prod.name)
    );

    let updatedCart: PosmCartItem[];
    if (existingIndex >= 0) {
      updatedCart = currentCart.map((item, idx) => {
        if (idx === existingIndex) {
          return {
            ...item,
            quantity: (item.quantity || 1) + qty,
            originalPrice: prod.originalPrice !== undefined ? Number(prod.originalPrice) : item.originalPrice,
            discountPrice: prod.discountPrice !== undefined ? Number(prod.discountPrice) : item.discountPrice
          };
        }
        return item;
      });
    } else {
      const newItem: PosmCartItem = {
        id: `posm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        productCode: code,
        maSanPham: code,
        name: prod.name || '',
        originalPrice: Number(prod.originalPrice) || 0,
        discountPrice: Number(prod.discountPrice) || 0,
        quantity: Math.max(1, qty),
        nganhHang: 'POSM ALL SP',
        nhomHang: prod.nhomHang || 'GOOGLE SHEET',
        qrData: code || '00000',
        updatedAt: new Date().toISOString()
      };
      updatedCart = [newItem, ...currentCart];
    }

    posmCartItemsRef.current = updatedCart;
    setPosmCartItems(updatedCart);

    const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
    const storeDocId = normalizeStoreId(targetStore);
    safeLocalStorageSet(`rtst_posm_cart_${storeDocId}`, JSON.stringify(updatedCart));

    if (silentNotify) {
      debounceSyncPosmCartToDb(updatedCart);
    } else {
      savePosmCartToDb(updatedCart, `Đã thêm "${prod.name}" (${qty} tem) vào Giỏ In POSM (${targetStore})!`);
    }

    return updatedCart;
  };

  const handleAddSelectedToPosmCart = () => {
    if (selectedIndices.length === 0) {
      showNotification('Vui lòng chọn ít nhất 1 sản phẩm để thêm vào giỏ in!', 'error');
      return;
    }

    let updatedCart = [...posmCartItems];
    let addedCount = 0;

    selectedIndices.forEach(idx => {
      const prod = filteredPriceData[idx];
      if (!prod) return;
      const code = String(prod.productCode || prod.maSanPham || '').trim();
      const qty = printQuantities[idx] || 1;

      const existingIdx = updatedCart.findIndex(item => 
        (code && (item.maSanPham === code || item.productCode === code)) || 
        (item.name && item.name === prod.name)
      );

      if (existingIdx >= 0) {
        updatedCart[existingIdx] = {
          ...updatedCart[existingIdx],
          quantity: (updatedCart[existingIdx].quantity || 1) + qty,
          originalPrice: prod.originalPrice !== undefined ? Number(prod.originalPrice) : updatedCart[existingIdx].originalPrice,
          discountPrice: prod.discountPrice !== undefined ? Number(prod.discountPrice) : updatedCart[existingIdx].discountPrice
        };
      } else {
        updatedCart.unshift({
          id: `posm_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
          productCode: code || 'MANUAL',
          maSanPham: code || 'MANUAL',
          name: prod.name || '',
          originalPrice: Number(prod.originalPrice) || 0,
          discountPrice: Number(prod.discountPrice) || 0,
          quantity: qty,
          nganhHang: 'POSM ALL SP',
          nhomHang: prod.nhomHang || 'GOOGLE SHEET',
          qrData: code || '00000',
          updatedAt: new Date().toISOString()
        });
      }
      addedCount++;
    });

    const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'Siêu thị';
    savePosmCartToDb(updatedCart, `Đã thêm ${addedCount} sản phẩm vào Giỏ In POSM (${targetStore})!`);
  };

  const handleUpdatePosmCartItem = (id: string, field: 'originalPrice' | 'discountPrice' | 'quantity', value: any) => {
    let finalVal = value;
    if (field === 'quantity') {
      finalVal = Math.max(1, parseInt(String(value), 10) || 1);
    } else {
      const digits = String(value).replace(/[^\d]/g, '');
      finalVal = digits ? parseInt(digits, 10) : 0;
    }

    const currentCart = posmCartItemsRef.current || posmCartItems;
    const updated = currentCart.map(item => {
      if (item.id === id) {
        return { ...item, [field]: finalVal };
      }
      return item;
    });

    savePosmCartToDb(updated);
  };

  const handleRemoveFromPosmCart = (id: string, silent: boolean = false) => {
    const currentCart = posmCartItemsRef.current || posmCartItems;
    const updated = currentCart.filter(item => item.id !== id);
    if (silent) {
      posmCartItemsRef.current = updated;
      setPosmCartItems(updated);
      const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
      const storeDocId = normalizeStoreId(targetStore);
      safeLocalStorageSet(`rtst_posm_cart_${storeDocId}`, JSON.stringify(updated));
      debounceSyncPosmCartToDb(updated);
    } else {
      savePosmCartToDb(updated, 'Đã xóa sản phẩm khỏi Giỏ In POSM!');
    }
    return updated;
  };

  const handleClearPosmCart = async () => {
    if (posmCartItems.length === 0) {
      showNotification('Giỏ in POSM hiện đang trống!', 'info');
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn xóa toàn bộ ${posmCartItems.length} sản phẩm (${totalPosmCartStickers} tem) trong Giỏ In POSM?\n\n(Hệ thống sẽ tự động lưu lại vào Lịch Sử Đã Xóa để bạn có thể khôi phục lại bất kỳ lúc nào mà không bị mất dữ liệu!)`)) {
      return;
    }

    const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
    const storeDocId = normalizeStoreId(targetStore);
    const localCartKey = `rtst_posm_cart_${storeDocId}`;
    const localHistoryKey = `rtst_posm_deleted_carts_${storeDocId}`;

    const newRecord: PosmDeletedCartRecord = {
      id: `del_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      deletedAt: new Date().toISOString(),
      items: [...posmCartItems],
      totalItems: posmCartItems.length,
      totalStickers: totalPosmCartStickers,
      storeId: targetStore,
      deletedBy: (userProfile as any)?.full_name || (userProfile as any)?.name || (userProfile as any)?.username || 'Nhân viên siêu thị'
    };

    const updatedHistory = [newRecord, ...posmDeletedCarts.filter(r => r.id !== newRecord.id)].slice(0, 20);

    // Cập nhật state & local storage tức thì
    setPosmCartItems([]);
    setPosmDeletedCarts(updatedHistory);
    safeLocalStorageSet(localCartKey, JSON.stringify([]));
    safeLocalStorageSet(localHistoryKey, JSON.stringify(updatedHistory));

    // Đồng bộ lên Firestore chỉ trong 1 single write (Firebase Cost Optimization)
    setIsSavingPosmCart(true);
    try {
      const docRef = doc(db, 'store', storeDocId);
      await setDoc(docRef, {
        posm_all_sp_cart: JSON.stringify([]),
        posm_all_sp_deleted_carts: JSON.stringify(updatedHistory),
        ten_sieu_thi: targetStore,
        updated_at: new Date().toISOString()
      }, { merge: true });
      showNotification('Đã xóa giỏ in và lưu vào Lịch sử. Bạn có thể bấm "Khôi phục" bất kỳ lúc nào!', 'success');
    } catch (err: any) {
      console.error('Lỗi khi xóa và lưu lịch sử giỏ in POSM:', err);
      showNotification('Đã lưu cục bộ nhưng lỗi đồng bộ Firestore: ' + (err?.message || ''), 'warning');
    } finally {
      setIsSavingPosmCart(false);
    }
  };

  const handleRestorePosmCart = async (record: PosmDeletedCartRecord, mode: 'replace' | 'merge' = 'replace') => {
    if (!record || !record.items || record.items.length === 0) {
      showNotification('Không có dữ liệu sản phẩm trong bản ghi để khôi phục!', 'error');
      return;
    }

    let finalCart: PosmCartItem[] = [];

    if (mode === 'replace' || posmCartItems.length === 0) {
      finalCart = [...record.items];
    } else {
      // Gộp thêm vào giỏ hiện tại
      finalCart = [...posmCartItems];
      record.items.forEach(incoming => {
        const incCode = String(incoming.productCode || incoming.maSanPham || '').trim();
        const existingIdx = finalCart.findIndex(cur => 
          (incCode && (cur.maSanPham === incCode || cur.productCode === incCode)) ||
          (cur.name && incoming.name && cur.name === incoming.name)
        );

        if (existingIdx >= 0) {
          finalCart[existingIdx] = {
            ...finalCart[existingIdx],
            quantity: (finalCart[existingIdx].quantity || 1) + (incoming.quantity || 1),
            originalPrice: incoming.originalPrice || finalCart[existingIdx].originalPrice,
            discountPrice: incoming.discountPrice || finalCart[existingIdx].discountPrice
          };
        } else {
          finalCart.push({ ...incoming });
        }
      });
    }

    await savePosmCartToDb(
      finalCart, 
      `Khôi phục thành công giỏ in (${record.items.length} SP, ${record.totalStickers} tem)!`
    );
  };

  const handleDeleteHistoryRecord = async (recordId: string) => {
    const updated = posmDeletedCarts.filter(r => r.id !== recordId);
    setPosmDeletedCarts(updated);
    const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
    const storeDocId = normalizeStoreId(targetStore);
    const localHistoryKey = `rtst_posm_deleted_carts_${storeDocId}`;
    safeLocalStorageSet(localHistoryKey, JSON.stringify(updated));

    try {
      const docRef = doc(db, 'store', storeDocId);
      await setDoc(docRef, {
        posm_all_sp_deleted_carts: JSON.stringify(updated),
        updated_at: new Date().toISOString()
      }, { merge: true });
      showNotification('Đã xóa bản ghi khỏi lịch sử!', 'success');
    } catch (e) {
      console.error('Lỗi khi xóa bản ghi lịch sử:', e);
    }
  };

  const handleClearAllDeletedHistory = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử giỏ đã xóa của siêu thị này? Thao tác này không thể hoàn tác.')) {
      return;
    }
    setPosmDeletedCarts([]);
    const targetStore = (currentStoreId && currentStoreId !== 'ALL') ? currentStoreId : 'DEFAULT_STORE';
    const storeDocId = normalizeStoreId(targetStore);
    const localHistoryKey = `rtst_posm_deleted_carts_${storeDocId}`;
    safeLocalStorageSet(localHistoryKey, JSON.stringify([]));

    try {
      const docRef = doc(db, 'store', storeDocId);
      await setDoc(docRef, {
        posm_all_sp_deleted_carts: JSON.stringify([]),
        updated_at: new Date().toISOString()
      }, { merge: true });
      showNotification('Đã dọn sạch toàn bộ lịch sử giỏ in đã xóa!', 'success');
    } catch (e) {
      console.error('Lỗi khi dọn sạch lịch sử:', e);
    }
  };

  const handlePrintFromPosmCart = (layout: 'a4_ngang' | '1' | '2' | '2_a5' | '8' | '16') => {
    if (posmCartItems.length === 0) {
      showNotification('Giỏ in đang trống! Hãy thêm sản phẩm vào giỏ trước khi in.', 'error');
      return;
    }
    setPrintSource('posm_cart');
    setPopupPrintLayout(layout as any);
    setPrintConfig({
      style: 'popup_all_sp',
      layout: layout,
      showPromoLabel: false
    });
    setIsPosmCartModalOpen(false);
    setIsPrintModalOpen(true);
  };

  const handleSelectProductFromSearch = (prod: any) => {
    setManualData({
      productCode: prod.productCode || prod.maSanPham || '',
      name: prod.name || '',
      originalPrice: prod.originalPrice ? formatPriceInput(String(prod.originalPrice)) : '',
      discountPrice: prod.discountPrice ? formatPriceInput(String(prod.discountPrice)) : '',
      nganhHang: prod.nganhHang || 'POSM ALL SP',
      endDate: prod.endDate || ''
    });
    setProductSearchQuery(`${prod.productCode ? `[${prod.productCode}] ` : ''}${prod.name}`);
    setIsSearchDropdownOpen(false);
    showNotification(`Đã chọn: ${prod.name}. Bạn có thể chỉnh sửa Giá gốc & Giá giảm tự do rồi bấm "THÊM VÀO LIST"!`, 'success');
  };

  const handleQuickAddProduct = (prod: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newItem = {
      productCode: prod.productCode || prod.maSanPham || 'MANUAL',
      maSanPham: prod.productCode || prod.maSanPham || 'MANUAL',
      name: prod.name,
      originalPrice: prod.originalPrice || 0,
      discountPrice: prod.discountPrice || 0,
      nganhHang: prod.nganhHang || 'POSM ALL SP',
      nhomHang: 'GOOGLE SHEET',
      endDate: prod.endDate || '',
      isManual: true,
      qrData: prod.productCode || prod.maSanPham || '00000'
    };

    setPriceData(prev => {
      const updated = [newItem, ...prev];
      const keys = getStorageKeysForTab(activeTab);
      safeLocalStorageSet(keys.price, JSON.stringify({
        data: updated,
        timestamp: new Date().toISOString()
      }));
      return updated;
    });

    setIsSearchDropdownOpen(false);
    showNotification(`Đã thêm nhanh "${prod.name}" vào giỏ in!`, 'success');
  };

  const handleAddManualToPosmCart = () => {
    if (!manualData.name || !manualData.name.trim()) {
      showNotification('Vui lòng nhập tên sản phẩm!', 'error');
      return;
    }
    const origPrice = parseInt(String(manualData.originalPrice).replace(/[^\d]/g, '')) || 0;
    const discPrice = parseInt(String(manualData.discountPrice).replace(/[^\d]/g, '')) || 0;

    const code = manualData.productCode?.trim() || 'MANUAL';
    const itemToAdd = {
      productCode: code,
      maSanPham: code,
      name: manualData.name.trim(),
      originalPrice: origPrice,
      discountPrice: discPrice,
      nganhHang: manualData.nganhHang || 'POSM ALL SP',
      nhomHang: 'NHẬP TAY'
    };

    handleAddToCartPosm(itemToAdd, 1);
  };

  const [dongGiaTitle, setDongGiaTitle] = useState(() => {
    return localStorage.getItem('rtst_dong_gia_title') || 'ĐỒNG GIÁ';
  });
  const [dongGiaPrice, setDongGiaPrice] = useState(() => {
    return localStorage.getItem('rtst_dong_gia_price') || '100.000';
  });
  const [dongGiaQuantity, setDongGiaQuantity] = useState<number>(() => {
    const saved = localStorage.getItem('rtst_dong_gia_quantity');
    return saved ? parseInt(saved, 10) || 16 : 16;
  });

  const numericDongGiaPrice = useMemo(() => {
    return parseInt(String(dongGiaPrice).replace(/\D/g, ''), 10) || 100000;
  }, [dongGiaPrice]);

  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [printQuantities, setPrintQuantities] = useState<Record<number, number>>({});
  const [printQuantity, setPrintQuantity] = useState<string>('');
  const [filters, setFilters] = useState<{
    maSieuThi: string;
    nganhHang: string;
    nhomHang: string;
    tenSanPham: string;
    onlyInventory: boolean;
    selectedQrs: string[] | null;
    sortOrder: string;
  }>({
    maSieuThi: '',
    nganhHang: '',
    nhomHang: '',
    tenSanPham: '',
    onlyInventory: false,
    selectedQrs: null,
    sortOrder: '' // '' | 'asc' | 'desc'
  });

  // Ô nhập "Tên sản phẩm" tách riêng khỏi filters.tenSanPham để gõ mượt: mỗi lần
  // filters.tenSanPham đổi sẽ kéo theo lọc lại toàn bộ bảng giá + reset selection/quantity
  // (bảng có thể rất lớn), nên chỉ đẩy giá trị vào filters sau khi người dùng ngừng gõ.
  const [tenSanPhamInput, setTenSanPhamInput] = useState('');
  useEffect(() => {
    const handle = setTimeout(() => {
      setFilters(prev => (prev.tenSanPham === tenSanPhamInput ? prev : { ...prev, tenSanPham: tenSanPhamInput }));
    }, 250);
    return () => clearTimeout(handle);
  }, [tenSanPhamInput]);

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerSessionId, setScannerSessionId] = useState('');
  const [scannedCodes, setScannedCodes] = useState<string[]>([]);
  const [scannerMode, setScannerMode] = useState<'local' | 'qr'>('local');
  const [manualInputCode, setManualInputCode] = useState('');
  const [isQrDropdownOpen, setIsQrDropdownOpen] = useState(false);

  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);

  const html5QrcodeScannerRef = useRef<any>(null);
  const beepSoundRef = useRef<any>(null);

  // POSM ALL SP: QR Scanner auto-match Google Sheet
  const [isPosmQrScannerOpen, setIsPosmQrScannerOpen] = useState(false);
  const [posmScanMessage, setPosmScanMessage] = useState<{ text: string; type: 'success' | 'warning' | 'info'; item?: any } | null>(null);
  const [posmLastScannedCode, setPosmLastScannedCode] = useState<string>('');
  const [posmLastScannedItem, setPosmLastScannedItem] = useState<any | null>(null);
  const [posmScannerError, setPosmScannerError] = useState<string | null>(null);
  const [posmCameras, setPosmCameras] = useState<{ id: string; label: string }[]>([]);
  const [posmSelectedCameraId, setPosmSelectedCameraId] = useState<string>('environment');
  const [isPosmScanning, setIsPosmScanning] = useState(false);
  const posmHtml5QrScannerRef = useRef<any>(null);
  const posmScanCooldownRef = useRef<number>(0);
  const [posmScannedHistory, setPosmScannedHistory] = useState<any[]>([]);
  const [posmScanFlash, setPosmScanFlash] = useState<boolean>(false);
  const [posmTorchOn, setPosmTorchOn] = useState<boolean>(false);
  const [posmTorchSupported, setPosmTorchSupported] = useState<boolean>(false);
  const onPosmScanSuccessRef = useRef<(code: string) => void>(() => {});

  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isLayoutModalOpen, setIsLayoutModalOpen] = useState(false);
  const [isBienBanModalOpen, setIsBienBanModalOpen] = useState(false);
  const [isBaoGiaModalOpen, setIsBaoGiaModalOpen] = useState(false);
  const [bienBanTitle, setBienBanTitle] = useState('BIÊN BẢN GHI NHẬN TÌNH TRẠNG HÀNG HÓA');
  const [printConfig, setPrintConfig] = useState<{ style: string; layout: string; showPromoLabel?: boolean }>({
    style: 'classic',
    layout: '4',
    showPromoLabel: false
  });

  const [showEventPromoLabel, setShowEventPromoLabel] = useState(false);
  const [promoLabelTextVal, setPromoLabelTextVal] = useState<string>('GIÁ KM 43346-TRẦN TRỌNG THIỆN GỬI');

  const [autoExpand, setAutoExpand] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  // Fetch data from local storage or Firebase on activeTab changes
  useEffect(() => {
    // Reset selection and quantities on tab switch
    setSelectedIndices([]);
    setPrintQuantities({});
    setPriceFile(null);
    setInventoryFile(null);
    setPriceData([]);
    setInventoryData([]);
    setLastUpdatePrice(null);
    setLastUpdateInventory(null);

    if (activeTab === 'sticker-event-dmx') {
      setPromoLabelTextVal('GIÁ KM 43346-TRẦN TRỌNG THIỆN GỬI');
    } else if (activeTab === 'sticker-dong-gia-100k') {
      setPromoLabelTextVal('ĐỒNG GIÁ');
      setEventPrintLayout('16');
      setShowEventPromoLabel(false);
      setPrintConfig({ style: 'dong_gia', layout: '16', showPromoLabel: false });
      setUpdatedBy('');
      setManualData({
        productCode: '',
        name: '',
        originalPrice: '',
        discountPrice: '100.000',
        nganhHang: 'ĐỒNG GIÁ 100K',
        endDate: ''
      });
    } else {
      setPromoLabelTextVal('SẢN PHẨM GIÁ SỐC - EVENT T7 & CN');
    }

    if (
      activeTab === 'all-sticker' || 
      activeTab === 'sticker-lk' || 
      activeTab === 'popup-all-sp' || 
      activeTab === 'sticker-ce' || 
      activeTab === 'sticker-mln' || 
      activeTab === 'sticker-gvgs' || 
      activeTab === 'sticker-dcnb' || 
      activeTab === 'sticker-event-dmx' ||
      activeTab === 'sticker-dong-gia-100k' ||
      activeTab === 'sticker-event' || 
      activeTab === 'sticker'
    ) {
      const keys = getStorageKeysForTab(activeTab);

      const loadLocalStickerData = () => {
        const savedInventory = localStorage.getItem(keys.inventory);
        if (savedInventory) {
          try {
            const parsed = JSON.parse(savedInventory);
            setInventoryData(parsed.data || []);
            
            const timestamp = parsed.timestamp ? new Date(parsed.timestamp) : null;
            const isValidDate = timestamp && !isNaN(timestamp.getTime());
            setLastUpdateInventory(isValidDate ? timestamp.toLocaleString('vi-VN') : null);
          } catch (e) {
            console.error('Error parsing saved inventory:', e);
            setInventoryData([]);
            setLastUpdateInventory(null);
          }
        } else {
          setInventoryData([]);
          setLastUpdateInventory(null);
        }

        const savedPrice = localStorage.getItem(keys.price);
        if (savedPrice) {
          try {
            const parsed = JSON.parse(savedPrice);
            setPriceData(parsed.data || []);
            
            const timestamp = parsed.timestamp ? new Date(parsed.timestamp) : null;
            const isValidDate = timestamp && !isNaN(timestamp.getTime());
            setLastUpdatePrice(isValidDate ? timestamp.toLocaleString('vi-VN') : null);
            if (parsed.updated_by) {
              setUpdatedBy(parsed.updated_by);
            }
          } catch (e) {
            console.error('Error parsing saved price:', e);
            setPriceData([]);
            setLastUpdatePrice(null);
          }
        } else {
          setPriceData([]);
          setLastUpdatePrice(null);
        }
      };

      if (activeTab === 'sticker-event-dmx' || activeTab === 'sticker-gvgs') {
        const docId = activeTab === 'sticker-gvgs' ? 'GVGS_GLOBAL' : 'EVENT_DMX_GLOBAL';

        // Paint the last-known price list instantly from localStorage so the tab isn't
        // blank while the shared (potentially large) price blob round-trips over the
        // network, then refresh it in the background below (stale-while-revalidate).
        try {
          const cachedPrice = localStorage.getItem(keys.price);
          if (cachedPrice) {
            const parsedCache = JSON.parse(cachedPrice);
            setPriceData(parsedCache.data || []);
            const cachedTimestamp = parsedCache.timestamp ? new Date(parsedCache.timestamp) : null;
            if (cachedTimestamp && !isNaN(cachedTimestamp.getTime())) {
              setLastUpdatePrice(cachedTimestamp.toLocaleString('vi-VN'));
            }
            if (parsedCache.updated_by) {
              setUpdatedBy(parsedCache.updated_by);
            }
          }
        } catch (e) {
          console.error(`Lỗi khi đọc cache cục bộ cho ${activeTab}:`, e);
        }

        // Fetch globally from Firebase (Firestore) first
        (async () => {
          try {
            const { data, error } = await supabase
              .from('store')
              .select('sticker_ce_price_data, updated_at, updated_by')
              .eq('id', docId)
              .maybeSingle();

            if (error) {
              console.error(`Lỗi khi tải dữ liệu ${activeTab} từ Firebase:`, error);
              loadLocalStickerData();
              return;
            }

            if (data && data.sticker_ce_price_data) {
              try {
                const parsedPrice = typeof data.sticker_ce_price_data === 'string'
                  ? JSON.parse(data.sticker_ce_price_data)
                  : data.sticker_ce_price_data;

                setPriceData(parsedPrice || []);
                setUpdatedBy(data.updated_by || '43751');
                
                // Format updated timestamp
                const dbTime = data.updated_at ? new Date(data.updated_at) : null;
                const isValidDbTime = dbTime && !isNaN(dbTime.getTime());
                const formattedTime = isValidDbTime 
                  ? dbTime.toLocaleString('vi-VN')
                  : new Date().toLocaleString('vi-VN');
                setLastUpdatePrice(formattedTime);

                // Save to localStorage as a cache/copy
                safeLocalStorageSet(keys.price, JSON.stringify({
                  data: parsedPrice,
                  timestamp: data.updated_at || new Date().toISOString(),
                  updated_by: data.updated_by || '43751'
                }));

                // No inventory needed by default for global tabs, clean it
                setInventoryData([]);
                setLastUpdateInventory(null);
              } catch (e) {
                console.error('Lỗi khi parse dữ liệu từ Firebase:', e);
                loadLocalStickerData();
              }
            } else {
              loadLocalStickerData();
            }
          } catch (e) {
            console.error(`Lỗi hệ thống khi tải dữ liệu ${activeTab}:`, e);
            loadLocalStickerData();
          }
        })();
      } else {
        loadLocalStickerData();
      }
    }
  }, [activeTab]);

  const getStoreAddressStorageKey = (stName?: string) => {
    const s = (stName || configuredStoreName || '').trim();
    return s ? `${STORAGE_KEYS.STICKER_ADDRESS_DATA}_${normalizeStoreId(s)}` : STORAGE_KEYS.STICKER_ADDRESS_DATA;
  };

  const loadAddressFromLocalStorage = () => {
    const key = getStoreAddressStorageKey();
    const saved = localStorage.getItem(key) || localStorage.getItem(STORAGE_KEYS.STICKER_ADDRESS_DATA);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setAddressFlyerData(normalizeAddressFlyerData(parsed, configuredStoreName));
      } catch (e) {
        setAddressFlyerData(getDefaultAddressData(configuredStoreName));
      }
    } else {
      setAddressFlyerData(getDefaultAddressData(configuredStoreName));
    }
  };

  const saveAddressConfig = async () => {
    setIsSaving(true);
    try {
      const dataToSave = {
        ...addressFlyerData,
        storeName: configuredStoreName || addressFlyerData.storeName || ''
      };
      safeLocalStorageSet(getStoreAddressStorageKey(), JSON.stringify(dataToSave));
      safeLocalStorageSet(STORAGE_KEYS.STICKER_ADDRESS_DATA, JSON.stringify(dataToSave));
      const storeName = (currentStoreId !== 'ALL' ? currentStoreId : configuredStoreName) || '';
      if (storeName) {
        const cleanStoreCode = maKho.replace(/^0+/, '');
        const record = {
          id: normalizeStoreId(storeName),
          warehouse_code: cleanStoreCode,
          ten_sieu_thi: storeName,
          in_dia_chi_data: JSON.stringify(dataToSave)
        };
        const { error } = await supabase.from('store').upsert(record, { onConflict: 'id' });
        if (error) {
          console.error('Lỗi khi lưu cấu hình In Địa Chỉ vào DB:', error);
          showNotification('Lỗi khi lưu cấu hình In Địa Chỉ vào DB!', 'error');
        } else {
          showNotification('Đã lưu cấu hình In Địa Chỉ thành công!', 'success');
        }
      } else {
        showNotification('Đã lưu cấu hình In Địa Chỉ vào LocalStorage (Chưa chọn siêu thị)!', 'success');
      }
    } catch (e) {
      console.error('Lỗi hệ thống khi lưu cấu hình:', e);
      showNotification('Lỗi hệ thống khi lưu cấu hình!', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const loadPhieuBhFromLocalStorage = () => {
    const saved = localStorage.getItem(STORAGE_KEYS.STICKER_PHIEU_BH_DATA);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPhieuBhData(parsed || DEFAULT_PHIEU_BH);
      } catch (e) {
        setPhieuBhData(DEFAULT_PHIEU_BH);
      }
    } else {
      setPhieuBhData(DEFAULT_PHIEU_BH);
    }
  };

  const savePhieuBhConfig = async () => {
    setIsSaving(true);
    try {
      safeLocalStorageSet(STORAGE_KEYS.STICKER_PHIEU_BH_DATA, JSON.stringify(phieuBhData));
      const storeName = currentStoreId !== 'ALL' ? currentStoreId : '';
      if (storeName) {
        const cleanStoreCode = maKho.replace(/^0+/, '');
        const record = {
          id: normalizeStoreId(storeName),
          warehouse_code: cleanStoreCode,
          ten_sieu_thi: storeName,
          in_phieu_bh_data: JSON.stringify(phieuBhData)
        };
        const { error } = await supabase.from('store').upsert(record, { onConflict: 'id' });
        if (error) {
          console.error('Lỗi khi lưu cấu hình In Phiếu BH vào DB:', error);
          showNotification('Đã lưu cấu hình In Phiếu BH vào LocalStorage!', 'success');
        } else {
          showNotification('Đã lưu cấu hình In Phiếu BH thành công!', 'success');
        }
      } else {
        showNotification('Đã lưu cấu hình In Phiếu BH vào LocalStorage (Chưa chọn siêu thị)!', 'success');
      }
    } catch (e) {
      console.error('Lỗi hệ thống khi lưu cấu hình:', e);
      showNotification('Lỗi hệ thống khi lưu cấu hình!', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Fetch address and warranty configurations when activeTab or currentStoreId changes
  useEffect(() => {
    if (activeTab === 'in-dia-chi') {
      const storeName = (currentStoreId !== 'ALL' ? currentStoreId : configuredStoreName) || '';
      if (storeName) {
        (async () => {
          try {
            const { data, error } = await supabase
              .from('store')
              .select('in_dia_chi_data')
              .eq('id', normalizeStoreId(storeName))
              .maybeSingle();
            if (error) {
              console.error('Lỗi khi tải dữ liệu in-dia-chi từ DB:', error);
              loadAddressFromLocalStorage();
              return;
            }
            if (data && data.in_dia_chi_data) {
              try {
                const parsed = typeof data.in_dia_chi_data === 'string'
                  ? JSON.parse(data.in_dia_chi_data)
                  : data.in_dia_chi_data;
                const normalized = normalizeAddressFlyerData(parsed, configuredStoreName);
                setAddressFlyerData(normalized);
                safeLocalStorageSet(getStoreAddressStorageKey(storeName), JSON.stringify(normalized));
              } catch (e) {
                console.error('Error parsing DB address data:', e);
                loadAddressFromLocalStorage();
              }
            } else {
              loadAddressFromLocalStorage();
            }
          } catch (e) {
            console.error('Lỗi tải DB:', e);
            loadAddressFromLocalStorage();
          }
        })();
      } else {
        loadAddressFromLocalStorage();
      }
    } else if (activeTab === 'in-phieu-bh') {
      const storeName = currentStoreId !== 'ALL' ? currentStoreId : '';
      if (storeName) {
        (async () => {
          try {
            const { data, error } = await supabase
              .from('store')
              .select('in_phieu_bh_data')
              .eq('id', normalizeStoreId(storeName))
              .maybeSingle();
            if (error) {
              console.error('Lỗi khi tải dữ liệu in-phieu-bh từ DB:', error);
              loadPhieuBhFromLocalStorage();
              return;
            }
            if (data && data.in_phieu_bh_data) {
              try {
                const parsed = typeof data.in_phieu_bh_data === 'string'
                  ? JSON.parse(data.in_phieu_bh_data)
                  : data.in_phieu_bh_data;
                setPhieuBhData(parsed || DEFAULT_PHIEU_BH);
                safeLocalStorageSet(STORAGE_KEYS.STICKER_PHIEU_BH_DATA, JSON.stringify(parsed));
              } catch (e) {
                console.error('Error parsing DB phieu_bh data:', e);
              }
            } else {
              loadPhieuBhFromLocalStorage();
            }
          } catch (e) {
            console.error('Lỗi tải DB:', e);
            loadPhieuBhFromLocalStorage();
          }
        })();
      } else {
        loadPhieuBhFromLocalStorage();
      }
    } else if (activeTab === 'sticker-event-dmx') {
      const storeName = currentStoreId !== 'ALL' ? currentStoreId : '';
      if (storeName) {
        (async () => {
          try {
            const { data, error } = await supabase
              .from('store')
              .select('sticker_ce_inventory_data')
              .eq('id', normalizeStoreId(storeName))
              .maybeSingle();
            if (error) {
              console.error('Lỗi khi tải dữ liệu tồn kho từ DB:', error);
              return;
            }
            if (data && data.sticker_ce_inventory_data) {
              try {
                const parsed = typeof data.sticker_ce_inventory_data === 'string'
                  ? JSON.parse(data.sticker_ce_inventory_data)
                  : data.sticker_ce_inventory_data;
                if (Array.isArray(parsed)) {
                  setInventoryData(parsed);
                }
              } catch (e) {
                console.error('Error parsing DB inventory data:', e);
              }
            } else {
              setInventoryData([]);
            }
          } catch (e) {
            console.error('Lỗi tải DB:', e);
          }
        })();
      } else {
        setInventoryData([]);
      }
    }
  }, [activeTab, currentStoreId, configuredStoreName]);

  const fetchInventoryData = async () => {
    // Disabled database fetching as per user request
    return;
  };

  const fetchPriceData = async () => {
    // Disabled database fetching as per user request
    return;
  };

  const combinedPriceData = React.useMemo(() => {
    const inventoryMap = new Map<string, { nganhHang: string, nhomHang: string, qty: number }>();
    const scannedCodesMap = new Map<string, string>();
    const scannedCodesSet = new Set<string>();

    if (inventoryData && inventoryData.length > 0) {
      if (typeof inventoryData[0] === 'string') {
        // Array of scanned barcodes/QR codes from phone
        inventoryData.forEach((code: any) => {
          if (code) {
            const cleanCode = String(code).trim();
            const prefix = cleanCode.split('-')[0].trim();
            scannedCodesSet.add(prefix);
            scannedCodesMap.set(prefix, cleanCode);
            
            const existing = inventoryMap.get(prefix);
            inventoryMap.set(prefix, {
              nganhHang: '',
              nhomHang: '',
              qty: (existing?.qty || 0) + 1
            });
          }
        });
      } else if (Array.isArray(inventoryData[0])) {
        // Excel file data
        let headerRowIdx = -1;
        for (let i = 0; i < Math.min(20, inventoryData.length); i++) {
          const row: any = inventoryData[i];
          if (!row || !Array.isArray(row)) continue;
          const rowStr = row.join(' ').toLowerCase();
          if (rowStr.includes('mã sản phẩm') || rowStr.includes('tên sản phẩm') || rowStr.includes('mã hàng')) {
            headerRowIdx = i;
            break;
          }
        }

        if (headerRowIdx !== -1) {
          const cleanH = (str: any) => {
            return String(str || '')
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .replace(/đ/g, 'd')
              .replace(/[^a-z0-9]/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
          };

          const headerRow = inventoryData[headerRowIdx].map((h: any) => String(h || '').toLowerCase().trim());
          const normHeaderRow = headerRow.map(h => cleanH(h));

          let maSpIdx = normHeaderRow.findIndex(h => 
            h === 'ma san pham' || h === 'ma sp' || h === 'ma hang' || 
            h === 'masp' || h === 'ma' || h.includes('ma san pham') || 
            h.includes('ma sp') || h.includes('ma hang')
          );
          if (maSpIdx === -1) {
            if (activeTab === 'sticker-event-dmx') {
              maSpIdx = 2; // Column C fallback
            } else if (activeTab === 'all-sticker' || activeTab === 'sticker-event') {
              const hasColAK = inventoryData.some(r => r && Array.isArray(r) && r.length > 36 && String(r[36] || '').trim() !== '');
              maSpIdx = hasColAK ? 36 : 6;
            }
          }

          const nganhHangIdx = headerRow.findIndex((h: string) => h === 'ngành hàng' || cleanH(h) === 'nganh hang');
          const nhomHangIdx = headerRow.findIndex((h: string) => h === 'nhóm hàng' || cleanH(h) === 'nhom hang');
          // Fallback for EVENT DMX: Col D (index 3) = Ngành hàng, Col E (index 4) = Nhóm hàng
          const effectiveNganhHangIdx = nganhHangIdx !== -1 ? nganhHangIdx : (activeTab === 'sticker-event-dmx' ? 3 : -1);
          const effectiveNhomHangIdx = nhomHangIdx !== -1 ? nhomHangIdx : (activeTab === 'sticker-event-dmx' ? 4 : -1);
          const qrIdx = headerRow.findIndex((h: string) => h.includes('qr') || h.includes('quét') || h.includes('điện thoại'));

          // Tìm cột Tồn Kho thông minh:
          const isExcludedCol = (h: string) => {
            return h.includes('ma kho') || h.includes('ten kho') || 
                   h.includes('kho nhan') || h.includes('kho xuat') || 
                   h.includes('kho nhap') || h.includes('kho chuyen') ||
                   h === 'kho' || h === 'kho hang' ||
                   h.includes('ton dau') || h.includes('dau ky') ||
                   h.includes('ban') || h.includes('xuat') || h.includes('nhap') || 
                   h.includes('chuyen') || h.includes('dat') || h.includes('order') || 
                   h.includes('huy') || h.includes('hong') || h.includes('loi') || 
                   h.includes('gia') || h.includes('tien') || h.includes('don gia') || 
                   h.includes('don vi') || h === 'dvt' || h === 'don vi tinh';
          };

          // Ưu tiên 1: Tên chính xác cột tồn kho / tồn cuối / sl tồn
          const primaryStockTerms = [
            'ton cuoi', 'ton cuoi ky', 'ton kho', 'sl ton', 'so luong ton', 
            'ton thuc te', 'ton kha dung', 'ton hien tai', 'ton st', 'ton dmx', 'ton'
          ];
          let tonKhoIdx = normHeaderRow.findIndex(h => {
            if (isExcludedCol(h)) return false;
            return primaryStockTerms.some(term => h === term || h.startsWith(term + ' ') || h.endsWith(' ' + term));
          });

          // Ưu tiên 2: Chứa từ khóa 'ton' (không dính mã kho, tồn đầu...)
          if (tonKhoIdx === -1) {
            tonKhoIdx = normHeaderRow.findIndex(h => {
              if (isExcludedCol(h)) return false;
              return h.includes('ton');
            });
          }

          // Ưu tiên 3: Các cột số lượng chung (loại trừ các cột bán, xuất, nhập, giá...)
          if (tonKhoIdx === -1) {
            const genericQtyTerms = ['so luong', 'soluong', 'sl', 'qty', 'quantity', 'stock'];
            tonKhoIdx = normHeaderRow.findIndex(h => {
              if (isExcludedCol(h)) return false;
              return genericQtyTerms.some(term => h === term || h.startsWith(term + ' '));
            });
          }

          if (maSpIdx !== -1) {
            for (let i = headerRowIdx + 1; i < inventoryData.length; i++) {
              const row = inventoryData[i];
              if (!row || !Array.isArray(row)) continue;
              const maSp = String(row[maSpIdx] || '').trim();
              if (maSp) {
                const qrVal = qrIdx !== -1 ? String(row[qrIdx] || '').trim() : '';
                
                let tonKhoVal = 0;
                // 1. Ưu tiên hàng đầu: Lấy từ cột tìm được theo header
                if (tonKhoIdx !== -1 && row[tonKhoIdx] !== undefined && row[tonKhoIdx] !== null && String(row[tonKhoIdx]).trim() !== '') {
                  tonKhoVal = parseInt(String(row[tonKhoIdx]).replace(/\./g, '').replace(/,/g, '').trim()) || 0;
                }

                // 2. Fallback cho tab EVENT DMX nếu tonKhoIdx không tìm thấy hoặc giá trị tại cột đó = 0:
                if (tonKhoVal === 0 && activeTab === 'sticker-event-dmx') {
                  // Thử cột J (index 9)
                  const col9Val = parseInt(String(row[9] || '').replace(/\./g, '').replace(/,/g, '').trim()) || 0;
                  if (col9Val > 0) {
                    tonKhoVal = col9Val;
                  } else {
                    // Thử các cột thông dụng khác trong báo cáo tồn MWG
                    for (const cIdx of [7, 8, 6, 10, 5]) {
                      const parsedVal = parseInt(String(row[cIdx] || '').replace(/\./g, '').replace(/,/g, '').trim()) || 0;
                      if (parsedVal > 0) {
                        tonKhoVal = parsedVal;
                        break;
                      }
                    }
                  }
                } else if (tonKhoVal === 0 && tonKhoIdx === -1 && activeTab !== 'sticker-event-dmx') {
                  tonKhoVal = 1;
                }

                const existing = inventoryMap.get(maSp);
                
                inventoryMap.set(maSp, {
                  nganhHang: effectiveNganhHangIdx !== -1 ? String(row[effectiveNganhHangIdx] || '').trim() : '',
                  nhomHang: effectiveNhomHangIdx !== -1 ? String(row[effectiveNhomHangIdx] || '').trim() : '',
                  qty: (existing?.qty || 0) + tonKhoVal
                });
                if (qrVal) {
                  scannedCodesSet.add(maSp);
                  scannedCodesMap.set(maSp, qrVal);
                }
              }
            }
          }
        }
      } else {
        // Array of objects from database
        inventoryData.forEach((item: any) => {
          if (item.ma_san_pham) {
            const existing = inventoryMap.get(item.ma_san_pham);
            const rawQty = item.ton_kho ?? item.tonKho ?? item.so_luong_ton ?? item.so_luong ?? item.soluong ?? item.qty ?? item.quantity;
            const itemQty = rawQty !== undefined && rawQty !== null && !isNaN(Number(rawQty)) ? Number(rawQty) : 1;
            inventoryMap.set(item.ma_san_pham, {
              nganhHang: item.nganh_hang || '',
              nhomHang: item.nhom_hang || '',
              qty: (existing?.qty || 0) + itemQty
            });
            const qrVal = item.qr_data || item.qrData || item.scanned_code;
            if (qrVal) {
              scannedCodesSet.add(item.ma_san_pham);
              scannedCodesMap.set(item.ma_san_pham, qrVal);
            }
          }
        });
      }
    }

    return priceData.map(item => {
      const productCode = item.maSanPham || item.productCode || (item.name || '').split(' - ')[0].trim();
      const invInfo = inventoryMap.get(productCode);
      const inStock = scannedCodesSet.has(productCode) || !!invInfo;
      const qrData = scannedCodesMap.get(productCode) || '';
      return {
        ...item,
        inStock,
        qrData,
        nganhHang: invInfo?.nganhHang || item.nganhHang || '',
        nhomHang: invInfo?.nhomHang || item.nhomHang || '',
        tonKho: invInfo?.qty || 0
      };
    });
  }, [priceData, inventoryData]);

  const filteredPriceData = React.useMemo(() => {
    let result = combinedPriceData.filter(item => {
      const matchNganh = !filters.nganhHang || item.nganhHang === filters.nganhHang;
      const matchNhom = !filters.nhomHang || item.nhomHang === filters.nhomHang;
      const matchInv = !filters.onlyInventory || (item.tonKho !== undefined && item.tonKho > 0);
      const matchQr = !filters.selectedQrs || (item.qrData ? filters.selectedQrs.includes(item.qrData) : filters.selectedQrs.includes('(Trống)'));
      const matchName = !filters.tenSanPham || 
        (item.name && item.name.toLowerCase().includes(filters.tenSanPham.toLowerCase())) || 
        (item.maSanPham && item.maSanPham.toLowerCase().includes(filters.tenSanPham.toLowerCase()));
      return matchNganh && matchNhom && matchInv && matchQr && matchName;
    });

    if (filters.sortOrder === 'asc') {
      result = [...result].sort((a, b) => Number(a.discountPrice || 0) - Number(b.discountPrice || 0));
    } else if (filters.sortOrder === 'desc') {
      result = [...result].sort((a, b) => Number(b.discountPrice || 0) - Number(a.discountPrice || 0));
    }

    return result;
  }, [combinedPriceData, filters]);

  const totalTablePages = Math.ceil(filteredPriceData.length / tablePageSize) || 1;

  const pagedPriceData = React.useMemo(() => {
    if (tablePageSize >= 99999) {
      return filteredPriceData.map((item, idx) => ({ item, globalIndex: idx }));
    }
    const start = (tableCurrentPage - 1) * tablePageSize;
    return filteredPriceData.slice(start, start + tablePageSize).map((item, localIdx) => ({
      item,
      globalIndex: start + localIdx
    }));
  }, [filteredPriceData, tableCurrentPage, tablePageSize]);

  useEffect(() => {
    setTableCurrentPage(1);
  }, [activeTab, filters, tenSanPhamInput]);

  const uniqueNganhHang = React.useMemo(() => {
    const set = new Set<string>();
    combinedPriceData.forEach(item => {
      if (item.nganhHang) set.add(item.nganhHang);
    });
    return Array.from(set).sort();
  }, [combinedPriceData]);

  const uniqueNhomHang = React.useMemo(() => {
    const set = new Set<string>();
    combinedPriceData.forEach(item => {
      if (item.nhomHang && (!filters.nganhHang || item.nganhHang === filters.nganhHang)) {
        set.add(item.nhomHang);
      }
    });
    return Array.from(set).sort();
  }, [combinedPriceData, filters.nganhHang]);

  const uniqueQrs = React.useMemo(() => {
    const set = new Set<string>();
    let hasEmpty = false;
    combinedPriceData.forEach(item => {
      if (item.qrData) {
        set.add(item.qrData);
      } else {
        hasEmpty = true;
      }
    });
    const arr = Array.from(set).sort();
    if (hasEmpty) {
      arr.push('(Trống)');
    }
    return arr;
  }, [combinedPriceData]);

  React.useEffect(() => {
    const initialQuantities: Record<number, number> = {};
    const selected: number[] = [];
    filteredPriceData.forEach((item, index) => {
      if (activeTab === 'sticker-event-dmx' && filters.onlyInventory) {
        const qty = item.tonKho !== undefined ? Math.max(0, item.tonKho) : 0;
        initialQuantities[index] = qty;
        if (qty > 0) {
          selected.push(index);
        }
      } else {
        initialQuantities[index] = 1;
        selected.push(index);
      }
    });
    setPrintQuantities(initialQuantities);
    setSelectedIndices(selected);
  }, [filteredPriceData, activeTab, filters.onlyInventory]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allIndices = filteredPriceData.map((_, index) => index);
      setSelectedIndices(allIndices);
      const newQuantities = { ...printQuantities };
      allIndices.forEach(index => {
        if (!newQuantities[index] || newQuantities[index] === 0) {
          if (activeTab === 'sticker-event-dmx' && filters.onlyInventory) {
            newQuantities[index] = filteredPriceData[index]?.tonKho || 1;
          } else {
            newQuantities[index] = 1;
          }
        }
      });
      setPrintQuantities(newQuantities);
    } else {
      setSelectedIndices([]);
    }
  };

  const handleSelectRow = (index: number) => {
    setSelectedIndices(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        if (!printQuantities[index] || printQuantities[index] === 0) {
          const defaultQty = (activeTab === 'sticker-event-dmx' && filters.onlyInventory)
            ? (filteredPriceData[index]?.tonKho || 1)
            : 1;
          setPrintQuantities(prevQ => ({ ...prevQ, [index]: defaultQty }));
        }
        return [...prev, index];
      }
    });
  };

  const handleQuantityChange = (index: number, qty: number) => {
    const newQty = Math.max(0, qty);
    setPrintQuantities(prev => ({
      ...prev,
      [index]: newQty
    }));
    
    if (newQty > 0) {
      if (!selectedIndices.includes(index)) {
        setSelectedIndices(prev => [...prev, index]);
      }
    } else {
      setSelectedIndices(prev => prev.filter(i => i !== index));
    }
  };

  const handleSetPrintQtyToInventoryAll = () => {
    const newQuantities = { ...printQuantities };
    const newSelected = [...selectedIndices];
    
    filteredPriceData.forEach((item, index) => {
      const qty = item.tonKho || 0;
      newQuantities[index] = qty;
      if (qty > 0) {
        if (!newSelected.includes(index)) {
          newSelected.push(index);
        }
      } else {
        const selIdx = newSelected.indexOf(index);
        if (selIdx !== -1) {
          newSelected.splice(selIdx, 1);
        }
      }
    });
    
    setPrintQuantities(newQuantities);
    setSelectedIndices(newSelected);
    showNotification(`Đã đặt số lượng in theo tồn kho cho ${filteredPriceData.length} sản phẩm hiển thị!`, 'success');
  };

  const handleAddToCart = (item: any, quantityToPrint: number) => {
    const qty = Math.max(1, quantityToPrint || 1);
    const code = item.maSanPham || item.productCode || (item.name || '').split(' - ')[0].trim();
    const currentCart = cartItemsRef.current || cartItems;
    const existingIdx = currentCart.findIndex(p => (p.maSanPham || p.productCode) === code);
    let updated: EventDmxCartItem[];
    if (existingIdx !== -1) {
      updated = [...currentCart];
      updated[existingIdx] = {
        ...updated[existingIdx],
        quantity: updated[existingIdx].quantity + qty,
        tonKho: item.tonKho !== undefined ? item.tonKho : updated[existingIdx].tonKho,
        discountPrice: item.discountPrice || updated[existingIdx].discountPrice,
        originalPrice: item.originalPrice || updated[existingIdx].originalPrice,
      };
      saveEventCartToDb(updated, `Đã tăng số lượng "${item.name}" trong giỏ in (+${qty} tem)!`);
    } else {
      const newItem: EventDmxCartItem = {
        id: code || `${Date.now()}_${Math.random()}`,
        maSanPham: code,
        productCode: item.productCode || code,
        name: item.name,
        tonKho: item.tonKho || 0,
        originalPrice: item.originalPrice || '',
        discountPrice: item.discountPrice || '',
        nganhHang: item.nganhHang || '',
        nhomHang: item.nhomHang || '',
        qrData: item.qrData || '',
        quantity: qty,
        addedAt: new Date().toISOString()
      };
      updated = [...currentCart, newItem];
      saveEventCartToDb(updated, `Đã thêm "${item.name}" vào giỏ in (${qty} tem)!`);
    }
  };

  const handleAddSelectedToCart = () => {
    if (selectedIndices.length === 0) {
      showNotification('Vui lòng tick chọn ít nhất 1 sản phẩm để thêm vào giỏ in!', 'error');
      return;
    }
    let count = 0;
    const currentCart = cartItemsRef.current || cartItems;
    const map = new Map<string, EventDmxCartItem>();
    currentCart.forEach(p => map.set(p.maSanPham || p.productCode || p.id, { ...p }));

    selectedIndices.forEach(idx => {
      const item = filteredPriceData[idx];
      if (!item) return;
      const code = item.maSanPham || item.productCode || (item.name || '').split(' - ')[0].trim();
      const qty = Math.max(1, printQuantities[idx] || 1);
      if (map.has(code)) {
        const exist = map.get(code)!;
        exist.quantity = exist.quantity + qty;
        exist.tonKho = item.tonKho !== undefined ? item.tonKho : exist.tonKho;
        exist.discountPrice = item.discountPrice || exist.discountPrice;
        exist.originalPrice = item.originalPrice || exist.originalPrice;
      } else {
        map.set(code, {
          id: code || `${Date.now()}_${Math.random()}`,
          maSanPham: code,
          productCode: item.productCode || code,
          name: item.name,
          tonKho: item.tonKho || 0,
          originalPrice: item.originalPrice || '',
          discountPrice: item.discountPrice || '',
          nganhHang: item.nganhHang || '',
          nhomHang: item.nhomHang || '',
          qrData: item.qrData || '',
          quantity: qty,
          addedAt: new Date().toISOString()
        });
      }
      count++;
    });
    const updated = Array.from(map.values());
    saveEventCartToDb(updated, `Đã thêm ${count} sản phẩm đã chọn vào giỏ hàng in!`);
  };

  const handleUpdateCartItemQty = (id: string, newQty: number) => {
    const qty = Math.max(1, newQty);
    const currentCart = cartItemsRef.current || cartItems;
    const updated = currentCart.map(p => (p.id === id || p.maSanPham === id) ? { ...p, quantity: qty } : p);
    saveEventCartToDb(updated);
  };

  const [bulkCartQty, setBulkCartQty] = useState<string>('1');
  const [bulkPosmCartQty, setBulkPosmCartQty] = useState<string>('1');

  // Đặt nhanh số lượng in cho toàn bộ sản phẩm trong Giỏ In EVENT ĐMX
  const handleSetAllCartQty = (qty: number) => {
    const currentCart = cartItemsRef.current || cartItems;
    if (currentCart.length === 0) return;
    const targetQty = Math.max(1, qty);
    const updated = currentCart.map(p => ({ ...p, quantity: targetQty }));
    saveEventCartToDb(updated, `Đã đặt số lượng in của tất cả ${currentCart.length} sản phẩm thành ${targetQty} tem!`);
  };

  // Đặt số lượng in theo Tồn kho cho toàn bộ sản phẩm trong Giỏ In EVENT ĐMX
  const handleSetAllCartQtyByTonKho = () => {
    const currentCart = cartItemsRef.current || cartItems;
    if (currentCart.length === 0) return;
    const updated = currentCart.map(p => ({
      ...p,
      quantity: Math.max(1, Number(p.tonKho) || 1)
    }));
    saveEventCartToDb(updated, `Đã đặt số lượng in theo tồn kho cho tất cả ${currentCart.length} sản phẩm trong giỏ!`);
  };

  // Đặt nhanh số lượng in cho toàn bộ sản phẩm trong Giỏ In POSM ALL SP
  const handleSetAllPosmCartQty = (qty: number) => {
    const currentCart = posmCartItemsRef.current || posmCartItems;
    if (currentCart.length === 0) return;
    const targetQty = Math.max(1, qty);
    const updated = currentCart.map(item => ({ ...item, quantity: targetQty }));
    savePosmCartToDb(updated);
    showNotification(`Đã đặt số lượng in của tất cả ${currentCart.length} sản phẩm POSM thành ${targetQty} tem!`, 'success');
  };

  // Đặt số lượng in theo Tồn kho cho toàn bộ sản phẩm trong Giỏ In POSM ALL SP
  const handleSetAllPosmCartQtyByTonKho = () => {
    const currentCart = posmCartItemsRef.current || posmCartItems;
    if (currentCart.length === 0) return;
    const updated = currentCart.map(item => ({
      ...item,
      quantity: Math.max(1, Number(item.tonKho) || 1)
    }));
    savePosmCartToDb(updated);
    showNotification(`Đã đặt số lượng in theo tồn kho cho tất cả ${currentCart.length} sản phẩm POSM!`, 'success');
  };

  const handleRemoveCartItem = (id: string) => {
    const currentCart = cartItemsRef.current || cartItems;
    const updated = currentCart.filter(p => p.id !== id && p.maSanPham !== id);
    saveEventCartToDb(updated, 'Đã xóa sản phẩm khỏi giỏ in!');
  };

  const handleClearCart = () => {
    const currentCart = cartItemsRef.current || cartItems;
    if (currentCart.length === 0) return;
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ sản phẩm trong giỏ hàng in không?')) {
      saveEventCartToDb([], 'Đã xóa sạch giỏ hàng in!');
    }
  };

  const handlePrintFromCart = (layout: string) => {
    if (cartItems.length === 0) {
      showNotification('Giỏ hàng in đang trống, vui lòng thêm sản phẩm vào giỏ trước khi in!', 'error');
      return;
    }
    setPrintSource('cart');
    setPrintConfig({ style: 'classic', layout, showPromoLabel: showEventPromoLabel });
    setIsCartModalOpen(false);
    setIsPrintModalOpen(true);
  };

  const totalStickersToPrint = React.useMemo(() => {
    return selectedIndices.reduce((sum, index) => sum + (printQuantities[index] || 0), 0);
  }, [selectedIndices, printQuantities]);

  const parseCSV = (text: string): string[][] => {
    const result: string[][] = [];
    let row: string[] = [];
    let entry = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (inQuotes) {
        if (char === '"') {
          if (nextChar === '"') {
            entry += '"';
            i++; // Skip next quote
          } else {
            inQuotes = false;
          }
        } else {
          entry += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          row.push(entry);
          entry = '';
        } else if (char === '\r' || char === '\n') {
          row.push(entry);
          entry = '';
          if (row.length > 0 || char === '\n') {
            result.push(row);
            row = [];
          }
          if (char === '\r' && nextChar === '\n') {
            i++; // Skip \n
          }
        } else {
          entry += char;
        }
      }
    }
    if (entry || row.length > 0) {
      row.push(entry);
      result.push(row);
    }
    return result;
  };

  const handleSyncGoogleSheet = async () => {
    const currentUsername = userProfile?.username;
    if (currentUsername && currentUsername !== '43751') {
      showNotification('Chỉ duy nhất Quản trị viên 43751 mới có quyền thực hiện đồng bộ Google Sheet!', 'error');
      return;
    }

    setIsSyncing(true);
    try {
      const csvUrl = activeTab === 'sticker-gvgs'
        ? 'https://docs.google.com/spreadsheets/d/16hKL7GnR6XdRJsb-lRfbSF5EOVzm_A82gVNDxhbF_8Q/export?format=csv'
        : 'https://docs.google.com/spreadsheets/d/13MDK0KEgRnTzBP6zpIv02FtaJo-nGzq9TvY4rQPzb3o/export?format=csv';

      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error('Không thể tải file từ Google Sheet. Hãy kiểm tra lại kết nối mạng hoặc quyền chia sẻ của link.');
      }
      
      const csvText = await response.text();
      const rows = parseCSV(csvText);
      if (rows.length < 2) {
        throw new Error('Dữ liệu từ Google Sheet rỗng hoặc không đúng định dạng.');
      }
      
      const headerRow = rows[0].map(h => h.trim().toLowerCase());
      
      // Find indexes
      const nganhHangIdx = headerRow.findIndex(h => h.includes('ngành hàng'));
      const nhomHangIdx = headerRow.findIndex(h => h.includes('nhóm hàng'));
      const codeIdx = headerRow.findIndex(h => h.includes('code sản phẩm') || h.includes('mã sản phẩm') || h.includes('mã sp') || h.includes('mã hàng'));
      const tenIdx = headerRow.findIndex(h => h.includes('tên sản phẩm') || h.includes('tên sp') || h.includes('tên hàng'));
      const giaNiemYetIdx = headerRow.findIndex(h => h.includes('giá niêm yết') || h.includes('giá bán ny') || h.includes('giá gốc') || h.includes('giá ny'));
      let giaKmIdx = headerRow.findIndex(h => h.includes('giá km gvgs') || h.includes('gvgs') || h.includes('giá km st event') || h.includes('st event'));
      if (giaKmIdx === -1) {
        giaKmIdx = headerRow.findIndex(h => h.includes('giá km') || h.includes('giá giảm') || h.includes('giá sau giảm'));
      }
      
      if (codeIdx === -1 || tenIdx === -1 || giaNiemYetIdx === -1 || giaKmIdx === -1) {
        throw new Error('Cấu trúc cột trong Google Sheet không khớp (Cần có cột: Mã sản phẩm, Tên sản phẩm, Giá niêm yết/Giá gốc, Giá KM).');
      }
      
      const parsedData: any[] = [];
      
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) continue;
        if (row.length <= Math.max(codeIdx, tenIdx, giaNiemYetIdx, giaKmIdx)) continue;
        
        const maSp = row[codeIdx]?.trim();
        const tenSp = row[tenIdx]?.trim();
        
        if (!maSp || !tenSp) continue;
        
        const cleanPrice = (valStr: string) => {
          if (!valStr) return 0;
          return parseInt(String(valStr).replace(/\./g, '').replace(/,/g, '').replace(/đ/g, '').trim(), 10) || 0;
        };
        
        const originalPrice = cleanPrice(row[giaNiemYetIdx]);
        const discountPrice = cleanPrice(row[giaKmIdx]);
        
        parsedData.push({
          maSanPham: maSp,
          productCode: maSp,
          name: tenSp,
          originalPrice,
          discountPrice,
          nganhHang: nganhHangIdx !== -1 && row[nganhHangIdx]?.trim() ? row[nganhHangIdx]?.trim() : (activeTab === 'sticker-gvgs' ? 'GIỜ VÀNG GIÁ SỐC' : ''),
          nhomHang: nhomHangIdx !== -1 ? row[nhomHangIdx]?.trim() : ''
        });
      }
      
      if (parsedData.length === 0) {
        throw new Error('Không phân tích được sản phẩm nào hợp lệ từ Google Sheet.');
      }
      
      // Update local states
      setPriceData(parsedData);
      const timestampString = new Date().toLocaleString('vi-VN');
      setLastUpdatePrice(timestampString);
      
      // Save locally to localStorage
      const keys = getStorageKeysForTab(activeTab);
      const currentUsername = userProfile?.username || '43751';
      safeLocalStorageSet(keys.price, JSON.stringify({
        data: parsedData,
        timestamp: new Date().toISOString(),
        updated_by: currentUsername
      }));
      setUpdatedBy(currentUsername);
      
      if (activeTab === 'sticker-event-dmx' || activeTab === 'sticker-gvgs') {
        const docId = activeTab === 'sticker-gvgs' ? 'GVGS_GLOBAL' : 'EVENT_DMX_GLOBAL';
        const docTitle = activeTab === 'sticker-gvgs' ? 'Cấu hình GVGS toàn hệ thống' : 'Cấu hình EVENT ĐMX toàn hệ thống';

        // Save to Firebase (store table in database) -> document docId
        const record = {
          id: docId,
          ten_sieu_thi: docTitle,
          warehouse_code: 'GLOBAL',
          sticker_ce_price_data: JSON.stringify(parsedData),
          updated_by: currentUsername,
          updated_at: new Date().toISOString()
        };
        
        const { error: dbError } = await supabase
          .from('store')
          .upsert(record, { onConflict: 'id' });
          
        if (dbError) {
          console.error('Lỗi khi lưu dữ liệu lên Firebase:', dbError);
          showNotification('Đồng bộ thành công cục bộ nhưng không thể lưu lên Firebase!', 'error');
        } else {
          showNotification(`Đồng bộ thành công ${parsedData.length} sản phẩm ${activeTab === 'sticker-gvgs' ? 'GVGS ' : ''}từ Google Sheet và đã lưu lên Firebase cho tất cả người dùng!`, 'success');
        }
      } else {
        showNotification(`Đồng bộ thành công ${parsedData.length} sản phẩm từ Google Sheet!`, 'success');
      }
      
    } catch (err: any) {
      console.error(err);
      showNotification(err.message || 'Lỗi khi đồng bộ Google Sheet', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  const inventoryInputRef = useRef<HTMLInputElement>(null);
  const priceInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement> | File, type: 'inventory' | 'price', shouldAppend: boolean = false) => {
    const file = e instanceof File ? e : e.target.files?.[0];
    if (!file) return;

    // Luôn reset input value để người dùng có thể chọn lại cùng 1 file
    if (e && !(e instanceof File) && e.target) {
      try { e.target.value = ''; } catch (_) {}
    }
    if (priceInputRef.current) priceInputRef.current.value = '';
    if (inventoryInputRef.current) inventoryInputRef.current.value = '';

    if (type === 'inventory') {
      setInventoryFile(file);
    }

    const reader = new FileReader();
    reader.onerror = (evt) => {
      console.error('Lỗi FileReader:', evt);
      showNotification('Không thể đọc file từ thiết bị của bạn!', 'error');
    };

    reader.onload = async (evt) => {
      try {
        const dataBuffer = evt.target?.result as ArrayBuffer;
        if (!dataBuffer || dataBuffer.byteLength === 0) {
          showNotification('File được chọn bị rỗng hoặc không có dữ liệu!', 'error');
          return;
        }

        const xlsxLib: any = (typeof XLSX !== 'undefined' ? XLSX : null) || (typeof window !== 'undefined' ? (window as any).XLSX : null);
        if (!xlsxLib) {
          showNotification('Trình duyệt chưa nạp xong thư viện Excel, vui lòng tải lại trang (Ctrl+F5 / Cmd+Shift+R)!', 'error');
          return;
        }

        // Đọc workbook với đa cơ chế fallback (ArrayBuffer -> Uint8Array -> Binary latin1 -> UTF-8/HTML/CSV -> UTF-16LE)
        // Lưu ý: Không dùng cellDates: true vì sẽ throw ngoại lệ khi gặp định dạng ngày không chuẩn trong file xuất từ ERP
        let wb: any = null;
        let lastReadError: any = null;

        // 1. ArrayBuffer trực tiếp (chuẩn XLSX/XLS)
        try {
          wb = xlsxLib.read(dataBuffer, { type: 'array' });
        } catch (e1) {
          lastReadError = e1;
        }

        // 2. Uint8Array (dành cho một số trình duyệt / WebView)
        if (!wb || !wb.SheetNames || wb.SheetNames.length === 0) {
          try {
            wb = xlsxLib.read(new Uint8Array(dataBuffer), { type: 'array' });
          } catch (e2) {
            if (!lastReadError) lastReadError = e2;
          }
        }

        // 3. Binary string qua latin1 decode (chuẩn SheetJS cho binary stream, OLE2, BIFF)
        if (!wb || !wb.SheetNames || wb.SheetNames.length === 0) {
          try {
            const binary = new TextDecoder('latin1').decode(dataBuffer);
            wb = xlsxLib.read(binary, { type: 'binary' });
          } catch (e3) {
            if (!lastReadError) lastReadError = e3;
          }
        }

        // 4. UTF-8 text (HTML Table hoặc CSV xuất từ ERP đổi đuôi .xlsx)
        if (!wb || !wb.SheetNames || wb.SheetNames.length === 0) {
          try {
            const textUtf8 = new TextDecoder('utf-8').decode(dataBuffer);
            wb = xlsxLib.read(textUtf8, { type: 'string' });
          } catch (e4) {
            if (!lastReadError) lastReadError = e4;
          }
        }

        // 5. UTF-16LE text (Unicode TSV / text export)
        if (!wb || !wb.SheetNames || wb.SheetNames.length === 0) {
          try {
            const textUtf16 = new TextDecoder('utf-16le').decode(dataBuffer);
            wb = xlsxLib.read(textUtf16, { type: 'string' });
          } catch (e5) {
            if (!lastReadError) lastReadError = e5;
          }
        }

        if (!wb || !wb.SheetNames || wb.SheetNames.length === 0) {
          const detail = lastReadError?.message || 'Không thể giải mã dữ liệu';
          showNotification(`Không thể mở file Excel: ${detail}`, 'error');
          return;
        }

        // Lấy dữ liệu từ Sheet
        let bestData: any[][] = [];
        let maxValidRows = 0;

        if (wb.SheetNames.length === 1) {
          const firstSheet = wb.Sheets[wb.SheetNames[0]];
          if (firstSheet) {
            bestData = (xlsxLib.utils.sheet_to_json(firstSheet, { header: 1, range: 0, defval: '' }) as any[][]) || [];
          }
        } else {
          for (const sName of wb.SheetNames) {
            try {
              const sheet = wb.Sheets[sName];
              if (!sheet) continue;
              const sheetRows = xlsxLib.utils.sheet_to_json(sheet, { header: 1, range: 0, defval: '' }) as any[][];
              if (!sheetRows || !Array.isArray(sheetRows) || sheetRows.length === 0) continue;
              
              const validRows = sheetRows.filter(r => 
                r && Array.isArray(r) && r.slice(0, 50).some(c => c !== undefined && c !== null && String(c).trim() !== '')
              ).length;

              if (validRows > maxValidRows) {
                maxValidRows = validRows;
                bestData = sheetRows;
              }
            } catch (sErr) {
              console.warn(`Lỗi đọc sheet ${sName}:`, sErr);
            }
          }

          if (!bestData || bestData.length === 0) {
            const firstSheet = wb.Sheets[wb.SheetNames[0]];
            if (firstSheet) {
              bestData = (xlsxLib.utils.sheet_to_json(firstSheet, { header: 1, range: 0, defval: '' }) as any[][]) || [];
            }
          }
        }

        const data = bestData;

        if (!data || data.length === 0) {
          showNotification('File Excel không có dữ liệu dòng nào!', 'error');
          return;
        }

        if (type === 'inventory') {
        const keys = getStorageKeysForTab(activeTab);
        setInventoryData(data);
        const timestamp = new Date().toISOString();
        setLastUpdateInventory(new Date(timestamp).toLocaleString('vi-VN'));
        safeLocalStorageSet(keys.inventory, JSON.stringify({
          data,
          timestamp
        }));

        if (activeTab === 'sticker-event-dmx') {
          const storeName = currentStoreId !== 'ALL' ? currentStoreId : '';
          if (!storeName) {
            showNotification('Vui lòng chọn siêu thị cụ thể trước khi tải tồn kho!', 'error');
            return;
          }
          const normalizedId = normalizeStoreId(storeName);
          const cleanStoreCode = maKho.replace(/^0+/, '');
          
          // Upsert to create if not exists, update if exists
          const { error: updateErr } = await supabase
            .from('store')
            .upsert({ 
              id: normalizedId,
              ten_sieu_thi: storeName,
              warehouse_code: cleanStoreCode,
              sticker_ce_inventory_data: JSON.stringify(data)
            }, { onConflict: 'id' });
            
          if (updateErr) {
            console.error('Lỗi khi lưu tồn kho lên Firebase:', updateErr);
            showNotification('Lỗi khi lưu tồn kho lên Firebase!', 'error');
          } else {
            showNotification(`Đã tải tồn kho và đồng bộ Firebase cho ${storeName}!`, 'success');
          }
        } else {
          showNotification('Đã tải và lưu tạm file Tồn kho!', 'success');
          
          // Tự động xuất file Excel (Cột AK cho tab EVENT, Cột G cho các tab khác)
          try {
            const originalName = file.name.substring(0, file.name.lastIndexOf('.')) || 'Du_Lieu';
            const isEventTab = activeTab === 'all-sticker' || activeTab === 'sticker-event';
            const targetColIdx = isEventTab ? 36 : 6; // Tab EVENT: Cột AK (index 36), Tab khác: Cột G (index 6)
            const targetColName = isEventTab ? 'AK' : 'G';

            const exportData = data.map((row) => {
              const value = row && row.length > targetColIdx ? row[targetColIdx] : '';
              return [value];
            });
            const exportWs = xlsxLib.utils.aoa_to_sheet(exportData);
            const exportWb = xlsxLib.utils.book_new();
            xlsxLib.utils.book_append_sheet(exportWb, exportWs, 'Sheet1');
            xlsxLib.writeFile(exportWb, `${originalName}_Cot_${targetColName}.xlsx`);
            showNotification(`Đã tự động xuất file Excel cột ${targetColName}!`, 'success');
          } catch (err) {
            console.error('Error auto-exporting column:', err);
          }
        }
      } else {
        // Process price data
        const parsedPriceData: any[] = [];

        if (activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs') {
          const isSystemReport = data.some(row => row && row.length > 55);
          if (isSystemReport) {
            const cleanPrice = (val: any) => {
              if (val === undefined || val === null || val === '') return 0;
              if (typeof val === 'number') return val;
              return parseInt(String(val).replace(/[^\d]/g, ''), 10) || 0;
            };

            for (let i = 0; i < data.length; i++) {
              const row: any = data[i];
              if (!row || !Array.isArray(row)) continue;

              const colAS = String(row[44] || '').trim();  // Cột AS = Tên sản phẩm
              let colBD = String(row[55] || '').trim();   // Cột BD = Mã sản phẩm
              const colAH = row[33];                        // Cột AH = Giá gốc
              const colU = row[20];                         // Cột U = Giá giảm

              // Bỏ qua dòng tiêu đề
              if (i === 0 && (colAS.toLowerCase().includes('tên') || colBD.toLowerCase().includes('mã') || colAS === 'TÊN SẢN PHẨM')) {
                continue;
              }

              if (!colAS) continue;

              // Điều kiện lấy những kí tự trước (-) cho mã sản phẩm
              if (colBD.includes('-')) {
                colBD = colBD.split('-')[0].trim();
              }

              parsedPriceData.push({
                maSanPham: colBD,
                productCode: colBD,
                name: colAS,
                originalPrice: cleanPrice(colAH),
                discountPrice: cleanPrice(colU),
                nganhHang: activeTab === 'sticker-gvgs' ? 'GIỜ VÀNG GIÁ SỐC' : 'MÁY LỌC NƯỚC',
                nhomHang: '',
                endDate: ''
              });
            }
          } else {
            // File template mẫu cho MLN & GVGS
            const cleanPrice = (val: any) => {
              if (val === undefined || val === null || val === '') return 0;
              if (typeof val === 'number') return val;
              return parseInt(String(val).replace(/[^\d]/g, ''), 10) || 0;
            };

            for (let i = 0; i < data.length; i++) {
              const row: any = data[i];
              if (!row || !Array.isArray(row)) continue;

              const colA = String(row[0] || '').trim();  // Ngành hàng
              const colB = String(row[1] || '').trim();  // Tên sản phẩm
              const colC = row[2];                        // Giá gốc
              const colD = row[3];                        // Giá giảm
              const colE = String(row[4] || '').trim();  // Ngày hết hạn

              if (i === 0 && (colB.toLowerCase().includes('tên') || colA.toLowerCase().includes('ngành') || colB === 'TÊN SẢN PHẨM')) {
                continue;
              }

              if (!colB) continue;

              parsedPriceData.push({
                maSanPham: '',
                productCode: '',
                name: colB,
                originalPrice: cleanPrice(colC),
                discountPrice: cleanPrice(colD),
                nganhHang: colA || (activeTab === 'sticker-gvgs' ? 'GIỜ VÀNG GIÁ SỐC' : 'MÁY LỌC NƯỚC'),
                nhomHang: '',
                endDate: colE
              });
            }
          }
        } else if (activeTab === 'sticker-ce') {
          const isSystemReport = data.some(row => row && row.length > 28);
          if (isSystemReport) {
            const cleanPrice = (val: any) => {
              if (val === undefined || val === null || val === '') return 0;
              if (typeof val === 'number') return val;
              return parseInt(String(val).replace(/[^\d]/g, ''), 10) || 0;
            };

            for (let i = 0; i < data.length; i++) {
              const row: any = data[i];
              if (!row || !Array.isArray(row)) continue;

              const colAB = String(row[27] || '').trim();  // Cột AB = Tên sản phẩm
              let colAC = String(row[28] || '').trim();   // Cột AC = Mã sản phẩm
              const colQ = row[16];                         // Cột Q = Giá gốc
              const colR = row[17];                         // Cột R = Giá giảm

              // Bỏ qua dòng tiêu đề
              if (i === 0 && (colAB.toLowerCase().includes('tên') || colAC.toLowerCase().includes('mã') || colAB === 'TÊN SẢN PHẨM')) {
                continue;
              }

              if (!colAB) continue;

              // Điều kiện lấy những kí tự trước (-) cho mã sản phẩm
              if (colAC.includes('-')) {
                colAC = colAC.split('-')[0].trim();
              }

              parsedPriceData.push({
                maSanPham: colAC,
                productCode: colAC,
                name: colAB,
                originalPrice: cleanPrice(colQ),
                discountPrice: cleanPrice(colR),
                nganhHang: 'TIVI, TỦ LẠNH, MÁY GIẶT',
                nhomHang: '',
                endDate: ''
              });
            }
          } else {
            // File template mẫu cho CE
            const cleanPrice = (val: any) => {
              if (val === undefined || val === null || val === '') return 0;
              if (typeof val === 'number') return val;
              return parseInt(String(val).replace(/[^\d]/g, ''), 10) || 0;
            };

            for (let i = 0; i < data.length; i++) {
              const row: any = data[i];
              if (!row || !Array.isArray(row)) continue;

              const colA = String(row[0] || '').trim();  // Mã SP
              const colB = String(row[1] || '').trim();  // Tên sản phẩm
              const colC = row[2];                        // Giá gốc
              const colD = row[3];                        // Giá giảm

              if (i === 0 && (colB.toLowerCase().includes('tên') || colA.toLowerCase().includes('mã') || colB === 'TÊN SẢN PHẨM')) {
                continue;
              }

              if (!colB) continue;

              parsedPriceData.push({
                maSanPham: colA,
                productCode: colA,
                name: colB,
                originalPrice: cleanPrice(colC),
                discountPrice: cleanPrice(colD),
                nganhHang: 'TIVI, TỦ LẠNH, MÁY GIẶT',
                nhomHang: '',
                endDate: ''
              });
            }
          }
        } else if (activeTab === 'sticker-lk' || activeTab === 'popup-all-sp') {
          const isSystemReport = data.some(row => row && row.length > 27);
          if (isSystemReport) {
            const cleanPrice = (val: any) => {
              if (val === undefined || val === null || val === '') return 0;
              if (typeof val === 'number') return val;
              return parseInt(String(val).replace(/[^\d]/g, ''), 10) || 0;
            };

            for (let i = 0; i < data.length; i++) {
              const row: any = data[i];
              if (!row || !Array.isArray(row)) continue;

              const colAB = String(row[27] || '').trim();  // Cột AB = Tên sản phẩm & Mã sản phẩm
              const colV = row[21];                         // Cột V = Giá gốc
              const colU = row[20];                         // Cột U = Giá giảm

              // Bỏ qua dòng tiêu đề
              if (i === 0 && (colAB.toLowerCase().includes('tên') || colAB.toLowerCase().includes('mã') || colAB === 'TÊN SẢN PHẨM')) {
                continue;
              }

              if (!colAB) continue;

              // Điều kiện lấy những kí tự trước (-) cho mã sản phẩm
              let code = colAB;
              if (code.includes('-')) {
                code = code.split('-')[0].trim();
              }

              // Điều kiện lấy những kí tự sau (-) cho tên sản phẩm
              let name = colAB;
              if (name.includes('-')) {
                const hyphenIndex = name.indexOf('-');
                name = name.substring(hyphenIndex + 1).trim();
              }

              parsedPriceData.push({
                maSanPham: code,
                productCode: code,
                name: name,
                originalPrice: cleanPrice(colV),
                discountPrice: cleanPrice(colU),
                nganhHang: activeTab === 'popup-all-sp' ? 'POSM ALL SP' : 'LOA KÉO',
                nhomHang: '',
                endDate: ''
              });
            }
          } else {
            // File template mẫu cho LK
            const cleanPrice = (val: any) => {
              if (val === undefined || val === null || val === '') return 0;
              if (typeof val === 'number') return val;
              return parseInt(String(val).replace(/[^\d]/g, ''), 10) || 0;
            };

            for (let i = 0; i < data.length; i++) {
              const row: any = data[i];
              if (!row || !Array.isArray(row)) continue;

              const colA = String(row[0] || '').trim();  // Mã SP
              const colB = String(row[1] || '').trim();  // Tên sản phẩm
              const colC = row[2];                        // Giá gốc
              const colD = row[3];                        // Giá giảm

              if (i === 0 && (colB.toLowerCase().includes('tên') || colA.toLowerCase().includes('mã') || colB === 'TÊN SẢN PHẨM')) {
                continue;
              }

              if (!colB) continue;

              parsedPriceData.push({
                maSanPham: colA,
                productCode: colA,
                name: colB,
                originalPrice: cleanPrice(colC),
                discountPrice: cleanPrice(colD),
                nganhHang: activeTab === 'popup-all-sp' ? 'POSM ALL SP' : 'LOA KÉO',
                nhomHang: '',
                endDate: ''
              });
            }
          }
        } else {
          // XỬ LÝ BẢNG GIÁ MẪU 81 / EVENT / STICKER / TỔNG HỢP (Áp dụng cho cả tải mới và thêm vào danh sách)
          const parseMau81PriceData = (rawRows: any[][]): any[] => {
            const parsed: any[] = [];
            if (!rawRows || rawRows.length === 0) return parsed;

            // Helper chuẩn hoá chuỗi header an toàn
            const cleanH = (str: any) => {
              try {
                return String(str || '')
                  .slice(0, 150)
                  .toLowerCase()
                  .normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .replace(/đ/g, 'd')
                  .replace(/[^a-z0-9]/g, ' ')
                  .replace(/\s+/g, ' ')
                  .trim();
              } catch {
                return '';
              }
            };

            // Helper trích xuất số tiền an toàn
            const cleanPrice = (val: any): number => {
              if (val === undefined || val === null || val === '') return 0;
              if (typeof val === 'number') {
                if (isNaN(val) || !isFinite(val)) return 0;
                return Math.round(val);
              }
              let str = String(val).trim();
              if (!str) return 0;
              str = str.replace(/[đĐvVnNdD]/g, '').trim();
              str = str.replace(/\.(00|0)$/, '').replace(/,(00|0)$/, '');
              if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(str)) {
                str = str.split('.')[0].replace(/,/g, '');
              } else if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(str)) {
                str = str.split(',')[0].replace(/\./g, '');
              } else {
                str = str.replace(/[^\d]/g, '');
              }
              const p = parseInt(str, 10);
              return isNaN(p) ? 0 : p;
            };

            // Hàm kiểm tra xem 1 giá trị có phải là số tiền thuần hợp lệ ở siêu thị
            const isPurePriceCell = (val: any): boolean => {
              if (val === undefined || val === null || val === '') return false;
              if (val instanceof Date) return false;

              if (typeof val === 'number') {
                if (isNaN(val) || !isFinite(val)) return false;
                return val >= 1000 && val <= 500000000;
              }

              const strVal = String(val).trim();
              if (!strVal) return false;

              if (/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/.test(strVal)) return false;
              if (/:/.test(strVal)) return false;

              const stripped = strVal.replace(/[đĐvVnNdDkK$\s]/g, '');
              if (!/^[\d.,]+$/.test(stripped)) {
                return false;
              }

              const p = cleanPrice(strVal);
              if (p < 1000 || p > 500000000) return false;
              if (p >= 2020 && p <= 2030 && stripped.length === 4) return false;

              return true;
            };

            // Hàm nhận biết các dòng tiêu đề báo cáo ERP MWG
            const isReportHeaderLine = (fullStr: string): boolean => {
              const s = cleanH(fullStr);
              return s.includes('cong ty co phan') || s.includes('the gioi di dong') || 
                     s.includes('dien may xanh') || s.includes('bang gia ke trung bay') || 
                     s.includes('ngay in') || s.includes('nguoi in') || 
                     s.includes('mau 81') || s.includes('tong cong') || s.includes('tong so') ||
                     s.includes('sieu thi') || s.includes('ban in') || s.includes('trang ');
            };

            // 1. Quét tìm Header trong tối đa 30 dòng đầu
            let headerRowIdx = -1;
            let maSpIdx = -1;
            let nameIdx = -1;
            let originalPriceIdx = -1;
            let discountPriceIdx = -1;
            let nganhHangIdx = -1;
            let nhomHangIdx = -1;

            for (let i = 0; i < Math.min(30, rawRows.length); i++) {
              const row = rawRows[i];
              if (!row || !Array.isArray(row)) continue;
              const normRow = row.slice(0, 60).map(c => cleanH(c));

              const mIdx = normRow.findIndex(h => 
                h === 'ma san pham' || h === 'ma sp' || h === 'ma hang' || h === 'ma vt' || 
                h === 'masp' || h === 'barcode' || h === 'ma vach' || 
                h === 'item code' || h === 'code' || (h.startsWith('ma ') && !h.includes('kho') && !h.includes('sieu thi'))
              );

              const nIdx = normRow.findIndex(h => 
                h === 'ten san pham' || h === 'ten sp' || h === 'ten hang' || h === 'ten hang hoa' || 
                h === 'san pham' || h === 'mat hang' || h === 'ten mat hang' || h === 'item name' || 
                h === 'description' || h === 'dien giai' || (h.startsWith('ten ') && !h.includes('kho') && !h.includes('sieu thi') && !h.includes('cong ty'))
              );

              const oIdx = normRow.findIndex(h => 
                h === 'gia niem yet' || h === 'gia ny' || h === 'gia goc' || h === 'gia cu' || 
                h === 'gia ban niem yet' || h === 'gia truoc giam' || h === 'gia truoc km' || 
                h === 'gia ban le' || h === 'gia chua giam' || h === 'niem yet' || h === 'don gia' ||
                h.includes('gia niem yet') || h.includes('gia goc') || h.includes('gia ny') ||
                (h.includes('gia') && (h.includes('goc') || h.includes('ny') || h.includes('cu') || h.includes('truoc')))
              );

              const dIdx = normRow.findIndex(h => 
                h === 'gia khuyen mai' || h === 'gia km' || h === 'gia ban km' || h === 'gia sau giam' || 
                h === 'gia sau km' || h === 'gia giam' || h === 'gia moi' || h === 'gia hien tai' || 
                h === 'gia soc' || h === 'khuyen mai' || h === 'sau giam' || 
                h === 'gia ban' || h.includes('gia khuyen mai') || h.includes('gia km') || h.includes('sau giam') || 
                h.includes('gia ban') || h.includes('gia giam') || h.includes('sau km')
              );

              if ((nIdx !== -1 || mIdx !== -1) && (oIdx !== -1 || dIdx !== -1)) {
                headerRowIdx = i;
                maSpIdx = mIdx;
                nameIdx = nIdx;
                originalPriceIdx = oIdx;
                discountPriceIdx = (dIdx === oIdx) ? -1 : dIdx;
                nganhHangIdx = normRow.findIndex(h => h === 'nganh hang' || h === 'nganh');
                nhomHangIdx = normRow.findIndex(h => h === 'nhom hang' || h === 'nhom');
                break;
              }
            }

            const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 0;

            for (let i = startRow; i < rawRows.length; i++) {
              try {
                const row = rawRows[i];
                if (!row || !Array.isArray(row)) continue;

                // Bỏ qua dòng trống
                const maxCols = Math.min(row.length, 70);
                const hasData = row.slice(0, maxCols).some(cell => cell !== undefined && cell !== null && String(cell).trim() !== '');
                if (!hasData) continue;

                const rowFullText = row.slice(0, 30).map(c => String(c || '').trim()).join(' ');
                if (isReportHeaderLine(rowFullText)) continue;

                // 1. TÌM GIÁ TIỀN TRONG DÒNG
                let origPrice = 0;
                let discPrice = 0;

                // ƯU TIÊN TUYỆT ĐỐI THEO YÊU CẦU: Cột "giá giảm" = Cột F (index 5) trong file Excel
                const colF = cleanPrice(row[5]);
                if (colF >= 1000) {
                  discPrice = colF;
                }

                // Cột "giá gốc" = Cột E (index 4) trong file Excel
                const colE = cleanPrice(row[4]);
                if (colE >= 1000) {
                  origPrice = colE;
                }

                // Nếu chưa có Cột F / Cột E, mới dò theo Header tìm được
                if (origPrice === 0 && originalPriceIdx !== -1 && isPurePriceCell(row[originalPriceIdx])) {
                  origPrice = cleanPrice(row[originalPriceIdx]);
                }
                if (discPrice === 0 && discountPriceIdx !== -1 && isPurePriceCell(row[discountPriceIdx])) {
                  discPrice = cleanPrice(row[discountPriceIdx]);
                }

                // Dò tối đa 70 cột để tìm các ô giá hợp lệ
                const foundPurePrices: number[] = [];
                const foundColIndices = new Set<number>();
                if (colE >= 1000) foundColIndices.add(4);
                if (colF >= 1000) foundColIndices.add(5);

                for (let c = 0; c < maxCols; c++) {
                  if (c === nameIdx || c === maSpIdx) continue;
                  const cell = row[c];
                  if (isPurePriceCell(cell)) {
                    foundPurePrices.push(cleanPrice(cell));
                    foundColIndices.add(c);
                  }
                }

                if (origPrice < 1000 && discPrice < 1000) {
                  if (foundPurePrices.length >= 2) {
                    origPrice = Math.max(...foundPurePrices);
                    discPrice = Math.min(...foundPurePrices);
                  } else if (foundPurePrices.length === 1) {
                    origPrice = foundPurePrices[0];
                    discPrice = foundPurePrices[0];
                  }
                }

                // Bắt buộc phải có ít nhất 1 giá tiền >= 1000đ
                if (origPrice < 1000 && discPrice < 1000) {
                  continue;
                }

                if (origPrice >= 1000 && discPrice < 1000) discPrice = origPrice;
                if (discPrice >= 1000 && origPrice < 1000) origPrice = discPrice;

                // Nếu không có Cột F chỉ định thì mới tự đảo thứ tự giá nếu giá gốc < giá giảm
                if (colF < 1000 && origPrice > 0 && discPrice > 0 && origPrice < discPrice) {
                  const tmp = origPrice;
                  origPrice = discPrice;
                  discPrice = tmp;
                }

                // 2. TÌM TÊN SẢN PHẨM
                let name = '';
                if (nameIdx !== -1 && row[nameIdx] !== undefined) {
                  name = String(row[nameIdx] || '').trim();
                } else {
                  // Thử ghép Cột A và B (nếu cả hai không phải ô giá và chứa chữ)
                  const colA = !foundColIndices.has(0) ? String(row[0] || '').trim() : '';
                  const colB = !foundColIndices.has(1) ? String(row[1] || '').trim() : '';
                  const comb = [colA, colB].filter(s => s && /[a-zA-ZÀ-ỹ]/.test(s) && isNaN(Number(s))).join(' ').trim();
                  if (comb.length >= 5) {
                    name = comb;
                  } else {
                    // Tìm ô văn bản dài nhất chứa chữ cái tiếng Việt/Latinh và không phải ô giá
                    for (let c = 0; c < Math.min(row.length, 60); c++) {
                      if (foundColIndices.has(c)) continue;
                      const val = String(row[c] || '').trim();
                      if (val.length > name.length && /[a-zA-ZÀ-ỹ]/.test(val) && isNaN(Number(val)) && !isReportHeaderLine(val)) {
                        name = val;
                      }
                    }
                  }
                }

                if (!name || name.length < 3) continue;
                const normN = cleanH(name);
                if (normN === 'ten san pham' || normN === 'ten sp' || normN === 'stt' || isReportHeaderLine(name)) continue;

                // 3. TÌM MÃ SẢN PHẨM
                let maSp = '';
                if (maSpIdx !== -1 && row[maSpIdx] !== undefined) {
                  maSp = String(row[maSpIdx] || '').trim();
                } else {
                  // Ưu tiên cột AK (36) của Mẫu 81 ERP
                  const colAK = String(row[36] || '').trim();
                  if (colAK && colAK.length >= 3 && colAK.length <= 25 && !foundColIndices.has(36)) {
                    maSp = colAK;
                  } else {
                    // Dò các cột khác không phải ô giá và khác tên
                    for (const cIdx of [0, 28, 55, 30, 1, 2]) {
                      if (foundColIndices.has(cIdx)) continue;
                      const val = String(row[cIdx] || '').trim();
                      if (val && val !== name && (val.length <= 20 || /^[0-9A-Za-z_-]+$/.test(val))) {
                        maSp = val;
                        break;
                      }
                    }
                  }
                }

                if (maSp.includes(' - ')) maSp = maSp.split(' - ')[0].trim();
                else if (maSp.includes('-') && maSp.split('-')[0].length >= 3) maSp = maSp.split('-')[0].trim();

                if (!maSp && name.includes(' - ')) {
                  const parts = name.split(' - ');
                  if (parts[0].length <= 20) {
                    maSp = parts[0].trim();
                    name = parts.slice(1).join(' - ').trim();
                  }
                }

                const nganhHang = nganhHangIdx !== -1 ? String(row[nganhHangIdx] || '').trim() : '';
                const nhomHang = nhomHangIdx !== -1 ? String(row[nhomHangIdx] || '').trim() : '';

                parsed.push({
                  maSanPham: maSp,
                  productCode: maSp,
                  name,
                  originalPrice: origPrice,
                  discountPrice: discPrice,
                  nganhHang,
                  nhomHang
                });
              } catch (rowErr) {
                console.warn(`Lỗi dòng ${i}:`, rowErr);
              }
            }

            return parsed;
          };

          parsedPriceData.push(...parseMau81PriceData(data));
        }

        if (parsedPriceData.length === 0) {
          showNotification('Không tìm thấy dữ liệu giá sản phẩm hợp lệ trong file Excel!', 'error');
          return;
        }

        const finalData = shouldAppend ? [...priceData, ...parsedPriceData] : parsedPriceData;
        setPriceData(finalData);
        if (!shouldAppend && type === 'price') setPriceFile(file);
        
        const timestamp = new Date().toISOString();
        if (!shouldAppend) setLastUpdatePrice(new Date(timestamp).toLocaleString('vi-VN'));
        
        const keys = getStorageKeysForTab(activeTab);
        safeLocalStorageSet(keys.price, JSON.stringify({
          data: finalData,
          timestamp
        }));
        
        // Sync price data to Firebase for EVENT DMX tab
        if (activeTab === 'sticker-event-dmx') {
          const currentUsername = userProfile?.username || '43751';
          const docId = 'EVENT_DMX_GLOBAL';
          const docTitle = 'Cấu hình EVENT ĐMX toàn hệ thống';
          const record = {
            id: docId,
            ten_sieu_thi: docTitle,
            warehouse_code: 'GLOBAL',
            sticker_ce_price_data: JSON.stringify(finalData),
            updated_by: currentUsername,
            updated_at: timestamp
          };
          
          const { error: dbError } = await supabase
            .from('store')
            .upsert(record, { onConflict: 'id' });
            
          if (dbError) {
            console.error('Lỗi khi lưu bảng giá lên Firebase:', dbError);
            const message = shouldAppend 
              ? `Đã thêm ${parsedPriceData.length} sản phẩm nhưng không thể lưu lên Firebase!` 
              : `Đã tải ${parsedPriceData.length} sản phẩm nhưng không thể lưu lên Firebase!`;
            showNotification(message, 'error');
          } else {
            const message = shouldAppend 
              ? `Đã thêm ${parsedPriceData.length} sản phẩm và đồng bộ Firebase!` 
              : `Đã tải ${parsedPriceData.length} sản phẩm bảng giá và đồng bộ Firebase!`;
            showNotification(message, 'success');
          }
        } else {
          const message = shouldAppend 
            ? `Đã thêm ${parsedPriceData.length} sản phẩm vào danh sách!` 
            : `Đã tải thành công ${parsedPriceData.length} sản phẩm bảng giá Mẫu 81!`;
          showNotification(message, 'success');
        }
      }
    } catch (fileErr: any) {
      console.error('Lỗi xử lý file Excel:', fileErr);
      const errMsg = fileErr?.message || String(fileErr);
      showNotification(`Lỗi khi đọc file Excel: ${errMsg}`, 'error');
    }
  };
    reader.readAsArrayBuffer(file);
  };

  const handleClearData = () => {
    setInventoryFile(null);
    setPriceFile(null);
    setInventoryData([]);
    setPriceData([]);
    setLastUpdateInventory(null);
    setLastUpdatePrice(null);
    const keys = getStorageKeysForTab(activeTab);
    localStorage.removeItem(keys.inventory);
    localStorage.removeItem(keys.price);
    if (activeTab === 'all-sticker' || activeTab === 'sticker-event') {
      localStorage.removeItem(STORAGE_KEYS.STICKER_PRICE_DATA);
      localStorage.removeItem(STORAGE_KEYS.STICKER_INVENTORY_DATA);
    }
    setSaveMessage({ type: '', text: '' });
    if (inventoryInputRef.current) inventoryInputRef.current.value = '';
    if (priceInputRef.current) priceInputRef.current.value = '';
  };

  // Listen to realtime updates for the scanner session
  useEffect(() => {
    if (!isScannerOpen || !scannerSessionId) return;

    const handleRealtimePayload = (payload: any) => {
      if (payload.new && payload.new.scanned_codes) {
        try {
          const codes = JSON.parse(payload.new.scanned_codes);
          if (Array.isArray(codes)) {
            setScannedCodes(codes);
          }
        } catch (err) {
          console.error('Lỗi khi parse mã quét từ DB:', err);
        }
      }
    };

    const channel = supabase.channel(`public:scanner_sessions:${scannerSessionId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'scanner_sessions',
        filter: `id=eq.${scannerSessionId}`
      }, handleRealtimePayload)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'scanner_sessions',
        filter: `id=eq.${scannerSessionId}`
      }, handleRealtimePayload)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isScannerOpen, scannerSessionId]);

  // Load html5-qrcode library dynamically if not present
  useEffect(() => {
    if (isScannerOpen && !window.Html5Qrcode) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
      script.async = true;
      script.onload = () => {
        findCameras();
      };
      script.onerror = () => {
        setScannerError('Không thể tải thư viện quét từ CDN.');
      };
      document.body.appendChild(script);
    } else if (isScannerOpen && window.Html5Qrcode) {
      findCameras();
    }
  }, [isScannerOpen]);

  // Audio beep player
  useEffect(() => {
    const playBeep = () => {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.value = 1000;
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.05);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.15);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.15);
      } catch (err) {
        console.warn('Audio beep failed:', err);
      }
    };
    beepSoundRef.current = playBeep;
  }, []);

  // Beep when scannedCodes length increases
  const lastCodesLengthRef = useRef(0);
  useEffect(() => {
    if (isScannerOpen && scannedCodes.length > lastCodesLengthRef.current) {
      beepSoundRef.current?.();
    }
    lastCodesLengthRef.current = scannedCodes.length;
  }, [scannedCodes, isScannerOpen]);

  // Auto-start scanning when camera is selected
  useEffect(() => {
    if (isScannerOpen && selectedCameraId) {
      startScanning(selectedCameraId);
    }
    return () => {
      stopScanning();
    };
  }, [isScannerOpen, selectedCameraId]);

  const findCameras = () => {
    if (window.Html5Qrcode) {
      window.Html5Qrcode.getCameras()
        .then((devices: any[]) => {
          const formatted = devices && devices.length > 0
            ? devices.map(d => ({ id: d.id, label: d.label || '' }))
            : [];
          
          // Always offer a "Camera Sau (Mặc định)" option mapping to facingMode environment
          const finalCameras = [
            { id: 'environment', label: 'Camera Sau (Mặc định)' },
            ...formatted
          ];
          setCameras(finalCameras);

          // Find back camera from list by label
          const backCam = formatted.find(c => 
            c.label.toLowerCase().includes('back') || 
            c.label.toLowerCase().includes('rear') || 
            c.label.toLowerCase().includes('sau')
          );

          // Default to the specific back camera ID if found, otherwise 'environment'
          const defaultCamId = backCam ? backCam.id : 'environment';
          setSelectedCameraId(defaultCamId);
        })
        .catch((err: any) => {
          console.error('Error getting cameras:', err);
          // Fallback option
          setCameras([{ id: 'environment', label: 'Camera Sau (Mặc định)' }]);
          setSelectedCameraId('environment');
        });
    }
  };

  const startScanning = async (cameraId: string) => {
    if (!html5QrcodeScannerRef.current && window.Html5Qrcode) {
      html5QrcodeScannerRef.current = new window.Html5Qrcode('modal-reader');
    }

    if (!html5QrcodeScannerRef.current || !cameraId) return;

    setIsScanning(true);
    setScannerError(null);

    try {
      if (html5QrcodeScannerRef.current.isScanning) {
        await html5QrcodeScannerRef.current.stop();
      }

      // Map cameraId 'environment' to config constraint to open back camera
      const cameraConfig = cameraId === 'environment' ? { facingMode: 'environment' } : cameraId;

      await html5QrcodeScannerRef.current.start(
        cameraConfig,
        {
          fps: 15,
          qrbox: (width: number, height: number) => {
            const size = Math.min(width, height) * 0.7;
            return { width: size, height: size };
          },
          aspectRatio: 1
        },
        (decodedText: string) => {
          const code = decodedText.trim();
          if (code) {
            beepSoundRef.current?.();
            if (navigator.vibrate) navigator.vibrate(100);

            setScannedCodes(prev => {
              if (prev.includes(code)) return prev;
              const next = [code, ...prev];
              if (scannerSessionId) {
                supabase.from('scanner_sessions').upsert({
                  id: scannerSessionId,
                  store_id: maKho || 'ALL',
                  scanned_codes: JSON.stringify(next)
                }, {
                  onConflict: 'id'
                }).catch(err => console.error('Error syncing code to Supabase:', err));
              }
              return next;
            });
          }
        },
        () => {}
      );

      setTimeout(async () => {
        try {
          if (html5QrcodeScannerRef.current?.isScanning) {
            await html5QrcodeScannerRef.current.applyVideoConstraints({
              focusMode: 'continuous'
            });
          }
        } catch (err) {
          console.warn('html5-qrcode focusMode error:', err);
        }
      }, 1000);

    } catch (err) {
      console.error('Failed to start scanning:', err);
      setScannerError('Lỗi khởi động camera.');
      setIsScanning(false);
    }
  };

  const stopScanning = async () => {
    if (html5QrcodeScannerRef.current && html5QrcodeScannerRef.current.isScanning) {
      try {
        await html5QrcodeScannerRef.current.stop();
      } catch (err) {
        console.warn('Error stopping scanner:', err);
      }
    }
    setIsScanning(false);
  };

  const handleCameraChange = (cameraId: string) => {
    setSelectedCameraId(cameraId);
    if (isScanning) {
      startScanning(cameraId);
    }
  };

  const handleStartScanner = async () => {
    if (!maKho) {
      showNotification('Vui lòng nhập Thông tin người in trước khi quét!', 'error');
      return;
    }
    const sessionId = "CE-SCAN-" + Math.random().toString(36).substring(2, 11).toUpperCase();
    setScannerSessionId(sessionId);
    setScannedCodes([]);
    setIsScannerOpen(true);
    setScannerMode('local');
    setScannerError(null);
    setIsScanning(false);

    try {
      await supabase.from('scanner_sessions').upsert({
        id: sessionId,
        store_id: maKho,
        scanned_codes: JSON.stringify([])
      }, {
        onConflict: 'id'
      });
    } catch (err) {
      console.error('Error initializing scanner session in DB:', err);
    }
  };

  const handleCloseScanner = async () => {
    await stopScanning();
    setIsScannerOpen(false);
    setScannerSessionId('');
    setScannedCodes([]);
  };

  const handleCompleteScanner = async () => {
    try {
      setInventoryData(scannedCodes);
      setLastUpdateInventory(new Date().toLocaleString('vi-VN'));

      const keys = getStorageKeysForTab(activeTab);
      const storageKey = keys.inventory;

      safeLocalStorageSet(storageKey, JSON.stringify({
        data: scannedCodes,
        timestamp: new Date().toISOString()
      }));

      // Đồng bộ mã đã quét lên Supabase để không bị mất khi tải lại trang / đổi siêu thị,
      // giống hệt luồng tải file Excel tồn kho cho tab EVENT ĐMX.
      if (activeTab === 'sticker-event-dmx') {
        const storeName = currentStoreId !== 'ALL' ? currentStoreId : '';
        if (storeName) {
          const normalizedId = normalizeStoreId(storeName);
          const cleanStoreCode = maKho.replace(/^0+/, '');
          const { error: syncErr } = await supabase
            .from('store')
            .upsert({
              id: normalizedId,
              ten_sieu_thi: storeName,
              warehouse_code: cleanStoreCode,
              sticker_ce_inventory_data: JSON.stringify(scannedCodes)
            }, { onConflict: 'id' });
          if (syncErr) {
            console.error('Lỗi khi đồng bộ mã quét lên Firebase:', syncErr);
          }
        }
      }

      if (scannerSessionId) {
        supabase.from('scanner_sessions').delete().eq('id', scannerSessionId)
          .catch(err => console.error('Error deleting session:', err));
      }

      await stopScanning();
      setIsScannerOpen(false);
      setScannerSessionId('');
      setScannedCodes([]);
      showNotification(`Đã tải thành công ${scannedCodes.length} mã tồn kho từ điện thoại!`, 'success');
    } catch (err) {
      console.error('Error completing scanner:', err);
      showNotification('Lỗi hoàn tất quét.', 'error');
    }
  };

  // POSM ALL SP: Âm thanh beep giòn khi quét thành công
  const playPosmScanBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1450, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.35, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (e) {
      console.warn('Audio beep error:', e);
    }
  };

  // Hàm trích xuất và tìm kiếm sản phẩm thông minh đa tầng
  const findProductFromScannedCode = (rawScanned: string) => {
    const raw = String(rawScanned || '').trim();
    if (!raw) return null;

    // Gom toàn bộ sản phẩm có trong hệ thống
    const pool: any[] = [];
    const seenMap = new Set<string>();

    const addToPool = (list: any[]) => {
      if (!Array.isArray(list)) return;
      list.forEach(p => {
        if (!p) return;
        const code = String(p.productCode || p.maSanPham || '').trim();
        const name = String(p.name || '').trim();
        const key = `${code}_${name}`.toLowerCase();
        if (code && !seenMap.has(key)) {
          seenMap.add(key);
          pool.push(p);
        }
      });
    };

    addToPool(combinedPriceData);
    addToPool(googleSheetProducts);
    addToPool(priceData);

    if (pool.length === 0) return null;

    const cleanRaw = raw.toLowerCase().replace(/[\s\r\n\t]/g, '');
    const cleanAlphaNum = cleanRaw.replace(/[^a-z0-9]/g, '');

    // Tạo danh sách các ứng viên mã trích xuất từ chuỗi quét
    const candidateCodes: string[] = [raw, cleanRaw, cleanAlphaNum];

    // Trích xuất mã nếu là URL (DMX, TGDD, BHX hoặc link web bất kỳ)
    if (raw.includes('http://') || raw.includes('https://') || raw.includes('.com') || raw.includes('.vn')) {
      try {
        const fullUrl = (raw.startsWith('http://') || raw.startsWith('https://')) ? raw : `https://${raw}`;
        const urlObj = new URL(fullUrl);
        for (const param of ['sp', 'id', 'code', 'masp', 'sku', 'product_id', 'p']) {
          const val = urlObj.searchParams.get(param);
          if (val) candidateCodes.push(val.trim().toLowerCase());
        }
        const pathSegments = urlObj.pathname.split('/').filter(Boolean);
        if (pathSegments.length > 0) {
          const lastSeg = pathSegments[pathSegments.length - 1];
          candidateCodes.push(lastSeg.toLowerCase());
          const matchNum = lastSeg.match(/(\d{5,14})/g);
          if (matchNum) matchNum.forEach(n => candidateCodes.push(n));
        }
      } catch (e) {
        // bỏ qua nếu parse url lỗi
      }
    }

    // Tách theo các ký tự phân cách thông dụng: |, -, _, /, ;, :, khoảng trắng
    const tokens = raw.split(/[\|\-_\/;\:\s\t]+/).map(t => t.trim().toLowerCase()).filter(t => t.length >= 3);
    candidateCodes.push(...tokens);

    // Trích xuất các chuỗi số từ 5 đến 14 chữ số (chuẩn mã nội bộ MWG hoặc barcode EAN-13)
    const numericMatches = raw.match(/\d{5,14}/g);
    if (numericMatches) {
      numericMatches.forEach(num => candidateCodes.push(num));
    }

    const uniqueCandidates = Array.from(new Set(candidateCodes.filter(Boolean)));

    // BƯỚC 1: Khớp chính xác hoàn toàn với candidateCodes
    for (const cand of uniqueCandidates) {
      const candClean = cand.replace(/[^a-z0-9]/g, '');
      if (!candClean) continue;

      const found = pool.find(p => {
        const pCode = String(p.productCode || p.maSanPham || '').trim().toLowerCase();
        const pQr = String(p.qrData || '').trim().toLowerCase();
        const pCodeClean = pCode.replace(/[^a-z0-9]/g, '');
        const pQrClean = pQr.replace(/[^a-z0-9]/g, '');

        if (pCode && (pCode === cand || pCodeClean === candClean)) return true;
        if (pQr && (pQr === cand || pQrClean === candClean)) return true;
        return false;
      });
      if (found) return found;
    }

    // BƯỚC 2: Kiểm tra chứa mã sản phẩm (sub-string match) nếu mã sản phẩm dài >= 4 ký tự
    const foundSub = pool.find(p => {
      const pCode = String(p.productCode || p.maSanPham || '').trim().toLowerCase();
      const pCodeClean = pCode.replace(/[^a-z0-9]/g, '');
      if (pCodeClean && pCodeClean.length >= 4) {
        if (cleanAlphaNum.includes(pCodeClean) || pCodeClean.includes(cleanAlphaNum)) return true;
      }
      return false;
    });
    if (foundSub) return foundSub;

    // BƯỚC 3: Thử tìm theo Tên sản phẩm nếu chuỗi quét chứa tên hoặc model
    if (cleanAlphaNum.length >= 6) {
      const foundByName = pool.find(p => {
        const pName = String(p.name || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        return pName && (cleanAlphaNum.includes(pName) || (pName.length >= 8 && pName.includes(cleanAlphaNum)));
      });
      if (foundByName) return foundByName;
    }

    return null;
  };

  // POSM ALL SP: Xử lý quét QR/Barcode tự động thêm vào giỏ in liên tục
  const handleMatchAndAddProductFromQr = (scannedCodeRaw: string) => {
    const raw = String(scannedCodeRaw || '').trim();
    if (!raw) return;

    const now = Date.now();
    // Chống quét trùng lặp dồn dập cùng 1 mã trong 1.5 giây
    if (posmLastScannedCode === raw && now - posmScanCooldownRef.current < 1500) {
      return;
    }
    posmScanCooldownRef.current = now;
    setPosmLastScannedCode(raw);

    const matched = findProductFromScannedCode(raw);

    if (matched) {
      // Âm thanh beep sắc giòn & rung máy
      playPosmScanBeep();
      if (navigator.vibrate) {
        try { navigator.vibrate(120); } catch (_) {}
      }

      // Flash chớp sáng viền khung ngắm camera
      setPosmScanFlash(true);
      setTimeout(() => setPosmScanFlash(false), 450);

      // TỰ ĐỘNG THÊM VÀO GIỎ IN POSM NGAY TỨC THÌ (silentNotify = true để không pop alert che camera)
      const updatedCart = handleAddToCartPosm(matched, 1, true);

      // Lấy số lượng mới của sản phẩm trong giỏ
      const itemCode = String(matched.productCode || matched.maSanPham || '').trim();
      const inCartItem = updatedCart.find(it => 
        (itemCode && (it.maSanPham === itemCode || it.productCode === itemCode)) ||
        (it.name && it.name === matched.name)
      );
      const currentQty = inCartItem?.quantity || 1;

      setPosmLastScannedItem(matched);
      setPosmScanMessage({
        text: `ĐÃ THÊM VÀO GIỎ: ${matched.name} (Đang có: ${currentQty} tem)`,
        type: 'success',
        item: matched
      });

      // Cập nhật danh sách các sản phẩm vừa quét với số lượng mới
      setPosmScannedHistory(prev => {
        const otherItems = prev.filter(item => {
          const c = String(item.productCode || item.maSanPham || '').trim();
          return c !== itemCode && item.name !== matched.name;
        });
        return [{ ...matched, inCartQty: currentQty }, ...otherItems].slice(0, 10);
      });
    } else {
      // Không tìm thấy sản phẩm khớp
      setPosmLastScannedItem(null);
      setPosmScanMessage({
        text: `Không tìm thấy mã "${raw}" trong dữ liệu SP (${combinedPriceData.length || googleSheetProducts.length} SP)!`,
        type: 'warning'
      });
    }
  };

  // Luôn gán hàm mới nhất vào ref để máy quét gọi không bao giờ bị stale closure
  useEffect(() => {
    onPosmScanSuccessRef.current = handleMatchAndAddProductFromQr;
  });

  const togglePosmTorch = async () => {
    if (!posmHtml5QrScannerRef.current || !posmHtml5QrScannerRef.current.isScanning) return;
    try {
      const nextTorch = !posmTorchOn;
      await posmHtml5QrScannerRef.current.applyVideoConstraints({
        advanced: [{ torch: nextTorch }]
      });
      setPosmTorchOn(nextTorch);
    } catch (e) {
      console.warn('Torch error:', e);
      showNotification('Thiết bị không hỗ trợ hoặc không thể bật đèn Flash.', 'warning');
    }
  };

  const findPosmCameras = () => {
    if (window.Html5Qrcode) {
      window.Html5Qrcode.getCameras()
        .then((devices: any[]) => {
          const formatted = devices && devices.length > 0
            ? devices.map(d => ({ id: d.id, label: d.label || '' }))
            : [];
          const finalCameras = [
            { id: 'environment', label: 'Camera Sau (Mặc định)' },
            ...formatted
          ];
          setPosmCameras(finalCameras);
          const backCam = formatted.find(c => 
            c.label.toLowerCase().includes('back') || 
            c.label.toLowerCase().includes('rear') || 
            c.label.toLowerCase().includes('sau')
          );
          setPosmSelectedCameraId(backCam ? backCam.id : 'environment');
        })
        .catch(() => {
          setPosmCameras([{ id: 'environment', label: 'Camera Sau (Mặc định)' }]);
          setPosmSelectedCameraId('environment');
        });
    }
  };

  const startPosmScanning = async (cameraId: string) => {
    if (!window.Html5Qrcode) return;

    try {
      if (posmHtml5QrScannerRef.current) {
        try {
          if (posmHtml5QrScannerRef.current.isScanning) {
            await posmHtml5QrScannerRef.current.stop();
          }
          await posmHtml5QrScannerRef.current.clear();
        } catch (e) {
          console.warn('Error stopping previous posm scanner:', e);
        }
      }

      // Khởi tạo Html5Qrcode với cấu hình tăng tốc native BarcodeDetector
      const scanner = new window.Html5Qrcode('posm-cart-reader', {
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true
        },
        verbose: false
      });
      posmHtml5QrScannerRef.current = scanner;
      setPosmScannerError(null);
      setIsPosmScanning(true);

      const cameraConfig = cameraId === 'environment' ? { facingMode: 'environment' } : cameraId;

      const formats = window.Html5QrcodeSupportedFormats ? [
        window.Html5QrcodeSupportedFormats.QR_CODE,
        window.Html5QrcodeSupportedFormats.EAN_13,
        window.Html5QrcodeSupportedFormats.EAN_8,
        window.Html5QrcodeSupportedFormats.CODE_128,
        window.Html5QrcodeSupportedFormats.CODE_39,
        window.Html5QrcodeSupportedFormats.UPC_A,
        window.Html5QrcodeSupportedFormats.UPC_E,
      ].filter(Boolean) : undefined;

      await scanner.start(
        cameraConfig,
        {
          fps: 25, // Tốc độ quét 25 FPS siêu nhanh
          qrbox: (w: number, h: number) => {
            const boxW = Math.min(Math.floor(w * 0.88), 360);
            const boxH = Math.min(Math.floor(h * 0.72), 260);
            return { width: boxW, height: boxH };
          },
          aspectRatio: 1.0,
          formatsToSupport: formats
        },
        (decodedText: string) => {
          // Luôn gọi qua ref để không bao giờ bị stale closure!
          onPosmScanSuccessRef.current(decodedText);
        },
        () => {}
      );

      // Thử áp dụng continuous focusMode và kiểm tra đèn Flash
      setTimeout(async () => {
        try {
          if (posmHtml5QrScannerRef.current?.isScanning) {
            await posmHtml5QrScannerRef.current.applyVideoConstraints({
              focusMode: 'continuous',
              advanced: [{ focusMode: 'continuous' }]
            });

            const videoElem = document.querySelector('#posm-cart-reader video') as HTMLVideoElement;
            if (videoElem && videoElem.srcObject) {
              const stream = videoElem.srcObject as MediaStream;
              const track = stream.getVideoTracks()[0];
              const capabilities = (track as any)?.getCapabilities?.();
              if (capabilities && 'torch' in capabilities) {
                setPosmTorchSupported(true);
              }
            }
          }
        } catch (e) {
          console.warn('posm scanner focusMode error:', e);
        }
      }, 700);
    } catch (err: any) {
      console.error('Lỗi khởi động POSM camera:', err);
      setPosmScannerError('Không thể mở camera. Vui lòng cấp quyền truy cập camera trên trình duyệt.');
      setIsPosmScanning(false);
    }
  };

  const stopPosmScanning = async () => {
    flushPosmCartSync();
    if (posmTorchOn) {
      setPosmTorchOn(false);
    }
    if (posmHtml5QrScannerRef.current) {
      try {
        if (posmHtml5QrScannerRef.current.isScanning) {
          await posmHtml5QrScannerRef.current.stop();
        }
        await posmHtml5QrScannerRef.current.clear();
      } catch (err) {
        console.warn('Error clearing posm scanner:', err);
      }
      posmHtml5QrScannerRef.current = null;
    }
    setIsPosmScanning(false);
  };

  // Vòng đời tải thư viện html5-qrcode cho POSM scanner
  useEffect(() => {
    if (isPosmQrScannerOpen && !window.Html5Qrcode) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
      script.async = true;
      script.onload = () => {
        findPosmCameras();
      };
      script.onerror = () => {
        setPosmScannerError('Không thể tải thư viện máy quét từ CDN.');
      };
      document.body.appendChild(script);
    } else if (isPosmQrScannerOpen && window.Html5Qrcode) {
      findPosmCameras();
    }
  }, [isPosmQrScannerOpen]);

  // Vòng đời mở camera khi isPosmQrScannerOpen = true
  useEffect(() => {
    if (isPosmQrScannerOpen) {
      const timer = setTimeout(() => {
        startPosmScanning(posmSelectedCameraId || 'environment');
      }, 350);
      return () => {
        clearTimeout(timer);
        stopPosmScanning();
      };
    } else {
      stopPosmScanning();
    }
  }, [isPosmQrScannerOpen, posmSelectedCameraId]);

  const handlePrintSticker = () => {
    setIsPrintModalOpen(true);
  };

  const handleAddManualSticker = () => {
    const finalDiscountPrice = activeTab === 'sticker-dong-gia-100k'
      ? (manualData.discountPrice ? parseInt(manualData.discountPrice.replace(/[^\d]/g, '')) : 100000)
      : (parseInt(manualData.discountPrice.replace(/[^\d]/g, '')) || 0);

    if (!manualData.name || (!finalDiscountPrice && activeTab !== 'sticker-dong-gia-100k')) {
      showNotification('Vui lòng nhập tên sản phẩm!', 'error');
      return;
    }

    const newItem = {
      productCode: manualData.productCode || 'MANUAL',
      maSanPham: manualData.productCode || 'MANUAL',
      name: manualData.name,
      originalPrice: parseInt(manualData.originalPrice.replace(/[^\d]/g, '')) || 0,
      discountPrice: finalDiscountPrice || 100000,
      nganhHang: activeTab === 'popup-all-sp' ? (manualData.nganhHang || 'POSM ALL SP') : activeTab === 'sticker-mln' ? (manualData.nganhHang || 'MÁY LỌC NƯỚC') : activeTab === 'sticker-gvgs' ? (manualData.nganhHang || 'GIỜ VÀNG GIÁ SỐC') : activeTab === 'sticker-dong-gia-100k' ? (manualData.nganhHang || 'ĐỒNG GIÁ 100K') : (manualData.nganhHang || 'THỦ CÔNG'),
      nhomHang: 'THỦ CÔNG',
      endDate: manualData.endDate || '',
      isManual: true
    };

    setPriceData(prev => {
      const updated = [newItem, ...prev];
      const keys = getStorageKeysForTab(activeTab);
      safeLocalStorageSet(keys.price, JSON.stringify({
        data: updated,
        timestamp: new Date().toISOString()
      }));
      return updated;
    });

    setManualData({
      productCode: '',
      name: '',
      originalPrice: '',
      discountPrice: activeTab === 'sticker-dong-gia-100k' ? '100.000' : '',
      nganhHang: activeTab === 'sticker-dong-gia-100k' ? 'ĐỒNG GIÁ 100K' : '',
      endDate: ''
    });
    showNotification('Đã thêm sản phẩm thủ công vào danh sách!', 'success');
  };

  const handleDeleteRow = (index: number) => {
    const itemToDelete = filteredPriceData[index];
    if (!itemToDelete) return;

    setPriceData(prev => {
      const updated = prev.filter(item => {
        return !(item.maSanPham === itemToDelete.maSanPham && 
                 item.productCode === itemToDelete.productCode && 
                 item.name === itemToDelete.name);
      });
      const keys = getStorageKeysForTab(activeTab);
      safeLocalStorageSet(keys.price, JSON.stringify({
        data: updated,
        timestamp: new Date().toISOString()
      }));
      return updated;
    });
    showNotification('Đã xóa sản phẩm khỏi danh sách!', 'success');
  };

  const handlePriceChange = (index: number, field: 'originalPrice' | 'discountPrice', value: string) => {
    const itemToUpdate = filteredPriceData[index];
    if (!itemToUpdate) return;

    // Use a unique combination of fields to identify the item in the original priceData
    const numericValue = value.replace(/[^0-9]/g, '');
    const newValue = numericValue ? parseInt(numericValue, 10) : 0;
    
    setPriceData(prev => {
      const updated = prev.map(item => {
        const matches = (item.maSanPham === itemToUpdate.maSanPham && 
                         item.productCode === itemToUpdate.productCode && 
                         item.name === itemToUpdate.name);
        if (matches) {
          return { ...item, [field]: newValue };
        }
        return item;
      });
      const keys = getStorageKeysForTab(activeTab);
      safeLocalStorageSet(keys.price, JSON.stringify({
        data: updated,
        timestamp: new Date().toISOString()
      }));
      return updated;
    });
  };

  const handleCategoryChange = (index: number, value: string) => {
    const itemToUpdate = filteredPriceData[index];
    if (!itemToUpdate) return;
    
    setPriceData(prev => {
      const updated = prev.map(item => {
        const matches = (item.maSanPham === itemToUpdate.maSanPham && 
                         item.productCode === itemToUpdate.productCode && 
                         item.name === itemToUpdate.name);
        if (matches) {
          return { ...item, nganhHang: value };
        }
        return item;
      });
      const keys = getStorageKeysForTab(activeTab);
      safeLocalStorageSet(keys.price, JSON.stringify({
        data: updated,
        timestamp: new Date().toISOString()
      }));
      return updated;
    });
  };

  const handleQuickPrint = (style: string, layout: string) => {
    const finalLayout = (style === 'giovang' || style === 'display') ? '1' : layout;
    setPrintConfig({ style, layout: finalLayout, showPromoLabel: true });
    setIsPrintModalOpen(true);
  };

  const handlePrintStickerDirect = () => {
    setIsLayoutModalOpen(true);
  };

  const renderSubTabs = () => {
    return (
      <div className="sticky top-0 z-20 bg-[#f8fafc]/95 backdrop-blur-sm pb-4 -mt-2 pt-2 overflow-x-auto no-scrollbar">
        <div className="bg-white rounded-[24px] border border-slate-200/60 p-2.5 shadow-sm flex items-center gap-3 w-fit min-w-max">
          <button
            onClick={() => setActiveTab('sticker-studio')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-studio'
                ? 'border-blue-600 bg-gradient-to-r from-[#003DA5] to-indigo-600 text-white shadow-md ring-2 ring-blue-300'
                : 'border-blue-400 bg-blue-50 text-blue-800 hover:bg-blue-100'
            }`}
          >
            <span className="text-lg">🎨</span> STICKER STUDIO
          </button>

          <button
            onClick={() => setActiveTab('all-sticker')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'all-sticker'
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <span className="text-lg">🎪</span> EVENT
          </button>
          
          <button
            onClick={() => setActiveTab('sticker-lk')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-lk'
                ? 'border-violet-400 bg-violet-50 text-violet-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700'
            }`}
          >
            <span className="text-lg">🔊</span> LOA KÉO
          </button>

          <button
            onClick={() => setActiveTab('popup-all-sp')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'popup-all-sp'
                ? 'border-fuchsia-500 bg-fuchsia-50 text-fuchsia-700 shadow-md ring-2 ring-fuchsia-200'
                : 'border-slate-200 bg-white text-slate-600 hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-700'
            }`}
          >
            <span className="text-lg">🏷️</span> POSM ALL SP
          </button>

          <button
            onClick={() => setActiveTab('sticker-ce')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-ce'
                ? 'border-blue-400 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700'
            }`}
          >
            <span className="text-lg">🏢</span> TIVI, TỦ LẠNH, MÁY GIẶT
          </button>

          <button
            onClick={() => setActiveTab('sticker-mln')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-mln'
                ? 'border-teal-400 bg-teal-50 text-teal-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700'
            }`}
          >
            <span className="text-lg">💧</span> MLN
          </button>

          <button
            onClick={() => setActiveTab('sticker-gvgs')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-gvgs'
                ? 'border-amber-400 bg-amber-50 text-amber-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700'
            }`}
          >
            <span className="text-lg">⚡</span> GVGS
          </button>

          <button
            onClick={() => setActiveTab('sticker-dcnb')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-dcnb'
                ? 'border-amber-400 bg-amber-50 text-amber-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700'
            }`}
          >
            <span className="text-lg">🍳</span> DCNB
          </button>

          <button
            onClick={() => setActiveTab('sticker-event-dmx')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-event-dmx'
                ? 'border-rose-400 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700'
            }`}
          >
            <span className="text-lg">🎪</span> EVENT ĐMX
          </button>

          <button
            onClick={() => {
              setActiveTab('sticker-dong-gia-100k');
              setEventPrintLayout('16');
              setShowEventPromoLabel(false);
              setPrintConfig({ style: 'dong_gia', layout: '16', showPromoLabel: false });
            }}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-dong-gia-100k'
                ? 'border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-400/50'
                : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700'
            }`}
          >
            <span className="text-lg">🏷️</span> ĐỒNG GIÁ 100K
          </button>

          <button
            onClick={() => setActiveTab('sticker-laptop')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-laptop'
                ? 'border-sky-500 bg-sky-50 text-sky-700 ring-2 ring-sky-400/50'
                : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700'
            }`}
          >
            <span className="text-lg">💻</span> LAPTOP
          </button>

          <button
            onClick={() => setActiveTab('sticker-san-pham-ban-chay')}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-full text-sm font-extrabold uppercase tracking-wide transition-all border-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'sticker-san-pham-ban-chay'
                ? 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-400/50'
                : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800'
            }`}
          >
            <span className="text-lg">⭐</span> SẢN PHẨM BÁN CHẠY
          </button>
        </div>
      </div>
    );
  };

  const menuItems = [
    { id: 'sticker-studio', label: 'STICKER STUDIO', icon: Sparkles, color: 'text-amber-500' },
    { id: 'all-sticker', label: 'ALL STICKER', icon: LayoutGrid, color: 'text-indigo-500' },
    { id: 'in-dia-chi', label: 'IN ĐỊA CHỈ', icon: MapPin, color: 'text-emerald-600' },
    { id: 'in-phieu-bh', label: 'IN PHIẾU BH', icon: FileText, color: 'text-sky-600' },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-utm-avo">
      <div className={`${activeTab === 'sticker-studio' ? 'w-full max-w-none p-2 sm:p-4 lg:p-5 space-y-3 sm:space-y-4' : 'max-w-[1800px] mx-auto p-4 sm:p-6 space-y-6'}`}>
        {/* Top Horizontal Navigation Bar - Mobile only (desktop uses sidebar sub-tabs) */}
        <div className="bg-white/90 backdrop-blur-xl p-2 rounded-2xl md:rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-start gap-2 overflow-x-auto no-scrollbar md:hidden">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id || 
              (item.id === 'all-sticker' && (
                activeTab === 'sticker-event-dmx' ||
                activeTab === 'sticker-dong-gia-100k' ||
                activeTab === 'sticker-event' ||
                activeTab === 'sticker-lk' ||
                activeTab === 'popup-all-sp' ||
                activeTab === 'sticker-ce' ||
                activeTab === 'sticker-mln' ||
                activeTab === 'sticker-gvgs' ||
                activeTab === 'sticker-dcnb' ||
                activeTab === 'sticker-laptop' ||
                activeTab === 'sticker-san-pham-ban-chay'
              ));
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl md:rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider whitespace-nowrap transition-all duration-300 cursor-pointer shrink-0 active:scale-95 ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20 scale-[1.02]'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/60'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-white' : 'text-slate-500'} />
                <span>{item.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* Main Content Area - Full Width */}
        <div className="w-full min-w-0">
          {pageMaintenanceState[`toolhotro_${activeTab}`] && !isUser43751Local ? (
            <div className="flex items-center justify-center h-full p-6 mt-12">
              <div className="bg-white rounded-3xl p-12 max-w-lg text-center border border-amber-200 shadow-xl w-full">
                <div className="w-24 h-24 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-amber-500 shadow-inner">
                  <AlertCircle size={48} />
                </div>
                <h1 className="text-2xl font-black text-slate-800 uppercase tracking-widest mb-4">HỆ THỐNG ĐANG BẢO TRÌ</h1>
                <p className="text-slate-500 font-medium leading-relaxed">
                  Tab này đang trong quá trình bảo trì và nâng cấp. Xin lỗi vì sự bất tiện này!
                </p>
              </div>
            </div>
          ) : (
          <AnimatePresence>
            {activeTab === 'bbkq' && (
              <motion.div
                key="bbkq"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08 }}
              >
                <BbkqTab />
              </motion.div>
            )}

            {false && (
              <motion.div
                key="all-sticker"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* 1. Sub Tabs Header */}
                {renderSubTabs()}

                {/* 2. Top layout: 2 columns for Nhập Liệu & In Thủ Công */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Card 1: NHẬP DỮ LIỆU */}
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-400 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                        <UploadCloud size={20} />
                      </div>
                      <div>
                        <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">NHẬP DỮ LIỆU</h2>
                        <p className="text-[11px] text-slate-400 font-medium">Tải file Tồn Kho & Bảng Giá để in sticker</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <input
                        type="file"
                        accept=".xlsx, .xls"
                        className="hidden"
                        ref={inventoryInputRef}
                        onChange={(e) => handleFileUpload(e, 'inventory')}
                      />
                      <button
                        onClick={() => inventoryInputRef.current?.click()}
                        className={`w-full py-3 px-4 rounded-full text-xs font-extrabold uppercase tracking-wide transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                          inventoryFile || lastUpdateInventory
                            ? 'border-2 border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600'
                            : 'border-2 border-indigo-400 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                        }`}
                      >
                        <span className="text-sm">{inventoryFile || lastUpdateInventory ? '✅' : '📥'}</span>
                        {inventoryFile || lastUpdateInventory ? 'Đã tải Tồn Kho' : 'Tải Tồn Kho'}
                      </button>

                      <input
                        type="file"
                        accept=".xlsx, .xls"
                        className="hidden"
                        ref={priceInputRef}
                        onChange={(e) => handleFileUpload(e, 'price')}
                      />
                      <button
                        onClick={() => priceInputRef.current?.click()}
                        className={`w-full py-3 px-4 rounded-full text-xs font-extrabold uppercase tracking-wide transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                          priceFile || lastUpdatePrice
                            ? 'border-2 border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600'
                            : 'border-2 border-emerald-400 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <span className="text-sm">{priceFile || lastUpdatePrice ? '✅' : '📥'}</span>
                        {priceFile || lastUpdatePrice ? 'Đã tải Bảng Giá' : 'Tải Bảng Giá'}
                      </button>

                      <button
                        onClick={handleClearData}
                        className="w-full py-3 px-4 rounded-full text-xs font-extrabold uppercase tracking-wide transition-all flex items-center justify-center gap-2 border-2 border-red-400 bg-red-50 text-red-700 hover:bg-red-100 shadow-sm cursor-pointer"
                      >
                        <span className="text-sm">🗑️</span>
                        Xóa dữ liệu
                      </button>
                    </div>
                  </div>

                  {/* Card 2: IN STICKER THỦ CÔNG */}
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-400 flex items-center justify-center text-white shadow-lg shadow-amber-100">
                          <FilePlus size={20} />
                        </div>
                        <div>
                          <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">NHẬP TAY THỦ CÔNG</h2>
                          <p className="text-[11px] text-slate-400 font-medium">Nhập trực tiếp không cần file</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Ngành hàng</label>
                          <input
                            type="text"
                            placeholder="VD: GIA DỤNG"
                            value={manualData.nganhHang}
                            onChange={(e) => setManualData(prev => ({ ...prev, nganhHang: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Mã sản phẩm</label>
                          <input
                            type="text"
                            placeholder="Mã SP..."
                            value={manualData.productCode}
                            onChange={(e) => setManualData(prev => ({ ...prev, productCode: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Tên sản phẩm</label>
                          <input
                            type="text"
                            placeholder="Tên SP..."
                            value={manualData.name}
                            onChange={(e) => setManualData(prev => ({ ...prev, name: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={handleAddManualSticker}
                          className="w-full py-3 rounded-full text-xs font-extrabold uppercase tracking-wide transition-all flex items-center justify-center gap-2 border-2 border-amber-400 bg-amber-50 text-amber-700 hover:bg-amber-100 shadow-sm"
                        >
                          <span className="text-base">📂</span> THÊM VÀO LIST
                        </button>
                        <label className="w-full py-3 rounded-full text-xs font-extrabold uppercase tracking-wide transition-all flex items-center justify-center gap-2 border-2 border-emerald-400 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 shadow-sm cursor-pointer">
                          <span className="text-base">📤</span> {"FILE EXCEL -> LIST"}
                          <input
                            type="file"
                            className="hidden"
                            accept=".xlsx, .xls"
                            onChange={(e) => {
                              handleFileUpload(e, 'price', true);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>

                      <button
                        onClick={() => {
                          const templateData = [
                            {
                              'MÃ SẢN PHẨM': 'SP001',
                              'TÊN SẢN PHẨM': 'Ví dụ Tên Sản Phẩm',
                              'GIÁ GỐC': 1000000,
                              'GIÁ SAU GIẢM': 500000
                            }
                          ];
                          const worksheet = XLSX.utils.json_to_sheet(templateData);
                          const workbook = XLSX.utils.book_new();
                          XLSX.utils.book_append_sheet(workbook, worksheet, 'StickerTemplate');
                          XLSX.writeFile(workbook, `Mau_In_Sticker_Event.xlsx`);
                          showNotification('Đã tải file Excel mẫu!', 'success');
                        }}
                        className="w-full py-3 rounded-full text-xs font-extrabold uppercase tracking-wide transition-all flex items-center justify-center gap-2 border-2 border-blue-400 bg-blue-50 text-blue-700 hover:bg-blue-100 shadow-sm"
                      >
                        <span className="text-base">📄</span> XUẤT FILE MẪU
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3. Middle layout: Full-width CHỌN KIỂU & BỐ CỤC IN */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-5">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-400 flex items-center justify-center text-white shadow-lg shadow-violet-100">
                      <Printer size={20} />
                    </div>
                    <div>
                      <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">CHỌN KIỂU & BỐ CỤC IN</h2>
                      <p className="text-[11px] text-slate-400 font-medium">Nhấp vào bố cục bên dưới mỗi kiểu để in trực tiếp</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pr-1">
                    {/* Style 1: Classic (Event) */}
                    <div className="rounded-2xl border-2 border-slate-200 hover:border-indigo-400 hover:shadow-lg transition-all overflow-hidden group flex flex-col justify-between">
                      <div className="h-[440px] bg-gradient-to-br from-slate-50 to-indigo-50/30 flex items-center justify-center overflow-hidden relative">
                        <div className="pointer-events-none select-none" style={{ transform: 'scale(0.6)', transformOrigin: 'center', width: '148.5mm', height: '105mm', flexShrink: 0 }}>
                          <Sticker
                            item={{ name: 'Quạt điều hoà DK03', originalPrice: 5490000, discountPrice: 3490000, qrData: '99999', maSanPham: 'SP001' }}
                            style="classic"
                            layout="4"
                            showPromoLabel={true}
                          />
                        </div>
                      </div>
                      <div className="p-3 bg-white border-t border-slate-100">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-2 text-center">Kiểu Event</h4>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { layout: '1', label: '1 / Trang' },
                            { layout: '2', label: '2 / Trang' },
                            { layout: '4', label: '4 / Trang' },
                            { layout: '8', label: '8 / Trang' }
                          ].map((s) => (
                            <button
                              key={s.layout}
                              onClick={() => { setPrintConfig({ style: 'classic', layout: s.layout, showPromoLabel: true }); setIsPrintModalOpen(true); }}
                              disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                              className="w-full py-3 px-3 rounded-full text-xs font-black uppercase tracking-wide transition-all flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-sm disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              🖨️ {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Style 2: Modern (Giá Quạt) */}
                    <div className="rounded-2xl border-2 border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all overflow-hidden group flex flex-col justify-between">
                      <div className="h-[440px] bg-gradient-to-br from-slate-50 to-blue-50/30 flex items-center justify-center overflow-hidden relative">
                        <div className="pointer-events-none select-none" style={{ transform: 'scale(0.6)', transformOrigin: 'center', width: '148.5mm', height: '105mm', flexShrink: 0 }}>
                          <Sticker
                            item={{ name: 'Quạt điều hoà DK03', originalPrice: 5490000, discountPrice: 3490000, qrData: '99999', maSanPham: 'SP001' }}
                            style="modern"
                            layout="4"
                            showPromoLabel={true}
                          />
                        </div>
                      </div>
                      <div className="p-3 bg-white border-t border-slate-100">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-2 text-center">Kiểu Giá Quạt</h4>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { layout: '1', label: '1 / Trang' },
                            { layout: '2', label: '2 / Trang' },
                            { layout: '4', label: '4 / Trang' },
                            { layout: '8', label: '8 / Trang' }
                          ].map((s) => (
                            <button
                              key={s.layout}
                              onClick={() => { setPrintConfig({ style: 'modern', layout: s.layout, showPromoLabel: true }); setIsPrintModalOpen(true); }}
                              disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                              className="w-full py-3 px-3 rounded-full text-xs font-black uppercase tracking-wide transition-all flex items-center justify-center gap-1 bg-blue-500 hover:bg-blue-600 text-white shadow-sm disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              🖨️ {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Style 3: Display (Hàng Trưng Bày) */}
                    <div className="rounded-2xl border-2 border-slate-200 hover:border-emerald-400 hover:shadow-lg transition-all overflow-hidden group flex flex-col justify-between">
                      <div className="h-[440px] bg-gradient-to-br from-slate-50 to-emerald-50/30 flex items-center justify-center overflow-hidden relative">
                        <div className="pointer-events-none select-none" style={{ transform: 'scale(0.5)', transformOrigin: 'center', width: '148.5mm', height: '210mm', flexShrink: 0 }}>
                          <Sticker
                            item={{ name: 'Quạt điều hoà DK03', originalPrice: 5490000, discountPrice: 3490000, maSanPham: 'SP001' }}
                            style="display"
                            layout="1"
                            showPromoLabel={false}
                          />
                        </div>
                      </div>
                      <div className="p-3 bg-white border-t border-slate-100">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-2 text-center">Hàng Trưng Bày</h4>
                        <button
                          onClick={() => { setPrintConfig({ style: 'display', layout: '1', showPromoLabel: false }); setIsPrintModalOpen(true); }}
                          disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                          className="w-full py-3.5 px-3 rounded-full text-xs font-black uppercase tracking-wide transition-all flex items-center justify-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          🖨️ A5 ĐỨNG
                        </button>
                      </div>
                    </div>


                  </div>

                  {combinedPriceData.length > 0 && (
                    <div className="mt-4 flex items-center justify-center gap-3 py-2 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                        Đã chọn: {selectedIndices.length} / {filteredPriceData.length} sản phẩm
                      </span>
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-wider">
                        (Tổng: {selectedIndices.reduce((sum, idx) => sum + (printQuantities[idx] || 1), 0)} sticker)
                      </span>
                    </div>
                  )}
                </div>

                {/* 3. Section: BỘ LỌC TỒN KHO & BẢNG DỮ LIỆU */}
                <div className="space-y-4">
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">BỘ LỌC TỒN KHO</h3>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            checked={filters.onlyInventory}
                            onChange={(e) => setFilters(prev => ({ ...prev, onlyInventory: e.target.checked }))}
                          />
                          <span className="text-xs font-medium text-slate-600">Có trong tồn kho</span>
                        </label>
                      </div>
                      <button
                        onClick={() => {
                          setFilters({ maSieuThi: '', nganhHang: '', nhomHang: [], onlyInventory: false, selectedQrs: null, sortOrder: '' });
                          setPrintQuantity('');
                        }}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Xóa bộ lọc
                      </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Ngành hàng</label>
                        <select
                          value={filters.nganhHang}
                          onChange={(e) => setFilters(prev => ({ ...prev, nganhHang: e.target.value, nhomHang: [] }))}
                          className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">Tất cả</option>
                          {uniqueNganhHang.map(nganh => (
                            <option key={nganh} value={nganh}>{nganh}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Sắp xếp giá</label>
                        <select
                          value={filters.sortOrder}
                          onChange={(e) => setFilters(prev => ({ ...prev, sortOrder: e.target.value }))}
                          className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">Mặc định</option>
                          <option value="asc">Thấp → Cao</option>
                          <option value="desc">Cao → Thấp</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Số lượng cần in</label>
                        <div className="flex gap-1.5">
                          <input
                            type="number"
                            min="0"
                            max={filteredPriceData.length}
                            placeholder="VD: 5"
                            value={printQuantity}
                            onChange={(e) => setPrintQuantity(e.target.value)}
                            className="w-full bg-white border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <button
                            onClick={() => {
                              const qty = parseInt(printQuantity);
                              if (!isNaN(qty) && qty >= 0) {
                                const count = Math.min(qty, filteredPriceData.length);
                                setSelectedIndices(Array.from({ length: count }, (_, i) => i));
                              }
                            }}
                            className="bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-xl text-[10px] font-bold hover:bg-indigo-100 transition-colors shrink-0"
                          >
                            Chọn
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Tổng</label>
                        <div className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-700">
                          {filteredPriceData.length} / {combinedPriceData.length} SP
                        </div>
                      </div>
                    </div>
                  </div>

                  {priceData.length > 0 ? (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[500px]">
                      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                            <FilePlus size={16} />
                          </div>
                          <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">DỮ LIỆU BẢNG GIÁ</h3>
                        </div>
                      </div>
                      <div className="overflow-auto flex-1 p-0">
                        <table className="w-full text-left border-collapse border border-slate-200 min-w-[800px]">
                          <thead className="sticky top-0 z-10">
                            <tr className="bg-slate-100 shadow-sm">
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 w-10 text-center">
                                <input
                                  type="checkbox"
                                  className="w-3.5 h-3.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                  checked={filteredPriceData.length > 0 && selectedIndices.length === filteredPriceData.length}
                                  onChange={handleSelectAll}
                                />
                              </th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">STT</th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-center">SL IN</th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-center w-28">
                                <div className="flex flex-col items-center gap-1">
                                  <span>Tồn kho</span>
                                  <button
                                    type="button"
                                    onClick={handleSetPrintQtyToInventoryAll}
                                    className="px-1.5 py-0.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-[6px] text-[8px] font-black uppercase tracking-wider scale-90"
                                    title="In theo tồn kho cho tất cả sản phẩm hiển thị"
                                  >
                                    In theo tồn ALL
                                  </button>
                                </div>
                              </th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Mã SP</th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Tên sản phẩm</th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Ngành hàng</th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-right w-28">Giá gốc</th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-right w-28">Giá giảm</th>
                              <th className="py-2.5 px-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-center w-8">Xóa</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {pagedPriceData.map(({ item, globalIndex: index }) => (
                              <tr key={item.id || index} className={`hover:bg-slate-50 transition-colors ${item.isManual ? 'bg-amber-50/30' : ''}`}>
                                <td className="py-2 px-3 text-center">
                                  <input
                                    type="checkbox"
                                    className="w-3.5 h-3.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                    checked={selectedIndices.includes(index)}
                                    onChange={() => handleSelectRow(index)}
                                  />
                                </td>
                                <td className="py-2 px-3 text-xs font-medium text-slate-500">{index + 1}</td>
                                <td className="py-2 px-3 text-center">
                                  <input
                                    type="number"
                                    min="0"
                                    className="w-12 bg-white border border-slate-200 text-slate-700 py-1 px-1 rounded-lg text-[10px] font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center"
                                    value={printQuantities[index] ?? 0}
                                    onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 0)}
                                  />
                                </td>
                                <td className="py-2 px-3 text-center text-xs font-black text-slate-600 bg-slate-50/50">
                                  {item.tonKho ?? 0}
                                </td>
                                <td className="py-2 px-3 text-xs font-bold text-indigo-600">{item.maSanPham || item.productCode || '-'}</td>
                                <td className="py-2 px-3 text-xs font-bold text-slate-800">{item.name}</td>
                                <td className="py-2 px-3 text-left">
                                  <input
                                    type="text"
                                    className="w-28 bg-white border border-slate-100 text-slate-700 py-0.5 px-1.5 rounded-lg text-[11px] font-bold focus:border-slate-300"
                                    value={item.nganhHang || ''}
                                    onChange={(e) => handleCategoryChange(index, e.target.value)}
                                    placeholder="Tên ngành hàng..."
                                  />
                                </td>
                                <td className="py-2 px-3 text-right">
                                  <input
                                    type="text"
                                    className="w-24 bg-white border border-slate-100 text-slate-700 py-0.5 px-1.5 rounded-lg text-[11px] font-bold text-right focus:border-slate-300"
                                    value={Number(item.originalPrice || 0).toLocaleString('vi-VN') + ' đ'}
                                    onFocus={(e) => e.target.select()}
                                    onChange={(e) => handlePriceChange(index, 'originalPrice', e.target.value)}
                                  />
                                </td>
                                <td className="py-2 px-3 text-right">
                                  <input
                                    type="text"
                                    className="w-24 bg-white border border-slate-100 text-red-600 py-0.5 px-1.5 rounded-lg text-[11px] font-bold text-right focus:border-slate-300"
                                    value={Number(item.discountPrice || 0).toLocaleString('vi-VN') + ' đ'}
                                    onFocus={(e) => e.target.select()}
                                    onChange={(e) => handlePriceChange(index, 'discountPrice', e.target.value)}
                                  />
                                </td>
                                <td className="py-2 px-3 text-center">
                                  <button
                                    onClick={() => handleDeleteRow(index)}
                                    className="text-slate-400 hover:text-red-500 transition-colors"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Pagination Bar Mobile */}
                      <div className="p-2.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                          <select
                            value={tablePageSize}
                            onChange={(e) => {
                              setTablePageSize(Number(e.target.value));
                              setTableCurrentPage(1);
                            }}
                            className="bg-white border border-slate-300 rounded px-1.5 py-0.5 text-[11px] font-black text-slate-700 focus:outline-none"
                          >
                            <option value={50}>50 dòng</option>
                            <option value={100}>100 dòng</option>
                            <option value={200}>200 dòng</option>
                            <option value={99999}>Tất cả ({filteredPriceData.length})</option>
                          </select>
                          <span>
                            {filteredPriceData.length === 0 ? '0' : `${(tableCurrentPage - 1) * tablePageSize + 1}-${Math.min(tableCurrentPage * tablePageSize, filteredPriceData.length)}`} / {filteredPriceData.length} SP
                          </span>
                        </div>

                        {totalTablePages > 1 && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={tableCurrentPage <= 1}
                              onClick={() => setTableCurrentPage(prev => Math.max(1, prev - 1))}
                              className="px-2 py-0.5 text-[11px] font-bold rounded border border-slate-200 bg-white disabled:opacity-40"
                            >
                              ‹ Trước
                            </button>
                            <span className="px-2 py-0.5 text-[10px] font-black bg-emerald-600 text-white rounded">
                              {tableCurrentPage}/{totalTablePages}
                            </span>
                            <button
                              type="button"
                              disabled={tableCurrentPage >= totalTablePages}
                              onClick={() => setTableCurrentPage(prev => Math.min(totalTablePages, prev + 1))}
                              className="px-2 py-0.5 text-[11px] font-bold rounded border border-slate-200 bg-white disabled:opacity-40"
                            >
                              Sau ›
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-center">
                      <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center mx-auto mb-4">
                        <Info size={28} className="text-indigo-400" />
                      </div>
                      <h3 className="text-base font-black text-slate-700 mb-2">Chưa có dữ liệu</h3>
                      <p className="text-xs text-slate-400 font-medium max-w-md mx-auto">
                        Hãy tải file <strong>Tồn Kho</strong> và <strong>Bảng Giá</strong> từ khu vực phía trên để hiển thị danh sách sản phẩm tại đây.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}


            {activeTab === 'sticker-studio' && (
              <motion.div
                key="sticker-studio"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
              >
                <StickerDesignStudio />
              </motion.div>
            )}

            {activeTab === 'sticker-mau' && (
              <motion.div
                key="sticker-mau"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <StickerTemplateTab />
              </motion.div>
            )}

            {(activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-event' || activeTab === 'sticker' || activeTab === 'sticker-lk' || activeTab === 'popup-all-sp' || activeTab === 'sticker-ce' || activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' || activeTab === 'sticker-dcnb' || activeTab === 'sticker-laptop' || activeTab === 'sticker-san-pham-ban-chay') && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {(activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-event' || activeTab === 'sticker-lk' || activeTab === 'popup-all-sp' || activeTab === 'sticker-ce' || activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' || activeTab === 'sticker-dcnb' || activeTab === 'sticker-laptop' || activeTab === 'sticker-san-pham-ban-chay') && renderSubTabs()}

                {/* Bộ chuyển đổi chế độ cho Tab GVGS: Bảng tổng hợp theo mẫu vs In tem */}
                {activeTab === 'sticker-gvgs' && (
                  <div className="bg-white/95 backdrop-blur-md rounded-2xl p-2 sm:p-2.5 border border-amber-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3 -mt-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setGvgsViewMode('report');
                          safeLocalStorageSet('gvgs_active_view_mode', 'report');
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight transition-all cursor-pointer ${
                          gvgsViewMode === 'report'
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <BarChart3 size={15} />
                        <span>Bảng Tổng Hợp Theo Mẫu</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setGvgsViewMode('print');
                          safeLocalStorageSet('gvgs_active_view_mode', 'print');
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight transition-all cursor-pointer ${
                          gvgsViewMode === 'print'
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <Printer size={15} />
                        <span>Công Cụ In Tem Giá GVGS</span>
                      </button>
                    </div>

                    <div className="text-[11px] font-bold text-amber-900 hidden sm:flex items-center gap-1.5">
                      <span>⚡</span>
                      <span>Chương trình Giờ Vàng Giá Sốc Cụm Cà Mau</span>
                    </div>
                  </div>
                )}

                {activeTab === 'sticker-gvgs' && gvgsViewMode === 'report' ? (
                  <GvgsEfficiencyReportTable externalProducts={combinedPriceData} />
                ) : activeTab === 'sticker-laptop' ? (
                  <LaptopStickerTab />
                ) : activeTab === 'sticker-san-pham-ban-chay' ? (
                  <BestSellerStickerTab />
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column */}
              {activeTab !== 'sticker-dcnb' && activeTab !== 'sticker-event-dmx' && (
                <div className="col-span-1 space-y-6">
                  {activeTab !== 'sticker-dong-gia-100k' && activeTab !== 'popup-all-sp' && (activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-event' || activeTab === 'sticker-ce' || activeTab === 'sticker-lk' || activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs') && (
                  /* Card 1: Thông tin & Nhập dữ liệu */
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-slate-700">Thông tin người in <span className="text-red-500">*</span></h3>
                      <button 
                        onClick={handleClearData}
                        className="flex items-center gap-1 text-red-500 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={14} />
                        <span className="text-xs font-medium">Xóa dữ liệu</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mb-6">
                      <span className="text-2xl font-black text-slate-800">43751</span>
                      <button className="text-sm text-blue-600 hover:underline">(Sửa)</button>
                    </div>

                    <div className="h-px bg-slate-100 w-full mb-6"></div>

                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-slate-700">Nhập dữ liệu (Admin)</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="file" 
                        accept=".xlsx, .xls" 
                        className="hidden" 
                        ref={inventoryInputRef}
                        onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
                        onChange={(e) => handleFileUpload(e, 'inventory')}
                      />
                      <button 
                        onClick={() => inventoryInputRef.current?.click()}
                        className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all relative ${
                          inventoryFile || lastUpdateInventory
                            ? 'border-indigo-200 bg-indigo-50 text-indigo-700' 
                            : 'border-indigo-100 bg-indigo-50/50 text-indigo-600 hover:bg-indigo-50'
                        }`}
                      >
                        {inventoryFile || lastUpdateInventory ? <CheckCircle2 size={24} strokeWidth={1.5} className="text-indigo-500" /> : <Archive size={24} strokeWidth={1.5} />}
                        <div className="text-center">
                          <div className="text-[10px] font-black uppercase tracking-wider">{inventoryFile || lastUpdateInventory ? 'Đã tải Tồn Kho' : 'Tải Tồn Kho'}</div>
                          {lastUpdateInventory && !inventoryFile && <div className="text-[8px] font-bold text-indigo-400 mt-1">Cập nhật: {lastUpdateInventory}</div>}
                          {inventoryFile && <div className="text-[8px] font-bold text-indigo-400 mt-1 truncate max-w-[80px]">{inventoryFile.name}</div>}
                        </div>
                      </button>

                      {activeTab === 'sticker-event-dmx' || activeTab === 'sticker-gvgs' ? (
                        <button 
                          onClick={handleSyncGoogleSheet}
                          disabled={isSyncing}
                          className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all relative ${
                            isSyncing
                              ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                              : (priceData.length > 0 || lastUpdatePrice)
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/50'
                                : 'border-emerald-200 bg-emerald-50/20 text-emerald-600 hover:bg-emerald-50/50'
                          }`}
                        >
                          {isSyncing ? (
                            <Loader2 size={24} strokeWidth={1.5} className="animate-spin text-emerald-500" />
                          ) : (
                            <RefreshCw size={24} strokeWidth={1.5} className="text-emerald-500" />
                          )}
                          <div className="text-center">
                            <div className="text-[10px] font-black uppercase tracking-wider">
                              {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ Google Sheet'}
                            </div>
                            {lastUpdatePrice && !isSyncing && <div className="text-[8px] font-bold text-emerald-500 mt-1">Cập nhật: {lastUpdatePrice}</div>}
                            {!lastUpdatePrice && !isSyncing && <div className="text-[8px] font-bold text-emerald-500 mt-1">Yêu cầu đồng bộ</div>}
                          </div>
                        </button>
                      ) : (
                        <>
                          <input 
                            type="file" 
                            accept=".xlsx, .xls" 
                            className="hidden" 
                            ref={priceInputRef}
                            onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
                            onChange={(e) => handleFileUpload(e, 'price')}
                          />
                          <button 
                            onClick={() => priceInputRef.current?.click()}
                            className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-dashed transition-all relative ${
                              priceFile || lastUpdatePrice
                                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                                : 'border-emerald-300 bg-emerald-50/30 text-emerald-600 hover:bg-emerald-50/50'
                            }`}
                          >
                            {priceFile || lastUpdatePrice ? <CheckCircle2 size={24} strokeWidth={1.5} className="text-emerald-500" /> : <FilePlus size={24} strokeWidth={1.5} />}
                            <div className="text-center">
                              <div className="text-[10px] font-black uppercase tracking-wider">
                                {priceFile || lastUpdatePrice 
                                  ? (activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' ? 'Đã tải Bảng Giá Mẫu 99' : activeTab === 'sticker-ce' ? 'Đã tải Bảng Giá Mẫu 97' : (activeTab === 'sticker-lk' || activeTab === 'popup-all-sp') ? 'Đã tải Bảng Giá Mẫu 78' : 'Đã tải Bảng Giá Mẫu 81')
                                  : (activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' ? 'Tải Bảng Giá Mẫu 99' : activeTab === 'sticker-ce' ? 'Tải Bảng Giá Mẫu 97' : (activeTab === 'sticker-lk' || activeTab === 'popup-all-sp') ? 'Tải Bảng Giá Mẫu 78' : 'Tải Bảng Giá Mẫu 81')}
                              </div>
                              {lastUpdatePrice && !priceFile && <div className="text-[8px] font-bold text-emerald-500 mt-1">Cập nhật: {lastUpdatePrice}</div>}
                              {priceFile && <div className="text-[8px] font-bold text-emerald-500 mt-1 truncate max-w-[80px]">{priceFile.name}</div>}
                            </div>
                          </button>
                        </>
                      )}
                    </div>

                    {(activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-ce' || activeTab === 'sticker-lk' || activeTab === 'popup-all-sp' || activeTab === 'sticker-event' || activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs') && (
                      <div className="mt-3">
                        <button
                          onClick={handleStartScanner}
                          className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md shadow-indigo-100 uppercase tracking-wider"
                        >
                          <Scan size={16} /> Quét QR Điện thoại
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Hướng dẫn sử dụng GVGS */}
                {activeTab === 'sticker-gvgs' && (
                  <div className="bg-[#fefcf3] border-2 border-amber-200/80 rounded-3xl p-6 shadow-sm space-y-4 animate-fade-in">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-black text-xl shadow-xs shrink-0">
                        💡
                      </div>
                      <div>
                        <h4 className="text-base md:text-lg font-black uppercase tracking-tight text-amber-950">
                          HƯỚNG DẪN SỬ DỤNG TOOL GVGS
                        </h4>
                      </div>
                    </div>
                    <div className="p-5 bg-white rounded-3xl border border-amber-100 shadow-xs space-y-4 leading-relaxed">
                      <p className="text-sm md:text-base font-bold text-slate-800">
                        👉 <span className="font-black text-amber-900">Thao tác:</span> Anh chị chỉ cần chọn khổ giấy cần in <span className="font-black text-indigo-700 bg-indigo-50 px-3 py-1 rounded-xl border border-indigo-200 text-sm md:text-base shadow-xs inline-block my-0.5">A5</span> hoặc <span className="font-black text-indigo-700 bg-indigo-50 px-3 py-1 rounded-xl border border-indigo-200 text-sm md:text-base shadow-xs inline-block my-0.5">A4</span> sau đó bấm in là được.
                      </p>
                      <p className="text-xs md:text-sm font-bold text-amber-900/90 pt-3.5 border-t border-amber-100">
                        ✨ Giá được <strong className="font-black text-amber-950 text-sm md:text-base">43751</strong> cập nhật vào <strong className="font-black text-amber-950 text-sm md:text-base">Thứ 5 hàng tuần</strong> và có dòng thông báo màu xanh trên màn hình.
                      </p>
                    </div>
                  </div>
                )}

                {/* Card 2: Nhập thủ công */}
                {activeTab !== 'sticker-dcnb' && activeTab !== 'sticker-event-dmx' && activeTab !== 'sticker-gvgs' && (
                  activeTab === 'sticker-dong-gia-100k' ? (
                    <div className="bg-white rounded-3xl shadow-sm border border-amber-200/80 p-5 space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                            <Tag size={18} />
                          </div>
                          <div>
                            <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                              CẤU HÌNH IN TEM ĐỒNG GIÁ
                            </h3>
                            <p className="text-[10.5px] font-bold text-slate-400">
                              Nhập ô chữ và số tiền để in nhanh 16 tem / trang A4 ngang
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setDongGiaTitle('ĐỒNG GIÁ');
                            setDongGiaPrice('100.000');
                            setDongGiaQuantity(16);
                            safeLocalStorageSet('rtst_dong_gia_title', 'ĐỒNG GIÁ');
                            safeLocalStorageSet('rtst_dong_gia_price', '100.000');
                            safeLocalStorageSet('rtst_dong_gia_quantity', '16');
                          }}
                          className="flex items-center gap-1 text-slate-400 hover:text-amber-600 transition-colors text-xs font-bold cursor-pointer"
                          title="Đặt lại mặc định"
                        >
                          <RotateCcw size={13} />
                          <span>Mặc định 100K</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {/* Ô chữ: "ĐỒNG GIÁ" */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                            <span>🏷️</span> Ô Chữ Tiêu Đề
                          </label>
                          <input
                            type="text"
                            value={dongGiaTitle}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDongGiaTitle(val);
                              safeLocalStorageSet('rtst_dong_gia_title', val);
                            }}
                            placeholder="ĐỒNG GIÁ"
                            className="w-full bg-amber-50/40 border-2 border-amber-200/80 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 text-amber-950 py-2.5 px-3.5 rounded-2xl text-sm font-black focus:outline-none transition-all shadow-sm uppercase"
                          />
                          <span className="text-[10px] font-bold text-slate-400 block pl-1">
                            * Hiển thị ở phần tiêu đề trên sticker
                          </span>
                        </div>

                        {/* Ô nhập: "SỐ TIỀN" */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                            <span>💰</span> Ô Nhập Số Tiền (VNĐ)
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              value={dongGiaPrice}
                              onChange={(e) => {
                                const formatted = formatPriceInput(e.target.value);
                                setDongGiaPrice(formatted);
                                safeLocalStorageSet('rtst_dong_gia_price', formatted);
                              }}
                              placeholder="100.000"
                              className="w-full bg-amber-50/40 border-2 border-amber-200/80 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 text-red-600 py-2.5 px-3.5 rounded-2xl text-base font-black focus:outline-none transition-all shadow-sm text-right pr-8"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
                              đ
                            </span>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 block pl-1">
                            * Số tiền to nổi bật ở giữa tem sticker
                          </span>
                        </div>
                      </div>

                      {/* Số lượng tem in */}
                      <div className="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-black text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                            <span>🖨️</span> Số lượng tem in:
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              max={500}
                              value={dongGiaQuantity}
                              onChange={(e) => {
                                const q = Math.max(1, parseInt(e.target.value) || 1);
                                setDongGiaQuantity(q);
                                safeLocalStorageSet('rtst_dong_gia_quantity', q.toString());
                              }}
                              className="w-20 bg-white border border-slate-300 text-slate-800 py-1 px-2.5 rounded-xl text-xs font-black text-center focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                            <span className="text-xs font-black text-slate-500">
                              tem ({Math.ceil(dongGiaQuantity / 16)} trang A4)
                            </span>
                          </div>
                        </div>

                        {/* Nút chọn nhanh số lượng */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {[16, 32, 48, 64].map((qty) => (
                            <button
                              key={qty}
                              type="button"
                              onClick={() => {
                                setDongGiaQuantity(qty);
                                safeLocalStorageSet('rtst_dong_gia_quantity', qty.toString());
                              }}
                              className={`py-1.5 px-1 rounded-xl text-[10.5px] font-black tracking-tight border transition-all cursor-pointer ${
                                dongGiaQuantity === qty
                                  ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm ring-1 ring-amber-400'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50 hover:border-amber-300'
                              }`}
                            >
                              {qty} tem ({qty / 16} trg)
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Nút in nhanh trực tiếp */}
                      <button
                        onClick={() => {
                          setEventPrintLayout('16');
                          setPrintConfig({ style: 'dong_gia', layout: '16', showPromoLabel: false });
                          setIsPrintModalOpen(true);
                        }}
                        className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                      >
                        <Printer size={18} />
                        <span>BẤM ĐỂ IN NGAY ({dongGiaQuantity} TEM / {Math.ceil(dongGiaQuantity / 16)} TRANG A4)</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* THẺ GIỎ IN POSM ALL SP */}
                      {activeTab === 'popup-all-sp' && (
                        <div className="bg-white rounded-3xl shadow-sm border-2 border-emerald-500/40 p-5 space-y-4 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-emerald-100/60 to-teal-100/30 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none"></div>

                          <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                                <ShoppingCart size={22} />
                              </div>
                              <div>
                                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight flex items-center gap-1.5">
                                  GIỎ IN POSM ALL SP
                                </h3>
                                <p className="text-[11px] text-slate-500 font-bold flex items-center gap-1 mt-0.5">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                  Siêu thị: <span className="text-emerald-700 font-black">{currentStoreId && currentStoreId !== 'ALL' ? currentStoreId : 'Siêu thị đang chọn'}</span>
                                </p>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Realtime Sync
                            </span>
                          </div>

                          {/* Thống kê giỏ */}
                          <div className="grid grid-cols-2 gap-2 text-center">
                            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5">
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sản phẩm</div>
                              <div className="text-xl font-black text-slate-800 mt-0.5">{posmCartItems.length}</div>
                            </div>
                            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-2.5">
                              <div className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Tổng tem in</div>
                              <div className="text-xl font-black text-emerald-700 mt-0.5">{totalPosmCartStickers}</div>
                            </div>
                          </div>

                          {/* Nút Mở Giỏ In & Quét QR */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setIsPosmCartModalOpen(true)}
                              className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-md shadow-emerald-500/25 active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <ShoppingCart size={16} />
                              <span>MỞ GIỎ IN</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsPosmQrScannerOpen(true)}
                              className="w-full py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-black text-xs uppercase tracking-wider rounded-2xl shadow-xs active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                              title="Quét mã QR sản phẩm để tự động nhận dạng và thêm vào giỏ in"
                            >
                              <Scan size={16} className="text-emerald-700 animate-pulse" />
                              <span>QUÉT QR MÃ SP</span>
                            </button>
                          </div>

                          {/* Nút Khôi phục giỏ đã xóa nếu có lịch sử */}
                          {posmDeletedCarts.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setIsPosmHistoryModalOpen(true)}
                              className="w-full py-2 px-3 bg-amber-50 hover:bg-amber-100/80 text-amber-800 border border-amber-300/80 rounded-2xl text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs hover:border-amber-400"
                              title="Xem danh sách các giỏ in đã xóa và khôi phục lại"
                            >
                              <RotateCcw size={13} className="text-amber-600" />
                              <span>Lịch sử đã xóa / Khôi phục ({posmDeletedCarts.length})</span>
                            </button>
                          )}

                          {/* Danh sách xem nhanh 2 sản phẩm gần nhất nếu có */}
                          {posmCartItems.length > 0 && (
                            <div className="space-y-1.5 pt-1 border-t border-slate-100">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                <span>Sản phẩm trong giỏ:</span>
                                <button 
                                  type="button" 
                                  onClick={handleClearPosmCart} 
                                  className="text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors text-[10px]"
                                >
                                  <Trash2 size={11} /> Xóa giỏ
                                </button>
                              </div>
                              <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                                {posmCartItems.slice(0, 3).map((item) => (
                                  <div key={item.id} className="text-xs bg-slate-50 border border-slate-200/60 rounded-xl p-2 flex items-center justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                      <div className="font-bold text-slate-800 truncate">{item.name}</div>
                                      <div className="text-[10px] text-rose-600 font-black">
                                        {Number(item.discountPrice || 0).toLocaleString('vi-VN')}đ • {item.quantity || 1} tem
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveFromPosmCart(item.id)}
                                      className="text-slate-400 hover:text-red-500 p-1"
                                      title="Xóa"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                ))}
                                {posmCartItems.length > 3 && (
                                  <div className="text-[10px] text-center text-slate-400 font-semibold py-0.5">
                                    + còn {posmCartItems.length - 3} sản phẩm khác trong giỏ
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* KHỐI ĐỒNG BỘ GOOGLE SHEET & TÌM KIẾM NHANH CHO TAB POSM ALL SP */}
                      {activeTab === 'popup-all-sp' && (
                        <div className="bg-white rounded-3xl shadow-sm border-2 border-emerald-500/30 p-5 space-y-4 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                          
                          <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-2">
                              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                                <FileSpreadsheet size={20} />
                              </div>
                              <div>
                                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight flex items-center gap-1.5">
                                  ĐỒNG BỘ GOOGLE SHEET
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">ALL SP</span>
                                </h3>
                                <p className="text-[11px] text-slate-400 font-medium">Data nạp sẵn từ bảng tính Google Sheet</p>
                              </div>
                            </div>
                            <a 
                              href="https://docs.google.com/spreadsheets/d/10lNW3vdP6Y3IOao2ZsLCza-71s0Pxi5Bz1X9tlcztWo/edit?usp=sharing"
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Mở Google Sheet trên tab mới"
                              className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:text-emerald-700 hover:underline bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200 transition-colors"
                            >
                              <span>Mở Sheet</span>
                              <ExternalLink size={12} />
                            </a>
                          </div>

                          {/* Nút Đồng Bộ Google Sheet */}
                          <div className="flex flex-col sm:flex-row items-center gap-2.5">
                            <button
                              type="button"
                              onClick={handleSyncGoogleSheetAllSp}
                              disabled={isSyncingSheet}
                              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-md shadow-emerald-500/20 active:scale-98 transition-all disabled:opacity-60 cursor-pointer"
                            >
                              <RefreshCw size={16} className={isSyncingSheet ? 'animate-spin' : ''} />
                              <span>{isSyncingSheet ? 'ĐANG TẢI DỮ LIỆU...' : 'ĐỒNG BỘ VỚI GG SHEET'}</span>
                            </button>
                          </div>

                          {/* Trạng thái dữ liệu */}
                          <div className="flex items-center justify-between text-[11px] bg-slate-50 border border-slate-200/80 px-3 py-2 rounded-xl">
                            <div className="flex items-center gap-1.5 font-bold text-slate-700">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                              <span>Đã nạp: <strong className="text-emerald-600 font-black">{googleSheetProducts.length}</strong> SP</span>
                            </div>
                            {lastSyncTime && (
                              <span className="text-[10px] text-slate-400 font-medium">Lúc: {lastSyncTime}</span>
                            )}
                          </div>

                          {/* Ô Tìm Kiếm Mã SP hoặc Tên SP */}
                          <div className="relative" ref={searchDropdownRef}>
                            <label className="text-[11px] font-extrabold text-slate-700 uppercase tracking-tight block mb-1.5">
                              🔍 Tìm kiếm mã SP hoặc tên SP:
                            </label>
                            <div className="relative">
                              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                              <input 
                                type="text"
                                placeholder="Gõ mã hoặc tên SP để chọn (VD: TV001, MK-2120C, Tủ lạnh...)"
                                value={productSearchQuery}
                                onChange={(e) => {
                                  setProductSearchQuery(e.target.value);
                                  setIsSearchDropdownOpen(true);
                                }}
                                onFocus={() => setIsSearchDropdownOpen(true)}
                                className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all shadow-inner"
                              />
                              {productSearchQuery && (
                                <button 
                                  type="button"
                                  onClick={() => setProductSearchQuery('')}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>

                            {/* Dropdown danh sách gợi ý tìm kiếm */}
                            {isSearchDropdownOpen && (
                              <div className="absolute left-0 right-0 top-full mt-1.5 max-h-72 overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl z-50 divide-y divide-slate-100">
                                {filteredGoogleSheetProducts.length === 0 ? (
                                  <div className="p-4 text-center text-xs text-slate-400">
                                    Không tìm thấy sản phẩm nào khớp với từ khóa "{productSearchQuery}"
                                  </div>
                                ) : (
                                  filteredGoogleSheetProducts.map((p, idx) => (
                                    <div 
                                      key={p.id || idx}
                                      onClick={() => handleSelectProductFromSearch(p)}
                                      className="p-3 hover:bg-emerald-50/60 cursor-pointer transition-colors flex items-center justify-between gap-3 group"
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                          {p.productCode && (
                                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                                              {p.productCode}
                                            </span>
                                          )}
                                          <span className="text-xs font-bold text-slate-800 truncate group-hover:text-emerald-700">
                                            {p.name}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                          {p.originalPrice > 0 && (
                                            <span className="text-[10px] text-slate-400 line-through">
                                              {p.originalPrice.toLocaleString('vi-VN')}đ
                                            </span>
                                          )}
                                          <span className="text-[11px] font-black text-rose-600">
                                            {p.discountPrice ? `${p.discountPrice.toLocaleString('vi-VN')}đ` : 'Chưa có giá'}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleSelectProductFromSearch(p);
                                          }}
                                          title="Đổ dữ liệu vào ô nhập tay để sửa giá gốc/giá giảm"
                                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-colors cursor-pointer"
                                        >
                                          Sửa giá
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleAddToCartPosm(p, 1);
                                          }}
                                          title="Thêm ngay 1 tem vào Giỏ In POSM"
                                          className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-[10.5px] transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                                        >
                                          <ShoppingCart size={12} />
                                          <span>+ Giỏ</span>
                                        </button>
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                          <FilePlus size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-tight">
                          NHẬP TAY THỦ CÔNG
                        </h3>
                        </div>
                        <button 
                          onClick={handleClearData}
                          className="flex items-center gap-1 text-red-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={14} />
                          <span className="text-xs font-medium">Xóa dữ liệu</span>
                        </button>
                      </div>
                      
                      <div className="space-y-3">
                        {activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' ? (
                          <>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Ngành hàng</label>
                                <input 
                                  type="text"
                                  placeholder={activeTab === 'sticker-gvgs' ? "VD: GIỜ VÀNG GIÁ SỐC" : "VD: MÁY LỌC NƯỚC"}
                                  value={manualData.nganhHang}
                                  onChange={(e) => setManualData(prev => ({ ...prev, nganhHang: e.target.value }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Tên sản phẩm</label>
                                <input 
                                  type="text"
                                  placeholder="Tên SP..."
                                  value={manualData.name}
                                  onChange={(e) => setManualData(prev => ({ ...prev, name: e.target.value }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Giá gốc</label>
                                <input 
                                  type="text"
                                  placeholder="Giá gốc..."
                                  value={manualData.originalPrice}
                                  onChange={(e) => setManualData(prev => ({ ...prev, originalPrice: formatPriceInput(e.target.value) }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-2 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Giá sau giảm</label>
                                <input 
                                  type="text"
                                  placeholder="Giá giảm..."
                                  value={manualData.discountPrice}
                                  onChange={(e) => setManualData(prev => ({ ...prev, discountPrice: formatPriceInput(e.target.value) }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-2 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Ngày hết hạn</label>
                                <input 
                                  type="text"
                                  placeholder="31/05/2026"
                                  value={manualData.endDate}
                                  onChange={(e) => setManualData(prev => ({ ...prev, endDate: e.target.value }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-2 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Mã sản phẩm</label>
                                <input 
                                  type="text"
                                  placeholder="Mã SP..."
                                  value={manualData.productCode}
                                  onChange={(e) => setManualData(prev => ({ ...prev, productCode: e.target.value }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Tên sản phẩm</label>
                                <input 
                                  type="text"
                                  placeholder="Tên SP..."
                                  value={manualData.name}
                                  onChange={(e) => setManualData(prev => ({ ...prev, name: e.target.value }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Giá gốc</label>
                                <input 
                                  type="text"
                                  placeholder="Giá gốc..."
                                  value={manualData.originalPrice}
                                  onChange={(e) => setManualData(prev => ({ ...prev, originalPrice: formatPriceInput(e.target.value) }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Giá sau giảm</label>
                                <input 
                                  type="text"
                                  placeholder="Giá giảm..."
                                  value={manualData.discountPrice}
                                  onChange={(e) => setManualData(prev => ({ ...prev, discountPrice: formatPriceInput(e.target.value) }))}
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                              </div>
                            </div>
                          </>
                        )}

                        {activeTab === 'popup-all-sp' && (
                          <button
                            type="button"
                            onClick={handleAddManualToPosmCart}
                            className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider transition-all shadow-md shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] mb-3"
                          >
                            <ShoppingCart size={18} />
                            <span>🛒 THÊM VÀO GIỎ IN POSM</span>
                          </button>
                        )}

                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <button
                            onClick={handleAddManualSticker}
                            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-2"
                          >
                            <FilePlus size={14} />
                            THÊM VÀO LIST
                          </button>
                          
                          <label className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer">
                            <UploadCloud size={14} />
                            FILE EXCEL {'->'} LIST
                            <input 
                              type="file" 
                              className="hidden" 
                              accept=".xlsx, .xls"
                              onChange={(e) => {
                                handleFileUpload(e, 'price', true);
                                e.target.value = ''; // Reset to allow same file again
                              }}
                            />
                          </label>
                        </div>

                        <button
                          onClick={() => {
                            const templateData = (activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs')
                              ? [
                                  {
                                    'NGÀNH HÀNG': activeTab === 'sticker-gvgs' ? 'GIỜ VÀNG GIÁ SỐC' : 'MÁY LỌC NƯỚC',
                                    'TÊN SẢN PHẨM': 'Karofi KAQ-X18 11 lõi',
                                    'GIÁ GỐC': 6990000,
                                    'GIÁ SAU GIẢM': 4990000,
                                    'NGÀY HẾT HẠN': '31/05/2026'
                                  }
                                ]
                              : [
                                  {
                                    'MÃ SẢN PHẨM': 'SP001',
                                    'TÊN SẢN PHẨM': 'Ví dụ Tên Sản Phẩm',
                                    'GIÁ GỐC': 1000000,
                                    'GIÁ SAU GIẢM': 500000
                                  }
                                ];
                            const worksheet = XLSX.utils.json_to_sheet(templateData);
                            const workbook = XLSX.utils.book_new();
                            XLSX.utils.book_append_sheet(workbook, worksheet, activeTab === 'sticker-gvgs' ? 'GVGS_Template' : activeTab === 'sticker-mln' ? 'MLN_Template' : 'StickerTemplate');
                            XLSX.writeFile(workbook, activeTab === 'sticker-gvgs' ? 'Mau_In_Sticker_GVGS.xlsx' : activeTab === 'sticker-mln' ? 'Mau_In_Sticker_MLN.xlsx' : 'Mau_In_Sticker_Event.xlsx');
                            showNotification(activeTab === 'sticker-gvgs' ? 'Đã tải file Excel mẫu GVGS!' : activeTab === 'sticker-mln' ? 'Đã tải file Excel mẫu MLN!' : 'Đã tải file Excel mẫu!', 'success');
                          }}
                          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-2"
                        >
                          <UploadCloud size={14} />
                          XUẤT FILE MẪU
                        </button>
                      </div>
                    </div>
                    </>
                  )
                )}

                </div>
              )}

              {/* Right Column */}
              <div className={`col-span-1 ${(activeTab === 'sticker-dcnb' || activeTab === 'sticker-event-dmx') ? 'lg:col-span-3' : 'lg:col-span-2'} space-y-6`}>
                {(activeTab === 'sticker-event-dmx' || activeTab === 'sticker-gvgs') && lastUpdatePrice && (
                  <div className="bg-emerald-50 border border-emerald-200/80 rounded-3xl p-5 flex items-start gap-4 text-emerald-800 shadow-sm shadow-emerald-50/50 animate-fade-in">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 shadow-sm border border-emerald-200/50">
                      <span className="text-xl">⚡</span>
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900">
                        {activeTab === 'sticker-gvgs' ? 'Bảng giá Giờ Vàng Giá Sốc (GVGS) đã được cập nhật' : 'Bảng giá sự kiện ĐMX đã được cập nhật'}
                      </h4>
                      <p className="text-[11px] font-bold text-emerald-600/90 mt-1 leading-relaxed">
                        Thời gian đồng bộ: <span className="font-black text-emerald-800 text-[12px] bg-emerald-100/50 px-2 py-0.5 rounded-lg border border-emerald-200/60 ml-0.5 mr-1">{lastUpdatePrice}</span> bởi Quản trị viên <span className="font-black text-emerald-800 bg-emerald-100/50 px-2 py-0.5 rounded-lg border border-emerald-200/60">{updatedBy || '43751'}</span>.
                      </p>
                      <p className="text-[9px] font-bold text-emerald-500/80 mt-1.5 uppercase tracking-wide">
                        * Áp dụng đồng bộ thời gian thực cho tất cả người dùng trên hệ thống.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'sticker-event-dmx' && (
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4 md:p-5 flex flex-col gap-4 md:gap-6">
                    {/* Left side: Thông tin người in */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Thông tin người in <span className="text-red-500">*</span></h3>
                        <button 
                          onClick={handleClearData}
                          className="flex items-center gap-1 text-red-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={14} />
                          <span className="text-[10px] font-bold">Xóa dữ liệu</span>
                        </button>
                      </div>
                    </div>

                    {/* Right side: Buttons */}
                    <div className="flex flex-row items-center gap-3 md:gap-4 shrink-0 overflow-x-auto pb-1 -mb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
                      <input 
                        type="file" 
                        accept=".xlsx, .xls" 
                        className="hidden" 
                        ref={inventoryInputRef}
                        onChange={(e) => handleFileUpload(e, 'inventory')}
                      />
                      <button 
                        onClick={() => inventoryInputRef.current?.click()}
                        className={`flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl border transition-all h-[52px] min-w-[170px] ${
                          inventoryFile || lastUpdateInventory
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100/50 shadow-sm'
                            : 'border-indigo-200 bg-indigo-50/20 text-indigo-600 hover:bg-indigo-50/50'
                        }`}
                      >
                        {inventoryFile || lastUpdateInventory ? (
                          <CheckCircle2 size={18} className="text-indigo-500 shrink-0" />
                        ) : (
                          <Archive size={18} className="text-indigo-600 shrink-0" />
                        )}
                        <div className="text-left leading-tight">
                          <div className="text-xs font-black uppercase tracking-wider">
                            {inventoryFile || lastUpdateInventory ? 'Đã tải Tồn Kho' : 'Tải Tồn Kho'}
                          </div>
                          {lastUpdateInventory && !inventoryFile && <div className="text-[8px] font-bold text-indigo-400">Cập nhật: {lastUpdateInventory}</div>}
                          {inventoryFile && <div className="text-[8px] font-bold text-indigo-400 truncate max-w-[100px]">{inventoryFile.name}</div>}
                          {!lastUpdateInventory && !inventoryFile && <div className="text-[8px] font-bold text-indigo-400">Chưa tải file</div>}
                        </div>
                      </button>

                      <button 
                        onClick={handleSyncGoogleSheet}
                        disabled={isSyncing}
                        className={`flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl border transition-all h-[52px] min-w-[220px] ${
                          isSyncing
                            ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                            : (priceData.length > 0 || lastUpdatePrice)
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/50 shadow-sm'
                              : 'border-emerald-200 bg-emerald-50/20 text-emerald-600 hover:bg-emerald-50/50'
                        }`}
                      >
                        {isSyncing ? (
                          <Loader2 size={18} className="animate-spin text-emerald-500" />
                        ) : (
                          <RefreshCw size={18} className="text-emerald-600" />
                        )}
                        <div className="text-left leading-tight">
                          <div className="text-xs font-black uppercase tracking-wider">
                            {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ Google Sheet'}
                          </div>
                          {lastUpdatePrice && !isSyncing && <div className="text-[8px] font-bold text-emerald-500">Cập nhật: {lastUpdatePrice}</div>}
                          {!lastUpdatePrice && !isSyncing && <div className="text-[8px] font-bold text-emerald-500">Yêu cầu đồng bộ</div>}
                        </div>
                      </button>

                      <button
                        onClick={handleStartScanner}
                        className="flex items-center justify-center gap-2.5 py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black transition-all shadow-md shadow-indigo-100 uppercase tracking-wider h-[52px]"
                      >
                        <Scan size={18} /> <span>Quét QR Điện thoại</span>
                      </button>
                    </div>
                  </div>
                )}

                {(activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-event' || activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' || activeTab === 'sticker-lk' || activeTab === 'popup-all-sp' || activeTab === 'sticker-dcnb' || activeTab === 'sticker-ce') && (
                  <div className={activeTab === 'sticker-event-dmx' ? 'grid grid-cols-1 lg:grid-cols-3 gap-6 items-start' : ''}>
                    {activeTab === 'sticker-event-dmx' && (
                      <div className="lg:col-span-1 bg-[#f5f6ff] border-2 border-indigo-100/90 rounded-3xl p-6 shadow-sm space-y-4 animate-fade-in">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-full bg-[#e8eafe] flex items-center justify-center text-indigo-600 font-black text-xl shadow-xs shrink-0">
                            💡
                          </div>
                          <div>
                            <h4 className="text-base md:text-lg font-black uppercase tracking-tight text-[#1e1b4b]">
                              HƯỚNG DẪN SỬ DỤNG TOOL EVENT ĐMX
                            </h4>
                          </div>
                        </div>

                        <div className="p-5 bg-white rounded-3xl border border-indigo-100 shadow-xs space-y-3.5 leading-relaxed max-h-[600px] overflow-y-auto">
                          <p className="text-sm md:text-base font-bold text-slate-800 flex items-start gap-2.5">
                            <span className="shrink-0 font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-xl border border-indigo-200 text-xs md:text-sm">BƯỚC 1</span>
                            <span>Giá được cập nhật theo BCNB của <strong className="text-[#1e1b4b] font-black">43346 - TRẦN TRỌNG THIỆN</strong>.</span>
                          </p>

                          <p className="text-sm md:text-base font-bold text-slate-800 flex items-start gap-2.5 pt-3 border-t border-indigo-50">
                            <span className="shrink-0 font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-xl border border-indigo-200 text-xs md:text-sm">BƯỚC 2</span>
                            <span>Anh / Chị đổ tồn kho <strong className="text-purple-800 font-black">Nhóm hàng 484 - Điện gia dụng, Thiết bị làm đẹp</strong>.</span>
                          </p>

                          <p className="text-sm md:text-base font-bold text-slate-800 flex items-start gap-2.5 pt-3 border-t border-indigo-50">
                            <span className="shrink-0 font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-xl border border-indigo-200 text-xs md:text-sm">BƯỚC 3</span>
                            <span>Tải file tồn kho lên.</span>
                          </p>

                          <p className="text-sm md:text-base font-bold text-slate-800 flex items-start gap-2.5 pt-3 border-t border-indigo-50">
                            <span className="shrink-0 font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-xl border border-indigo-200 text-xs md:text-sm">BƯỚC 4</span>
                            <span>Chọn Ngành hàng, Nhóm hàng cần in, tick chọn ô <strong className="text-emerald-800 font-black">"Có trong tồn kho"</strong> để lọc những sản phẩm có tồn kho.</span>
                          </p>

                          <p className="text-sm md:text-base font-bold text-slate-800 flex items-start gap-2.5 pt-3 border-t border-indigo-50">
                            <span className="shrink-0 font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-xl border border-indigo-200 text-xs md:text-sm">BƯỚC 5</span>
                            <span>Sắp xếp giá tăng dần.</span>
                          </p>

                          <p className="text-sm md:text-base font-bold text-slate-800 flex items-start gap-2.5 pt-3 border-t border-indigo-50">
                            <span className="shrink-0 font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-xl border border-indigo-200 text-xs md:text-sm">BƯỚC 6</span>
                            <span>Nhập số lượng sản phẩm muốn in.</span>
                          </p>

                          <p className="text-sm md:text-base font-bold text-slate-800 flex items-start gap-2.5 pt-3 border-t border-indigo-50">
                            <span className="shrink-0 font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-xl border border-indigo-200 text-xs md:text-sm">BƯỚC 7</span>
                            <span>Chọn bố cục in (Thông thường sẽ là <strong className="text-indigo-800 font-black">8 Sticker / trang A4</strong>).</span>
                          </p>

                          <p className="text-sm md:text-base font-bold text-emerald-900 flex items-start gap-2.5 pt-3 border-t border-indigo-50">
                            <span className="shrink-0 font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-xl border border-emerald-200 text-xs md:text-sm">BƯỚC 8</span>
                            <span>In và hoàn tất.</span>
                          </p>
                        </div>
                      </div>
                    )}

                    <div className={`bg-white rounded-3xl shadow-sm border border-slate-200 p-5 ${activeTab === 'sticker-event-dmx' ? 'lg:col-span-2' : ''}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-400 flex items-center justify-center text-white shadow-lg shadow-violet-100">
                        <Printer size={20} />
                      </div>
                      <div>
                        <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">
                          {activeTab === 'sticker-mln' 
                            ? 'CHỌN BỐ CỤC IN MLN' 
                            : activeTab === 'sticker-gvgs'
                              ? 'CHỌN BỐ CỤC IN GVGS'
                              : activeTab === 'sticker-dong-gia-100k'
                                ? 'CHỌN BỐ CỤC IN ĐỒNG GIÁ 100K'
                                : activeTab === 'popup-all-sp'
                                  ? 'CHỌN BỐ CỤC IN POSM ALL SP'
                                  : activeTab === 'sticker-lk'
                                    ? 'CHỌN BỐ CỤC IN LOA KÉO'
                                    : activeTab === 'sticker-ce'
                                      ? 'CHỌN BỐ CỤC IN TIVI, TỦ LẠNH, MÁY GIẶT'
                                      : activeTab === 'sticker-dcnb'
                                        ? 'XEM TRƯỚC TRANG IN DCNB'
                                        : 'CHỌN BỐ CỤC IN'}
                        </h2>
                        <p className="text-[11px] text-slate-400 font-medium">
                          {activeTab === 'sticker-mln'
                            ? 'Nhấp vào nút bên dưới để in trực tiếp kiểu Máy Lọc Nước'
                            : activeTab === 'sticker-gvgs'
                              ? 'Nhấp vào nút bên dưới để in trực tiếp kiểu Giờ Vàng Giá Sốc'
                              : activeTab === 'popup-all-sp'
                                ? 'Chọn bố cục bên dưới để in trực tiếp kiểu POSM ALL SP (A4 ngang, A5 ngang, A4 đứng)'
                                : activeTab === 'sticker-lk'
                                  ? 'Chọn bố cục bên dưới để in trực tiếp kiểu Loa Kéo'
                                  : activeTab === 'sticker-ce'
                                    ? 'Chọn bố cục bên dưới để in trực tiếp kiểu Tivi, Tủ lạnh, Máy giặt'
                                    : activeTab === 'sticker-dcnb'
                                      ? 'Hiển thị 3 cột ghép nằm ngang tương đương với 1 trang A4'
                                      : 'Chọn bố cục bên dưới để in trực tiếp'}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-indigo-100/70 overflow-hidden flex flex-col mb-4 bg-white shadow-xl shadow-indigo-100/10">
                      <div className={`${(activeTab === 'popup-all-sp' && popupPrintLayout === '2_a5') ? 'h-[520px] sm:h-[600px]' : activeTab === 'sticker-dcnb' || (activeTab === 'sticker-lk' && lkPrintLayout === '2') || (activeTab === 'popup-all-sp' && (popupPrintLayout === '2' || popupPrintLayout === '8')) || (activeTab === 'sticker-ce' && cePrintLayout === '2') || (activeTab === 'sticker-mln' && mlnPrintLayout === '2') || (activeTab === 'sticker-gvgs' && gvgsPrintLayout === '2') ? 'h-[760px]' : (activeTab === 'popup-all-sp' && (popupPrintLayout === 'a4_ngang' || popupPrintLayout === '16')) ? 'h-[360px] sm:h-[440px] md:h-[520px]' : 'h-[340px] sm:h-[390px] md:h-[440px]'} bg-gradient-to-tr from-slate-50 via-indigo-50/20 to-purple-50/30 flex items-center justify-center overflow-hidden relative p-2 sm:p-4 md:p-8`}>
                        <div
                          className="pointer-events-none select-none shadow-[0_20px_50px_rgba(99,102,241,0.15)] border border-slate-900/10 rounded-xl overflow-hidden transition-all duration-300 flex flex-col bg-white"
                          style={{
                            transform: (activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs') 
                              ? ((activeTab === 'sticker-gvgs' ? gvgsPrintLayout : mlnPrintLayout) === '1' ? 'scale(0.5)' : 'scale(0.58)')
                              : activeTab === 'sticker-lk'
                                ? (lkPrintLayout === '1' ? 'scale(0.48)' : 'scale(0.58)')
                                : activeTab === 'popup-all-sp'
                                  ? (popupPrintLayout === '2_a5'
                                      ? (typeof window !== 'undefined' && window.innerWidth < 640 ? 'scale(0.48)' : 'scale(0.68)')
                                      : popupPrintLayout === 'a4_ngang' 
                                        ? (typeof window !== 'undefined' && window.innerWidth < 640 ? 'scale(0.28)' : 'scale(0.44)') 
                                        : popupPrintLayout === '1' 
                                          ? (typeof window !== 'undefined' && window.innerWidth < 640 ? 'scale(0.38)' : 'scale(0.56)') 
                                          : popupPrintLayout === '8'
                                            ? (typeof window !== 'undefined' && window.innerWidth < 640 ? 'scale(0.38)' : 'scale(0.52)')
                                            : popupPrintLayout === '16'
                                              ? (typeof window !== 'undefined' && window.innerWidth < 640 ? 'scale(0.28)' : 'scale(0.44)')
                                              : (typeof window !== 'undefined' && window.innerWidth < 640 ? 'scale(0.46)' : 'scale(0.58)'))
                                  : activeTab === 'sticker-ce'
                                    ? (cePrintLayout === '1' ? 'scale(0.48)' : 'scale(0.58)')
                                    : activeTab === 'sticker-dcnb'
                                      ? 'scale(0.58)'
                                      : (activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-event')
                                        ? (eventPrintLayout === '2' || eventPrintLayout === '8' ? 'scale(0.4)' : 'scale(0.42)')
                                        : 'scale(0.95)',
                            transformOrigin: 'center',
                            width: (activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs')
                              ? ((activeTab === 'sticker-gvgs' ? gvgsPrintLayout : mlnPrintLayout) === '1' ? '148.5mm' : '210mm')
                              : activeTab === 'sticker-lk'
                                ? '210mm'
                                : activeTab === 'popup-all-sp'
                                  ? (popupPrintLayout === '2_a5' ? '148.5mm' : popupPrintLayout === 'a4_ngang' || popupPrintLayout === '16' ? '297mm' : '210mm')
                                  : activeTab === 'sticker-ce'
                                    ? '210mm'
                                    : activeTab === 'sticker-dcnb'
                                      ? '210mm'
                                      : (activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-event')
                                        ? (eventPrintLayout === '2' || eventPrintLayout === '8' ? '210mm' : '297mm')
                                        : '148.5mm',
                            height: (activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs') 
                              ? ((activeTab === 'sticker-gvgs' ? gvgsPrintLayout : mlnPrintLayout) === '1' ? '210mm' : '297mm')
                              : activeTab === 'sticker-lk'
                                ? (lkPrintLayout === '1' ? '148.5mm' : '297mm')
                                : activeTab === 'popup-all-sp'
                                  ? (popupPrintLayout === '2_a5' ? '210mm' : popupPrintLayout === 'a4_ngang' || popupPrintLayout === '16' ? '210mm' : popupPrintLayout === '1' ? '148.5mm' : '297mm')
                                  : activeTab === 'sticker-ce'
                                    ? (cePrintLayout === '1' ? '148.5mm' : '297mm')
                                    : activeTab === 'sticker-dcnb'
                                      ? '297mm'
                                      : (activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-event')
                                        ? (eventPrintLayout === '2' || eventPrintLayout === '8' ? '297mm' : '210mm')
                                        : '105mm',
                            flexShrink: 0
                          }}
                        >
                           {activeTab === 'sticker-dcnb' ? (
                            <div 
                              className="w-full h-full grid bg-white"
                              style={{
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gridTemplateRows: 'repeat(8, 1fr)',
                                gap: '0.5px',
                                padding: '5mm',
                                boxSizing: 'border-box'
                              }}
                            >
                              {Array.from({ length: 24 }).map((_, idx) => (
                                <div 
                                  key={idx} 
                                  className="w-full h-full flex items-center justify-center relative overflow-hidden border border-dashed border-slate-300"
                                  style={{ width: '66mm', height: '35mm' }}
                                >
                                  <DcnbCard />
                                </div>
                              ))}
                            </div>
                          ) : (activeTab === 'popup-all-sp' && popupPrintLayout === '2_a5') ? (
                            <div className="flex flex-col h-full justify-between bg-white w-full overflow-hidden">
                              <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                                <div style={{ transform: 'scale(0.70)', transformOrigin: 'center', width: '210mm', height: '148.5mm', flexShrink: 0 }}>
                                  <Sticker
                                    item={
                                      selectedIndices.length > 0 && combinedPriceData[selectedIndices[0]] 
                                        ? combinedPriceData[selectedIndices[0]] 
                                        : combinedPriceData.length > 0 
                                          ? combinedPriceData[0] 
                                          : { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: 'LK001', maSanPham: 'LK001', nganhHang: 'POSM ALL SP' }
                                    }
                                    style="popup_all_sp"
                                    layout="2_a5"
                                    showPromoLabel={false}
                                  />
                                </div>
                              </div>
                              <div className="border-t-[1.5px] border-dashed border-slate-400 w-full shrink-0"></div>
                              <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                                <div style={{ transform: 'scale(0.70)', transformOrigin: 'center', width: '210mm', height: '148.5mm', flexShrink: 0 }}>
                                  <Sticker
                                    item={
                                      selectedIndices.length > 0 && combinedPriceData[selectedIndices[0]] 
                                        ? combinedPriceData[selectedIndices[0]] 
                                        : combinedPriceData.length > 0 
                                          ? combinedPriceData[0] 
                                          : { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: 'LK001', maSanPham: 'LK001', nganhHang: 'POSM ALL SP' }
                                    }
                                    style="popup_all_sp"
                                    layout="2_a5"
                                    showPromoLabel={false}
                                  />
                                </div>
                              </div>
                            </div>
                          ) : (activeTab === 'popup-all-sp' && (popupPrintLayout === '8' || popupPrintLayout === '16')) ? (
                            <div 
                              className="w-full h-full grid bg-white"
                              style={{
                                gridTemplateColumns: popupPrintLayout === '8' ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
                                gridTemplateRows: 'repeat(4, 1fr)',
                                padding: '2mm',
                                boxSizing: 'border-box'
                              }}
                            >
                              {Array.from({ length: popupPrintLayout === '8' ? 8 : 16 }).map((_, idx) => {
                                const sVal = popupPrintLayout === '8' ? 0.488 : 0.345;
                                const sampleItem = selectedIndices.length > 0 && combinedPriceData[selectedIndices[0]] 
                                  ? combinedPriceData[selectedIndices[0]] 
                                  : combinedPriceData.length > 0 
                                    ? combinedPriceData[0] 
                                    : { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: 'LK001', maSanPham: 'LK001', nganhHang: 'POSM ALL SP' };
                                return (
                                  <div 
                                    key={idx} 
                                    className="w-full h-full flex items-center justify-center relative overflow-hidden border border-dashed border-slate-200"
                                    style={{ borderWidth: '0.5px' }}
                                  >
                                    <div 
                                      style={{
                                        width: `${210 * sVal}mm`,
                                        height: `${148.5 * sVal}mm`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                      }}
                                    >
                                      <div 
                                        style={{ 
                                          transform: `scale(${sVal})`, 
                                          transformOrigin: 'center', 
                                          width: '210mm', 
                                          height: '148.5mm', 
                                          flexShrink: 0 
                                        }}
                                      >
                                        <Sticker
                                          item={sampleItem}
                                          style="popup_all_sp"
                                          layout={popupPrintLayout}
                                          showPromoLabel={false}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (activeTab === 'sticker-lk' && lkPrintLayout === '2') || (activeTab === 'popup-all-sp' && popupPrintLayout === '2') || (activeTab === 'sticker-ce' && cePrintLayout === '2') ? (
                            <div className="flex flex-col h-full justify-between bg-white w-full overflow-hidden">
                              <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                                <Sticker
                                  item={
                                    activeTab === 'popup-all-sp'
                                      ? (selectedIndices.length > 0 && combinedPriceData[selectedIndices[0]] ? combinedPriceData[selectedIndices[0]] : combinedPriceData.length > 0 ? combinedPriceData[0] : { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: 'LK001', maSanPham: 'LK001', nganhHang: 'POSM ALL SP' })
                                      : activeTab === 'sticker-lk'
                                        ? { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: '88888', maSanPham: 'SP002', nganhHang: 'LOA KÉO' }
                                        : { name: 'Quạt điều hoà DK03', originalPrice: 5490000, discountPrice: 3490000, qrData: '99999', maSanPham: 'SP001' }
                                  }
                                  style={activeTab === 'sticker-ce' ? 'sticker_ce' : 'sticker_lk'}
                                  layout="2"
                                  showPromoLabel={false}
                                />
                              </div>
                              <div className="border-t-[2px] border-dashed border-slate-400 w-full shrink-0"></div>
                              <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                                <Sticker
                                  item={
                                    activeTab === 'popup-all-sp'
                                      ? (selectedIndices.length > 0 && combinedPriceData[selectedIndices[0]] ? combinedPriceData[selectedIndices[0]] : combinedPriceData.length > 0 ? combinedPriceData[0] : { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: 'LK001', maSanPham: 'LK001', nganhHang: 'POSM ALL SP' })
                                      : activeTab === 'sticker-lk'
                                        ? { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: '88888', maSanPham: 'SP002', nganhHang: 'LOA KÉO' }
                                        : { name: 'Quạt điều hoà DK03', originalPrice: 5490000, discountPrice: 3490000, qrData: '99999', maSanPham: 'SP001' }
                                  }
                                  style={activeTab === 'sticker-ce' ? 'sticker_ce' : 'sticker_lk'}
                                  layout="2"
                                  showPromoLabel={false}
                                />
                              </div>
                            </div>
                          ) : (activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-event') ? (
                            <div 
                              className="w-full h-full grid bg-white border border-slate-100"
                              style={{
                                gridTemplateColumns: `repeat(${eventPrintLayout === '12' || eventPrintLayout === '16' ? 4 : eventPrintLayout === '1' || eventPrintLayout === '2' ? 1 : 2}, 1fr)`,
                                gridTemplateRows: `repeat(${eventPrintLayout === '1' ? 1 : eventPrintLayout === '16' ? 4 : eventPrintLayout === '12' ? 3 : eventPrintLayout === '2' || eventPrintLayout === '4' ? 2 : 4}, 1fr)`,
                              }}
                            >
                              {Array.from({ length: eventPrintLayout === '1' ? 1 : eventPrintLayout === '2' ? 2 : eventPrintLayout === '4' ? 4 : eventPrintLayout === '16' ? 16 : eventPrintLayout === '12' ? 12 : 8 }).map((_, idx) => {
                                const scaleMap: Record<string, number> = { '1': 1.96, '2': 1.38, '4': 0.94, '8': 0.68, '12': 0.47, '16': 0.46 };
                                const sVal = scaleMap[eventPrintLayout] || 0.94;
                                return (
                                  <div 
                                    key={idx} 
                                    className="w-full h-full flex items-center justify-center relative overflow-hidden border-dashed border-slate-200"
                                    style={{ 
                                      borderWidth: '0.5px',
                                      padding: '1mm'
                                    }}
                                  >
                                    <div 
                                      style={{
                                        width: `${148.5 * sVal}mm`,
                                        height: `${105 * sVal}mm`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                      }}
                                    >
                                      <div 
                                        style={{ 
                                          transform: `scale(${sVal})`, 
                                          transformOrigin: 'center', 
                                          width: '148.5mm', 
                                          height: '105mm', 
                                          flexShrink: 0 
                                        }}
                                      >
                                        <Sticker
                                          item={
                                            activeTab === 'sticker-dong-gia-100k'
                                              ? {
                                                  name: dongGiaTitle || 'ĐỒNG GIÁ',
                                                  discountPrice: numericDongGiaPrice,
                                                  originalPrice: 0,
                                                  isDongGia: true,
                                                  maSanPham: '',
                                                  productCode: '',
                                                  qrData: ''
                                                }
                                              : { name: 'Quạt điều hoà DK03', originalPrice: 5490000, discountPrice: 3490000, qrData: '99999', maSanPham: 'SP001' }
                                          }
                                          style={activeTab === 'sticker-dong-gia-100k' ? 'dong_gia' : 'classic'}
                                          layout="1"
                                          showPromoLabel={activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' || activeTab === 'sticker-lk' || activeTab === 'popup-all-sp' || activeTab === 'sticker-ce' || activeTab === 'sticker-dong-gia-100k' ? false : showEventPromoLabel}
                                          promoLabelText={promoLabelTextVal}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center overflow-hidden">
                              <Sticker
                                item={
                                  activeTab === 'sticker-mln'
                                    ? { name: 'Karofi KAQ-X18 11 lõi', originalPrice: 6990000, discountPrice: 4990000, maSanPham: 'SP001', nganhHang: 'MÁY LỌC NƯỚC', endDate: '31/05/2026' }
                                    : activeTab === 'sticker-gvgs'
                                      ? { name: 'Karofi KAQ-X18 11 lõi', originalPrice: 6990000, discountPrice: 4990000, maSanPham: 'SP001', nganhHang: 'GIỜ VÀNG GIÁ SỐC', endDate: '31/05/2026' }
                                      : activeTab === 'popup-all-sp'
                                        ? (selectedIndices.length > 0 && combinedPriceData[selectedIndices[0]] ? combinedPriceData[selectedIndices[0]] : combinedPriceData.length > 0 ? combinedPriceData[0] : { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: 'LK001', maSanPham: 'LK001', nganhHang: 'POSM ALL SP' })
                                        : activeTab === 'sticker-lk'
                                          ? { name: 'Loa kéo karaoke Mobell MK-2120C', originalPrice: 5800000, discountPrice: 3800000, qrData: '88888', maSanPham: 'SP002', nganhHang: 'LOA KÉO' }
                                          : { name: 'Quạt điều hoà DK03', originalPrice: 5490000, discountPrice: 3490000, qrData: '99999', maSanPham: 'SP001' }
                                }
                                style={(activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs') ? 'display' : activeTab === 'popup-all-sp' ? 'popup_all_sp' : activeTab === 'sticker-lk' ? 'sticker_lk' : activeTab === 'sticker-ce' ? 'sticker_ce' : 'classic'}
                                layout={activeTab === 'popup-all-sp' ? popupPrintLayout : activeTab === 'sticker-lk' ? lkPrintLayout : activeTab === 'sticker-ce' ? cePrintLayout : activeTab === 'sticker-mln' ? mlnPrintLayout : activeTab === 'sticker-gvgs' ? gvgsPrintLayout : '1'}
                                showPromoLabel={activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' || activeTab === 'sticker-lk' || activeTab === 'popup-all-sp' || activeTab === 'sticker-ce' ? false : showEventPromoLabel}
                                promoLabelText={promoLabelTextVal}
                                mlnHeaderTemplate={activeTab === 'sticker-gvgs' ? gvgsHeaderTemplate : mlnHeaderTemplate}
                                mlnFooterTemplate={activeTab === 'sticker-gvgs' ? gvgsFooterTemplate : mlnFooterTemplate}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      {(activeTab === 'all-sticker' || activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k' || activeTab === 'sticker-event') && (
                        <div className="p-3.5 bg-slate-50/40 backdrop-blur-sm border-t border-indigo-50/60 space-y-3">
                          <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={showEventPromoLabel}
                              onChange={(e) => {
                                setShowEventPromoLabel(e.target.checked);
                                setPrintConfig(prev => ({ ...prev, showPromoLabel: e.target.checked }));
                              }}
                              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>Hiển thị nhãn khuyến mãi</span>
                          </label>
                          {showEventPromoLabel && (
                            <div className="flex flex-col gap-1.5 pl-6">
                              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Nội dung nhãn khuyến mãi</label>
                              <input 
                                type="text"
                                value={promoLabelTextVal}
                                onChange={(e) => setPromoLabelTextVal(e.target.value)}
                                className="w-full bg-white border border-red-200 text-red-600 py-1.5 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-red-500"
                                placeholder="Nhập nội dung nhãn..."
                              />
                              <span className="text-[9px] font-bold text-red-500/80">
                                * Nhãn sẽ hiển thị chữ ĐỎ NỔI BẬT và tăng kích thước chữ trên Sticker khi in.
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                      {(activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs') && (
                        <div className="p-5 bg-gradient-to-br from-amber-50/40 to-indigo-50/30 backdrop-blur-sm border-t border-b border-slate-200/80 space-y-4 rounded-2xl shadow-inner my-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-base">✨</span>
                            <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                              Cấu hình chữ in trên nhãn ({activeTab === 'sticker-gvgs' ? 'GVGS' : 'MLN'})
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-extrabold text-amber-700 uppercase tracking-wide flex items-center gap-1.5">
                                ✍️ Tiêu đề (Ngành hàng)
                              </label>
                              <input
                                type="text"
                                value={activeTab === 'sticker-gvgs' ? gvgsHeaderTemplate : mlnHeaderTemplate}
                                onChange={(e) => {
                                  if (activeTab === 'sticker-gvgs') {
                                    setGvgsHeaderTemplate(e.target.value);
                                    safeLocalStorageSet('gvgs_header_template', e.target.value);
                                  } else {
                                    setMlnHeaderTemplate(e.target.value);
                                    safeLocalStorageSet('mln_header_template', e.target.value);
                                  }
                                }}
                                className="w-full bg-white border-2 border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 text-amber-950 py-2 px-3.5 rounded-2xl text-xs font-black focus:outline-none transition-all shadow-sm"
                                placeholder={activeTab === 'sticker-gvgs' ? "VD: GIỜ VÀNG GIÁ SỐC hoặc {nganhHang}" : "VD: {nganhHang} hoặc MÁY LỌC NƯỚC"}
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-extrabold text-indigo-700 uppercase tracking-wide flex items-center gap-1.5">
                                🎁 Dòng khuyến mãi (Footer)
                              </label>
                              <input
                                type="text"
                                value={activeTab === 'sticker-gvgs' ? gvgsFooterTemplate : mlnFooterTemplate}
                                onChange={(e) => {
                                  if (activeTab === 'sticker-gvgs') {
                                    setGvgsFooterTemplate(e.target.value);
                                    safeLocalStorageSet('gvgs_footer_template', e.target.value);
                                  } else {
                                    setMlnFooterTemplate(e.target.value);
                                    safeLocalStorageSet('mln_footer_template', e.target.value);
                                  }
                                }}
                                className="w-full bg-white border-2 border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-indigo-950 py-2 px-3.5 rounded-2xl text-xs font-black focus:outline-none transition-all shadow-sm"
                                placeholder={activeTab === 'sticker-gvgs' ? "VD: Khuyến mãi chỉ áp dụng 3 ngày Thứ 6, 7, Chủ Nhật" : "VD: Khuyến mãi áp dụng đến hết ngày {date}"}
                              />
                            </div>
                          </div>
                          <div className="text-[10px] text-slate-500 font-bold bg-white/70 px-3 py-2 rounded-xl border border-slate-100 flex items-center gap-1.5">
                            <span>💡 Mẹo:</span>
                            <span>Sử dụng <code className="font-mono bg-amber-50 px-1 py-0.5 rounded text-amber-700 border border-amber-100">{`{nganhHang}`}</code> để lấy tự động ngành, và <code className="font-mono bg-indigo-50 px-1 py-0.5 rounded text-indigo-700 border border-indigo-100">{`{date}`}</code> cho ngày hết hạn.</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {activeTab === 'sticker-mln' || activeTab === 'sticker-gvgs' ? (
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { layout: '1', label: '1 Sticker / Trang A5 đứng' },
                          { layout: '2', label: '1 Sticker / Trang A4 đứng' }
                        ].map((s) => (
                          <button
                            key={s.layout}
                            onMouseEnter={() => {
                              if (activeTab === 'sticker-gvgs') {
                                setGvgsPrintLayout(s.layout);
                              } else {
                                setMlnPrintLayout(s.layout);
                              }
                            }}
                            onClick={() => {
                              setPrintConfig({ style: 'display', layout: s.layout, showPromoLabel: false });
                              setIsPrintModalOpen(true);
                            }}
                            disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                            className={`w-full py-3.5 px-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-30 disabled:cursor-not-allowed ${
                              (activeTab === 'sticker-gvgs' ? gvgsPrintLayout : mlnPrintLayout) === s.layout
                                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400 ring-offset-2'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <Printer size={16} />
                            <span>{s.label}</span>
                          </button>
                        ))}
                      </div>
                    ) : activeTab === 'popup-all-sp' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                        {[
                          { layout: 'a4_ngang', label: 'BẤM ĐỂ IN (1 / TRANG A4 NGANG)' },
                          { layout: '1', label: 'BẤM ĐỂ IN (1 / TRANG A5 NGANG)' },
                          { layout: '2', label: 'BẤM ĐỂ IN (2 / TRANG A4 ĐỨNG)' },
                          { layout: '2_a5', label: 'BẤM ĐỂ IN (2 / TRANG A5 ĐỨNG)' },
                          { layout: '8', label: 'BẤM ĐỂ IN (8 / TRANG A4 NGANG)' },
                          { layout: '16', label: 'BẤM ĐỂ IN (16 / TRANG A4 NGANG)' }
                        ].map((s) => (
                          <button
                            key={s.layout}
                            onMouseEnter={() => setPopupPrintLayout(s.layout as any)}
                            onClick={() => {
                              setPopupPrintLayout(s.layout as any);
                              setPrintSource('table');
                              setPrintConfig({ 
                                style: 'popup_all_sp', 
                                layout: s.layout, 
                                showPromoLabel: false 
                              });
                              setIsPrintModalOpen(true);
                            }}
                            disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                            className={`w-full py-3.5 px-2 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
                              popupPrintLayout === s.layout
                                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400 ring-offset-2'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <Printer size={15} />
                            <span>{s.label}</span>
                          </button>
                        ))}
                      </div>
                    ) : activeTab === 'sticker-lk' || activeTab === 'sticker-ce' ? (
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { layout: '1', label: activeTab === 'sticker-ce' ? '1 Sticker / Trang A5 ngang' : 'BẤM ĐỂ IN (1 / TRANG A5 NGANG)' },
                          { layout: '2', label: activeTab === 'sticker-ce' ? '2 Sticker / Trang A4 đứng' : 'BẤM ĐỂ IN (2 / TRANG A4 ĐỨNG)' }
                        ].map((s) => (
                          <button
                            key={s.layout}
                            onMouseEnter={() => {
                              if (activeTab === 'sticker-lk') {
                                setLkPrintLayout(s.layout);
                              } else {
                                setCePrintLayout(s.layout);
                              }
                            }}
                            onClick={() => {
                              setPrintConfig({ 
                                style: activeTab === 'sticker-lk' ? 'sticker_lk' : 'sticker_ce', 
                                layout: s.layout, 
                                showPromoLabel: false 
                              });
                              setIsPrintModalOpen(true);
                            }}
                            disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                            className={`w-full py-3.5 px-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-30 disabled:cursor-not-allowed ${
                              (activeTab === 'sticker-lk' ? lkPrintLayout : cePrintLayout) === s.layout
                                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400 ring-offset-2'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <Printer size={16} />
                            <span>{s.label}</span>
                          </button>
                        ))}
                      </div>
                    ) : activeTab === 'sticker-dcnb' ? (
                      <div className="grid grid-cols-1">
                        <button
                          onClick={() => {
                            setPrintConfig({ style: 'dcnb', layout: '24', showPromoLabel: false });
                            setIsPrintModalOpen(true);
                          }}
                          className="w-full py-3.5 px-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm"
                        >
                          <Printer size={16} />
                          <span>BẤM ĐỂ IN (1 TRANG A4 / 24 STICKER)</span>
                        </button>
                      </div>
                    ) : activeTab === 'sticker-dong-gia-100k' ? (
                      <div className="space-y-2">
                        <button
                          onMouseEnter={() => setEventPrintLayout('16')}
                          onClick={() => {
                            setPrintConfig({ style: 'dong_gia', layout: '16', showPromoLabel: false });
                            setIsPrintModalOpen(true);
                          }}
                          className={`w-full py-4 px-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                            eventPrintLayout === '16'
                              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400 ring-offset-2 shadow-amber-200'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          <Printer size={18} />
                          <span>BẤM ĐỂ IN ({dongGiaQuantity} TEM / 16 TEM MỖI TRANG A4 NGANG)</span>
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { layout: '12', label: 'BẤM ĐỂ IN (12 / TRANG A4)' },
                            { layout: '8', label: 'BẤM ĐỂ IN (8 / TRANG A4)' },
                            { layout: '4', label: 'BẤM ĐỂ IN (4 / TRANG A4)' },
                            { layout: '2', label: 'BẤM ĐỂ IN (2 / TRANG A4)' },
                            { layout: '1', label: 'BẤM ĐỂ IN (1 / TRANG A4)' }
                          ].map((s) => (
                            <button
                              key={s.layout}
                              onMouseEnter={() => setEventPrintLayout(s.layout)}
                              onClick={() => {
                                setPrintConfig({ style: 'dong_gia', layout: s.layout, showPromoLabel: false });
                                setIsPrintModalOpen(true);
                              }}
                              className={`w-full py-3 px-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                                eventPrintLayout === s.layout
                                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400 ring-offset-2'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                              }`}
                            >
                              <Printer size={15} />
                              <span>{s.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { layout: '1', label: 'BẤM ĐỂ IN (1 / TRANG A4)' },
                          { layout: '2', label: 'BẤM ĐỂ IN (2 / TRANG A4)' },
                          { layout: '4', label: 'BẤM ĐỂ IN (4 / TRANG A4)' },
                          { layout: '8', label: 'BẤM ĐỂ IN (8 / TRANG A4)' }
                        ].map((s) => (
                          <button
                            key={s.layout}
                            onMouseEnter={() => setEventPrintLayout(s.layout)}
                            onClick={() => {
                              setPrintSource('table');
                              setPrintConfig({ style: 'classic', layout: s.layout, showPromoLabel: showEventPromoLabel });
                              setIsPrintModalOpen(true);
                            }}
                            disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                            className={`w-full py-3.5 px-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-30 disabled:cursor-not-allowed ${
                              eventPrintLayout === s.layout
                                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400 ring-offset-2'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <Printer size={16} />
                            <span>{s.label}</span>
                          </button>
                        ))}
                      </div>
                      {activeTab === 'sticker-event-dmx' && (
                        <>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <button
                            onMouseEnter={() => setEventPrintLayout('12')}
                            onClick={() => {
                              setPrintSource('table');
                              setPrintConfig({ style: 'classic', layout: '12', showPromoLabel: showEventPromoLabel });
                              setIsPrintModalOpen(true);
                            }}
                            disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                            className={`w-full py-3.5 px-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-30 disabled:cursor-not-allowed ${
                              eventPrintLayout === '12'
                                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400 ring-offset-2'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <Printer size={16} />
                            <span>BẤM ĐỂ IN (12 / TRANG A4)</span>
                          </button>
                          <button
                            onMouseEnter={() => setEventPrintLayout('16')}
                            onClick={() => {
                              setPrintSource('table');
                              setPrintConfig({ style: 'classic', layout: '16', showPromoLabel: showEventPromoLabel });
                              setIsPrintModalOpen(true);
                            }}
                            disabled={combinedPriceData.length === 0 || selectedIndices.length === 0}
                            className={`w-full py-3.5 px-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-30 disabled:cursor-not-allowed ${
                              eventPrintLayout === '16'
                                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400 ring-offset-2'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <Printer size={16} />
                            <span>BẤM ĐỂ IN (16 / TRANG A4)</span>
                          </button>
                        </div>

                        {/* Banner Giỏ Hàng In Lưu Trữ Bền Vững */}
                        {cartItems.length > 0 && (
                          <div className="mt-3 p-3.5 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 rounded-2xl border border-amber-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-900 flex items-center justify-center shrink-0">
                                <ShoppingBag size={18} className="text-amber-700" />
                              </div>
                              <div>
                                <div className="text-xs font-black text-amber-950 flex items-center gap-2">
                                  <span>Giỏ hàng in:</span>
                                  <span className="text-orange-700 bg-amber-100 px-2 py-0.5 rounded-md font-black">{cartItems.length} sản phẩm</span>
                                  <span className="text-slate-600 font-bold">({totalCartStickers} tem)</span>
                                </div>
                                <div className="text-[10px] text-amber-700 font-medium mt-0.5">
                                  Được lưu tự động qua các lần lọc. Giữ nguyên đến khi bấm Xóa giỏ hàng.
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setIsCartModalOpen(true)}
                                className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 rounded-xl text-xs font-black transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                              >
                                <ShoppingCart size={14} />
                                <span>Xem & In Giỏ</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleClearCart}
                                className="px-2.5 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                                title="Xóa toàn bộ sản phẩm trong giỏ hàng in"
                              >
                                <Trash2 size={13} />
                                <span>Xóa</span>
                              </button>
                            </div>
                          </div>
                        )}
                        </>
                      )}
                      </>
                    )}
                  </div>
                </div>
              )}



                {activeTab !== 'sticker-dcnb' && (
                  activeTab === 'sticker-dong-gia-100k' ? (
                    <div className="bg-white rounded-3xl shadow-sm border border-amber-200/80 p-6 md:p-8 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white flex items-center justify-center text-2xl shadow-md shadow-amber-500/20">
                            🏷️
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                                CHẾ ĐỘ IN ĐỒNG GIÁ
                              </span>
                              <span className="text-xs font-bold text-slate-400">• Khổ A4 ngang (16 ô/trang)</span>
                            </div>
                            <h3 className="text-lg md:text-xl font-black text-slate-800 uppercase tracking-tight mt-0.5">
                              {dongGiaTitle || 'ĐỒNG GIÁ'} - {dongGiaPrice || '100.000'} ĐỒNG
                            </h3>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setEventPrintLayout('16');
                            setPrintConfig({ style: 'dong_gia', layout: '16', showPromoLabel: false });
                            setIsPrintModalOpen(true);
                          }}
                          className="py-3.5 px-6 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 active:scale-95"
                        >
                          <Printer size={16} />
                          <span>IN NGAY {dongGiaQuantity} TEM ({Math.ceil(dongGiaQuantity / 16)} TRANG A4)</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
                        <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100">
                          <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Tiêu đề in (Ô chữ)</span>
                          <span className="text-base font-black text-amber-950">{dongGiaTitle || 'ĐỒNG GIÁ'}</span>
                        </div>
                        <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100">
                          <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Mức giá in (Số tiền)</span>
                          <span className="text-lg font-black text-red-600">{dongGiaPrice || '100.000'} đ</span>
                        </div>
                        <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100">
                          <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Số lượng & Khổ in</span>
                          <span className="text-sm font-black text-slate-800">{dongGiaQuantity} tem ({Math.ceil(dongGiaQuantity / 16)} trang A4 ngang)</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                    <div className="bg-emerald-50/40 rounded-3xl shadow-sm border border-emerald-100/70 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">BỘ LỌC TỒN KHO</h3>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" 
                          checked={filters.onlyInventory}
                          onChange={(e) => setFilters(prev => ({ ...prev, onlyInventory: e.target.checked }))}
                        />
                        <span className="text-sm font-medium text-slate-600">Có trong tồn kho</span>
                      </label>
                    </div>
                    <button
                      onClick={() => {
                        setFilters({ maSieuThi: '', nganhHang: '', nhomHang: '', tenSanPham: '', onlyInventory: false, selectedQrs: null, sortOrder: '' });
                        setTenSanPhamInput('');
                        setPrintQuantity('');
                      }}
                      className="text-sm font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      Xóa bộ lọc
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500">Ngành hàng</label>
                      <div className="relative">
                        <select 
                          value={filters.nganhHang}
                          onChange={(e) => setFilters(prev => ({ ...prev, nganhHang: e.target.value, nhomHang: '' }))}
                          className="w-full appearance-none bg-white border border-emerald-200/80 text-slate-800 py-2.5 pl-3 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        >
                          <option value="">Tất cả ngành hàng</option>
                          {uniqueNganhHang.map(nganh => (
                            <option key={nganh} value={nganh}>{nganh}</option>
                          ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500">Nhóm hàng</label>
                      <div className="relative">
                        <select 
                          value={filters.nhomHang}
                          onChange={(e) => setFilters(prev => ({ ...prev, nhomHang: e.target.value }))}
                          className="w-full appearance-none bg-white border border-emerald-200/80 text-slate-800 py-2.5 pl-3 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        >
                          <option value="">Tất cả nhóm hàng</option>
                          {uniqueNhomHang.map(nhom => (
                            <option key={nhom} value={nhom}>{nhom}</option>
                          ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500">Tên sản phẩm</label>
                      <input
                        type="text"
                        placeholder="Tên hoặc mã SP..."
                        value={tenSanPhamInput}
                        onChange={(e) => setTenSanPhamInput(e.target.value)}
                        className="w-full bg-white border border-emerald-200/80 text-slate-800 py-2.5 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500">Sắp xếp giá giảm</label>
                      <div className="relative">
                        <select 
                          value={filters.sortOrder}
                          onChange={(e) => setFilters(prev => ({ ...prev, sortOrder: e.target.value }))}
                          className="w-full appearance-none bg-white border border-emerald-200/80 text-slate-800 py-2.5 pl-3 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        >
                          <option value="">Mặc định</option>
                          <option value="asc">Giá thấp đến cao</option>
                          <option value="desc">Giá cao đến thấp</option>
                        </select>
                        <ArrowUpDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1.5 relative">
                      <label className="text-xs font-bold text-slate-500">Dữ liệu QR</label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsQrDropdownOpen(prev => !prev)}
                          className="w-full flex items-center justify-between bg-white border border-emerald-200/80 text-slate-800 py-2.5 px-3 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-left transition-all"
                        >
                          <span className="truncate">
                            {filters.selectedQrs
                              ? filters.selectedQrs.length === 0
                                ? "Không chọn"
                                : `Đã chọn (${filters.selectedQrs.length})`
                              : `Tất cả (${uniqueQrs.length})`}
                          </span>
                          <ChevronDown
                            size={16}
                            className={`text-slate-400 shrink-0 transition-transform ${isQrDropdownOpen ? "rotate-180" : ""}`}
                          />
                        </button>
                        {isQrDropdownOpen && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsQrDropdownOpen(false)} />
                            <div className="absolute left-0 right-0 mt-1.5 border border-slate-200 rounded-xl p-3 max-h-48 overflow-y-auto space-y-2 bg-white shadow-xl z-20 animate-fade-in">
                              <label className="flex items-center gap-2.5 text-xs font-black text-slate-700 pb-1.5 border-b border-slate-200 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={!filters.selectedQrs || filters.selectedQrs.length === uniqueQrs.length}
                                  onChange={e => {
                                    setFilters(prev => ({
                                      ...prev,
                                      selectedQrs: e.target.checked ? null : []
                                    }));
                                  }}
                                  className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span>Chọn tất cả</span>
                              </label>
                              {uniqueQrs.map(qr => {
                                const isChecked = !filters.selectedQrs || filters.selectedQrs.includes(qr);
                                return (
                                  <label
                                    key={qr}
                                    className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer hover:text-slate-800 transition-colors py-0.5"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={e => {
                                        const currentQrs = filters.selectedQrs || uniqueQrs;
                                        let updated: string[] | null;
                                        if (e.target.checked) {
                                          updated = [...currentQrs, qr];
                                          if (updated.length === uniqueQrs.length) {
                                            updated = null;
                                          }
                                        } else {
                                          updated = currentQrs.filter(q => q !== qr);
                                        }
                                        setFilters(prev => ({
                                          ...prev,
                                          selectedQrs: updated
                                        }));
                                      }}
                                      className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="truncate font-mono">{qr || "(Trống)"}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500">Số lượng cần in</label>
                      <div className="flex gap-2">
                        <input 
                          type="number"
                          min="0"
                          max={filteredPriceData.length}
                          placeholder="VD: 5"
                          value={printQuantity}
                          onChange={(e) => setPrintQuantity(e.target.value)}
                          className="w-full bg-white border border-emerald-200/80 text-slate-800 py-2 px-3 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        />
                        <button 
                          onClick={() => {
                            const qty = parseInt(printQuantity);
                            if (!isNaN(qty) && qty >= 0) {
                              const count = Math.min(qty, filteredPriceData.length);
                              setSelectedIndices(Array.from({ length: count }, (_, i) => i));
                            }
                          }}
                          className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 px-3 py-2 rounded-xl text-xs font-bold transition-colors shrink-0"
                        >
                          Chọn
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Data Table or Instructions */}
                {priceData.length > 0 ? (
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[600px]">
                    <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                          <FilePlus size={20} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">DỮ LIỆU BẢNG GIÁ</h3>
                            {lastUpdatePrice && (
                              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-xs">
                                Cập nhật bởi <strong className="font-black">{updatedBy || '43751'}</strong>
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-slate-500 mt-0.5">
                            Đã lọc {filteredPriceData.length} / {combinedPriceData.length} sản phẩm
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {activeTab === 'popup-all-sp' && (
                          <>
                            <button
                              type="button"
                              onClick={handleAddSelectedToPosmCart}
                              disabled={selectedIndices.length === 0}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer"
                              title="Thêm các sản phẩm đang tick chọn vào giỏ in POSM"
                            >
                              <Plus size={14} />
                              <span>Thêm vào Giỏ in ({selectedIndices.length})</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setIsPosmCartModalOpen(true)}
                              className="relative flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black rounded-xl text-xs shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
                              title="Xem và sửa giá trong Giỏ in POSM để in"
                            >
                              <ShoppingCart size={14} />
                              <span>Giỏ in POSM ({posmCartItems.length})</span>
                              {totalPosmCartStickers > 0 && (
                                <span className="bg-white text-emerald-800 text-[10px] font-black px-1.5 py-0.2 rounded-full ml-0.5">
                                  {totalPosmCartStickers} tem
                                </span>
                              )}
                            </button>
                          </>
                        )}
                        {(activeTab === 'sticker-event-dmx' || activeTab === 'all-sticker' || activeTab === 'sticker-event') && (
                          <>
                            <button
                              type="button"
                              onClick={handleAddSelectedToCart}
                              disabled={selectedIndices.length === 0}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer"
                              title="Thêm các sản phẩm đang tick chọn vào giỏ hàng in"
                            >
                              <Plus size={14} />
                              <span>Thêm đã chọn ({selectedIndices.length})</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setIsCartModalOpen(true)}
                              className="relative flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black rounded-xl text-xs shadow-sm transition-all cursor-pointer"
                              title="Xem và in danh sách sản phẩm trong giỏ hàng"
                            >
                              <ShoppingCart size={14} />
                              <span>Giỏ in ({cartItems.length})</span>
                              {totalCartStickers > 0 && (
                                <span className="bg-slate-950 text-amber-300 text-[10px] font-black px-1.5 py-0.2 rounded-full ml-0.5">
                                  {totalCartStickers} tem
                                </span>
                              )}
                            </button>
                          </>
                        )}
                        {saveMessage.text && (
                          <span className={`text-xs font-bold ${saveMessage.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>
                            {saveMessage.text}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="overflow-auto flex-1 p-0" style={{ WebkitOverflowScrolling: 'touch' }}>
                      <table className="w-full text-left border-collapse border border-slate-200 min-w-[900px]">
                        <thead className="sticky top-0 z-10">
                          <tr className="bg-slate-100 shadow-sm">
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 w-10 text-center">
                              <input 
                                type="checkbox" 
                                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                checked={filteredPriceData.length > 0 && selectedIndices.length === filteredPriceData.length}
                                onChange={handleSelectAll}
                              />
                            </th>
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">STT</th>
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-center">SL In</th>
                            {(activeTab === 'sticker-event-dmx' || activeTab === 'popup-all-sp') && (
                              <th className={`py-3 px-2 text-xs font-bold uppercase tracking-wider border-b border-slate-200 text-center w-14 ${activeTab === 'popup-all-sp' ? 'text-emerald-700 bg-emerald-50/60' : 'text-indigo-700 bg-indigo-50/60'}`}>
                                Giỏ in
                              </th>
                            )}
                            {activeTab === 'sticker-event-dmx' && (
                              <th className="py-2.5 px-3 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-center bg-slate-50/80">
                                <div className="flex flex-col items-center gap-1">
                                  <span>Tồn kho</span>
                                  <button
                                    type="button"
                                    onClick={handleSetPrintQtyToInventoryAll}
                                    className="px-2 py-0.5 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-800 rounded-md text-[9px] font-black uppercase tracking-wider transition-colors shadow-xs"
                                    title="Gán số lượng in bằng tồn kho cho tất cả sản phẩm đang lọc"
                                  >
                                    Lấy theo tồn
                                  </button>
                                </div>
                              </th>
                            )}
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Mã SP</th>
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Tên sản phẩm</th>
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Ngành hàng</th>
                            {activeTab !== 'sticker-mln' && activeTab !== 'sticker-gvgs' && <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">Nhóm hàng</th>}
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">QR điện thoại</th>
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-right w-36">Giá gốc</th>
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-right w-36">Giá giảm</th>
                            <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 text-center w-10">Xóa</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {pagedPriceData.map(({ item, globalIndex: index }) => (
                            <tr key={item.id || index} className={`hover:bg-slate-50 transition-colors ${item.isManual ? 'bg-amber-50/30' : ''}`}>
                              <td className="py-3 px-4 text-center">
                                <input 
                                  type="checkbox" 
                                  className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                  checked={selectedIndices.includes(index)}
                                  onChange={() => handleSelectRow(index)}
                                />
                              </td>
                              <td className="py-3 px-4 text-sm font-medium text-slate-500">{index + 1}</td>
                              <td className="py-3 px-4 text-center">
                                <input 
                                  type="number" 
                                  min="0"
                                  className="w-16 bg-white border border-slate-200 text-slate-700 py-1 px-2 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center"
                                  value={printQuantities[index] ?? 0}
                                  onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 0)}
                                />
                              </td>
                              {activeTab === 'popup-all-sp' && (
                                <td className="py-3 px-2 text-center bg-emerald-50/20">
                                  <button
                                    type="button"
                                    onClick={() => handleAddToCartPosm(item, printQuantities[index] || 1)}
                                    className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-100 rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer"
                                    title={`Thêm ${item.name} (${printQuantities[index] || 1} tem) vào giỏ in POSM`}
                                  >
                                    <ShoppingCart size={16} />
                                  </button>
                                </td>
                              )}
                              {activeTab === 'sticker-event-dmx' && (
                                <td className="py-3 px-2 text-center bg-indigo-50/20">
                                  <button
                                    type="button"
                                    onClick={() => handleAddToCart(item, printQuantities[index] || 1)}
                                    className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-100 rounded-lg transition-colors inline-flex items-center justify-center cursor-pointer"
                                    title={`Thêm ${item.name} (${printQuantities[index] || 1} tem) vào giỏ in`}
                                  >
                                    <ShoppingCart size={16} />
                                  </button>
                                </td>
                              )}
                              {activeTab === 'sticker-event-dmx' && (
                                <td className="py-3 px-4 text-center text-sm font-black text-emerald-600 bg-slate-50/40">
                                  {item.tonKho ?? 0}
                                </td>
                              )}
                              <td className="py-3 px-4 text-sm font-bold text-indigo-600">{item.maSanPham || item.productCode || '-'}</td>
                              <td className="py-3 px-4 text-sm font-bold text-slate-800">{item.name}</td>
                              <td className="py-3 px-4 text-sm font-medium text-slate-600">{item.nganhHang || '-'}</td>
                              {activeTab !== 'sticker-mln' && activeTab !== 'sticker-gvgs' && <td className="py-3 px-4 text-sm font-medium text-slate-600">{item.nhomHang || '-'}</td>}
                              <td className="py-3 px-4 text-sm font-medium text-slate-500 font-mono tracking-wider">{item.qrData || '-'}</td>
                              <td className="py-3 px-4 text-sm font-medium text-slate-600 text-right">
                                <div className="relative inline-block">
                                  <input 
                                    type="text"
                                    className="w-32 bg-white border border-slate-200 text-slate-700 py-1 pl-2 pr-6 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-right"
                                    value={item.originalPrice ? Number(item.originalPrice).toLocaleString('vi-VN') : ''}
                                    placeholder="0"
                                    onFocus={(e) => e.target.select()}
                                    onChange={(e) => handlePriceChange(index, 'originalPrice', e.target.value)}
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 pointer-events-none select-none">
                                    đ
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-sm font-bold text-red-600 text-right">
                                <div className="relative inline-block">
                                  <input 
                                    type="text"
                                    className="w-32 bg-white border border-slate-200 text-red-600 py-1 pl-2 pr-6 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-right"
                                    value={item.discountPrice ? Number(item.discountPrice).toLocaleString('vi-VN') : ''}
                                    placeholder="0"
                                    onFocus={(e) => e.target.select()}
                                    onChange={(e) => handlePriceChange(index, 'discountPrice', e.target.value)}
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-red-400 pointer-events-none select-none">
                                    đ
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-center">
                                <button 
                                  onClick={() => handleDeleteRow(index)}
                                  className="text-slate-400 hover:text-red-500 transition-colors"
                                  title="Xóa dòng này"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Bar */}
                    <div className="p-3 md:p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                        <span>Hiển thị</span>
                        <select
                          value={tablePageSize}
                          onChange={(e) => {
                            setTablePageSize(Number(e.target.value));
                            setTableCurrentPage(1);
                          }}
                          className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-black text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs"
                        >
                          <option value={50}>50 dòng / trang</option>
                          <option value={100}>100 dòng / trang</option>
                          <option value={200}>200 dòng / trang</option>
                          <option value={500}>500 dòng / trang</option>
                          <option value={99999}>Tất cả ({filteredPriceData.length})</option>
                        </select>
                        <span className="text-slate-400 font-normal">|</span>
                        <span>
                          {filteredPriceData.length === 0 ? '0' : `${(tableCurrentPage - 1) * tablePageSize + 1} - ${Math.min(tableCurrentPage * tablePageSize, filteredPriceData.length)}`} / {filteredPriceData.length} sản phẩm
                        </span>
                      </div>

                      {totalTablePages > 1 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={tableCurrentPage <= 1}
                            onClick={() => setTableCurrentPage(1)}
                            className="px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                            title="Trang đầu"
                          >
                            « Đầu
                          </button>
                          <button
                            type="button"
                            disabled={tableCurrentPage <= 1}
                            onClick={() => setTableCurrentPage(prev => Math.max(1, prev - 1))}
                            className="px-3 py-1 text-xs font-bold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                          >
                            ‹ Trước
                          </button>
                          <div className="px-3 py-1 text-xs font-black bg-emerald-600 text-white rounded-lg shadow-xs">
                            Trang {tableCurrentPage} / {totalTablePages}
                          </div>
                          <button
                            type="button"
                            disabled={tableCurrentPage >= totalTablePages}
                            onClick={() => setTableCurrentPage(prev => Math.min(totalTablePages, prev + 1))}
                            className="px-3 py-1 text-xs font-bold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                          >
                            Sau ›
                          </button>
                          <button
                            type="button"
                            disabled={tableCurrentPage >= totalTablePages}
                            onClick={() => setTableCurrentPage(totalTablePages)}
                            className="px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                            title="Trang cuối"
                          >
                            Cuối »
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl shadow-sm border border-indigo-100 p-6 md:p-8 relative overflow-hidden">
                    {/* Background subtle tint */}
                    <div className="absolute inset-0 bg-indigo-50/30 pointer-events-none"></div>
                    
                    <div className="relative z-10">
                      <div className="flex items-start gap-4 mb-8">
                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                          <Info size={24} className="text-indigo-600" />
                        </div>
                        <div>
                          <h2 className="text-xl font-black text-slate-800 tracking-tight">Hướng Dẫn Xuất File Giá Từ ERP</h2>
                          <p className="text-slate-500 mt-1">Làm theo các bước sau để thêm dữ liệu vào công cụ</p>
                        </div>
                      </div>

                      <div className="space-y-5">
                        <div className="flex items-start gap-3">
                          <span className="text-indigo-600 font-black text-lg w-6 shrink-0">1.</span>
                          <div className="text-slate-700 font-medium pt-0.5">
                            Truy cập: <span className="inline-block bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-mono text-sm font-bold tracking-tight">ERP {'>'} In bảng giá</span>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <span className="text-indigo-600 font-black text-lg w-6 shrink-0">2.</span>
                          <div className="text-slate-700 font-medium pt-0.5">
                            Chọn Ngành hàng: <span className="inline-block bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-mono text-sm font-bold tracking-tight">Điện gia dụng, Dụng cụ nhà bếp,...</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="text-indigo-600 font-black text-lg w-6 shrink-0">3.</span>
                          <div className="text-slate-700 font-medium pt-0.5">
                            Chọn Nhóm hàng: <span className="inline-block bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-mono text-sm font-bold tracking-tight">Tất cả</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="text-indigo-600 font-black text-lg w-6 shrink-0">4.</span>
                          <div className="text-slate-700 font-medium pt-0.5">
                            Chọn Vị trí trưng bày: <span className="inline-block bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-mono text-sm font-bold tracking-tight">2 - Kệ trưng bày</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="text-indigo-600 font-black text-lg w-6 shrink-0">5.</span>
                          <div className="text-slate-700 font-medium pt-0.5">
                            Chọn Mẫu in: <span className="inline-block bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-mono text-sm font-bold tracking-tight">81 - Bảng giá Gia Dụng - Phụ Kiện rút gọn...</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="text-indigo-600 font-black text-lg w-6 shrink-0">6.</span>
                          <div className="text-slate-700 font-medium pt-0.5">
                            Xuất file: Bấm nút <span className="font-bold">"In"</span>, sau đó chọn định dạng <span className="inline-block bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-mono text-sm font-bold tracking-tight">Excel Workbook Data - only (*.xlsx)</span>.
                          </div>
                        </div>
                      </div>

                      <div className="mt-10 pt-6 border-t border-indigo-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Lưu ý quan trọng</h3>
                        <p className="text-sm text-slate-600">
                          Đảm bảo bạn đã chọn đúng siêu thị và ngành hàng trước khi xuất file để dữ liệu in ra được chính xác nhất.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                  </>
                  )
                )}
              </div>
              </div>
            )}
            </motion.div>
          )}

          {activeTab === 'in-dia-chi' && (
            <motion.div
              key="in-dia-chi"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
              className="bg-white rounded-[20px] shadow-sm border border-[#e2e8f0] overflow-hidden"
              style={{ fontFamily: "'Inter', 'UTM Avo', Arial, sans-serif" }}
            >
              {/* III. HEADER — GIỐNG HÌNH MẪU */}
              <div className="bg-white px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-[12px] bg-[#10b981] text-white flex items-center justify-center shrink-0">
                    <MapPin size={24} strokeWidth={2.3} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[19px] sm:text-[22px] font-black text-[#0f172a] uppercase tracking-tight leading-tight">
                      IN ĐỊA CHỈ (TỜ RƠI A4)
                    </h2>
                    <p className="text-[12.5px] sm:text-[13.5px] text-[#64748b] font-medium leading-snug mt-0.5">
                      Tạo mẫu in địa chỉ tờ rơi (6 ô / A4) nhanh chóng và chuyên nghiệp
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => setIsAddressGuideOpen(true)}
                    className="h-[38px] px-3.5 sm:px-4 bg-white hover:bg-[#f8fafc] text-[#0f172a] border border-[#cbd5e1] rounded-[10px] text-[12px] font-extrabold uppercase tracking-wide inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText size={16} className="text-[#0f172a]" strokeWidth={2.2} />
                    <span>HƯỚNG DẪN</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPrintModalOpen(true)}
                    className="h-[38px] px-3.5 sm:px-4 bg-white hover:bg-[#f8fafc] text-[#0f172a] border border-[#cbd5e1] rounded-[10px] text-[12px] font-extrabold uppercase tracking-wide inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Eye size={16} className="text-[#0f172a]" strokeWidth={2.2} />
                    <span>XEM MẪU IN</span>
                  </button>
                </div>
              </div>

              {/* IV. BỐ CỤC CHÍNH HAI CỘT (46% Trái / 54% Phải) */}
              <div className="p-3 sm:p-5 bg-[#f4f7fb]/65">
                <div className="grid grid-cols-1 lg:grid-cols-[46fr_54fr] gap-4 xl:gap-5 items-stretch">
                  {/* V. CỘT TRÁI — 4 NHÓM NHẬP LIỆU MÀU PASTEL */}
                  <div className="bg-white rounded-[16px] border border-[#e2e8f0] p-3.5 sm:p-4 flex flex-col justify-between gap-3.5 min-w-0">
                    {/* NHÓM 1: THÔNG TIN SIÊU THỊ (Xanh dương pastel) */}
                    <div className="rounded-[14px] border border-[#dbeafe] bg-[#f8fbff] overflow-hidden">
                      <div className="bg-[#eaf3ff] px-3.5 py-2.5 flex items-center gap-2.5 border-b border-[#dbeafe]/80">
                        <span className="w-7 h-7 rounded-full bg-[#0b63f3] text-white font-extrabold text-[13px] flex items-center justify-center shrink-0">
                          1
                        </span>
                        <Store size={20} className="text-[#0b63f3] shrink-0" strokeWidth={2.2} />
                        <div className="min-w-0">
                          <h3 className="text-[13.5px] font-extrabold text-[#0f172a] uppercase leading-tight">
                            THÔNG TIN SIÊU THỊ
                          </h3>
                          <p className="text-[11.5px] text-[#64748b] font-medium leading-tight mt-0.5">
                            Thông tin hiển thị ở phần đầu của tờ rơi
                          </p>
                        </div>
                      </div>
                      <div className="p-3.5 space-y-2.5">
                        <div>
                          <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                            Tên siêu thị
                          </label>
                          <input
                            type="text"
                            value={addressFlyerData.headerTitle}
                            onChange={e => {
                              const newHeaderTitle = e.target.value;
                              setAddressFlyerData(prev => {
                                const nextFooterTitle = resolveAddressFlyerFooterTitle(
                                  newHeaderTitle,
                                  undefined,
                                  configuredStoreName
                                );
                                return {
                                  ...prev,
                                  headerTitle: newHeaderTitle,
                                  footerTitle: nextFooterTitle,
                                };
                              });
                            }}
                            placeholder={configuredStoreName || "ĐIỆN MÁY XANH AN BIÊN"}
                            className="w-full h-[40px] bg-white border border-[#cbd5e1] rounded-[9px] px-3.5 text-[13.5px] font-medium text-[#0f172a] focus:outline-none focus:border-[#0b63f3] focus:ring-2 focus:ring-[#0b63f3]/15 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                            Địa chỉ / Ghi chú
                          </label>
                          <input
                            type="text"
                            value={addressFlyerData.headerSubtitle}
                            onChange={e => {
                              const newSubtitle = e.target.value;
                              setAddressFlyerData(prev => ({
                                ...prev,
                                headerSubtitle: newSubtitle,
                              }));
                            }}
                            placeholder="(Ngã tư đèn xanh đèn đỏ đường Nguyễn Tất Thành)"
                            className="w-full h-[40px] bg-white border border-[#cbd5e1] rounded-[9px] px-3.5 text-[13.5px] font-medium text-[#0f172a] focus:outline-none focus:border-[#0b63f3] focus:ring-2 focus:ring-[#0b63f3]/15 transition-all"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[12px] font-semibold text-[#334155]">
                              Tiêu đề khung cuối tờ rơi
                            </label>
                            <span className="text-[10.5px] text-[#0b63f3] font-medium">
                              (Tự động đổi theo dòng ở trên)
                            </span>
                          </div>
                          <input
                            type="text"
                            value={addressFlyerData.footerTitle}
                            onChange={e =>
                              setAddressFlyerData(prev => ({
                                ...prev,
                                footerTitle: e.target.value,
                              }))
                            }
                            placeholder={configuredStoreName || "ĐIỆN MÁY XANH AN BIÊN"}
                            className="w-full h-[40px] bg-white border border-[#cbd5e1] rounded-[9px] px-3.5 text-[13.5px] font-medium text-[#0f172a] focus:outline-none focus:border-[#0b63f3] focus:ring-2 focus:ring-[#0b63f3]/15 transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* NHÓM 2: THƯ MỜI (Hồng pastel) */}
                    <div className="rounded-[14px] border border-[#fbcfe8] bg-[#fff9fc] overflow-hidden">
                      <div className="bg-[#fdebf3] px-3.5 py-2.5 flex items-center gap-2.5 border-b border-[#fbcfe8]/80">
                        <span className="w-7 h-7 rounded-full bg-[#e61e6e] text-white font-extrabold text-[13px] flex items-center justify-center shrink-0">
                          2
                        </span>
                        <Mail size={20} className="text-[#e61e6e] shrink-0" strokeWidth={2.2} />
                        <div className="min-w-0">
                          <h3 className="text-[13.5px] font-extrabold text-[#0f172a] uppercase leading-tight">
                            THƯ MỜI
                          </h3>
                          <p className="text-[11.5px] text-[#64748b] font-medium leading-tight mt-0.5">
                            Tiêu đề và đối tượng khách mời
                          </p>
                        </div>
                      </div>
                      <div className="p-3.5 space-y-2.5">
                        <div>
                          <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                            Tiêu đề thư mời
                          </label>
                          <input
                            type="text"
                            value={addressFlyerData.invitationTitle}
                            onChange={e => setAddressFlyerData({ ...addressFlyerData, invitationTitle: e.target.value })}
                            placeholder="THƯ MỜI, THỨ 7 TUẦN NÀY"
                            className="w-full h-[40px] bg-white border border-[#cbd5e1] rounded-[9px] px-3.5 text-[13.5px] font-medium text-[#0f172a] focus:outline-none focus:border-[#e61e6e] focus:ring-2 focus:ring-[#e61e6e]/15 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                            Đối tượng kính mời
                          </label>
                          <input
                            type="text"
                            value={addressFlyerData.invitationTarget}
                            onChange={e => setAddressFlyerData({ ...addressFlyerData, invitationTarget: e.target.value })}
                            placeholder="Kính mời: Quý Khách Hàng thân yêu"
                            className="w-full h-[40px] bg-white border border-[#cbd5e1] rounded-[9px] px-3.5 text-[13.5px] font-medium text-[#0f172a] focus:outline-none focus:border-[#e61e6e] focus:ring-2 focus:ring-[#e61e6e]/15 transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* NHÓM 3: NỘI DUNG SỰ KIỆN (Xanh lá pastel) */}
                    <div className="rounded-[14px] border border-[#bbf7d0] bg-[#f7fef9] overflow-hidden">
                      <div className="bg-[#e6f9ed] px-3.5 py-2.5 flex items-center gap-2.5 border-b border-[#bbf7d0]/80">
                        <span className="w-7 h-7 rounded-full bg-[#16a34a] text-white font-extrabold text-[13px] flex items-center justify-center shrink-0">
                          3
                        </span>
                        <Calendar size={20} className="text-[#16a34a] shrink-0" strokeWidth={2.2} />
                        <div className="min-w-0">
                          <h3 className="text-[13.5px] font-extrabold text-[#0f172a] uppercase leading-tight">
                            NỘI DUNG SỰ KIỆN
                          </h3>
                          <p className="text-[11.5px] text-[#64748b] font-medium leading-tight mt-0.5">
                            Thời gian, địa điểm và nội dung chương trình
                          </p>
                        </div>
                      </div>
                      <div className="p-3.5 space-y-2.5">
                        <div>
                          <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                            Thời gian & địa điểm
                          </label>
                          <div className="relative flex items-center">
                            <Calendar size={16} className="absolute left-3 text-[#0b63f3] pointer-events-none" strokeWidth={2.2} />
                            <input
                              type="text"
                              value={addressFlyerData.eventTimeLocation}
                              onChange={e => setAddressFlyerData({ ...addressFlyerData, eventTimeLocation: e.target.value })}
                              placeholder={configuredStoreName ? `Ngày 28/03 đến ${configuredStoreName}` : "Ngày 28/03 đến ĐIỆN MÁY XANH AN BIÊN"}
                              className="w-full h-[40px] bg-white border border-[#cbd5e1] rounded-[9px] pl-9 pr-3.5 text-[13.5px] font-medium text-[#0f172a] focus:outline-none focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/15 transition-all"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#334155] mb-1">
                            Mô tả sự kiện
                          </label>
                          <input
                            type="text"
                            value={addressFlyerData.eventDescription}
                            onChange={e => setAddressFlyerData({ ...addressFlyerData, eventDescription: e.target.value })}
                            placeholder="tham gia sự kiện KHAI TRƯƠNG SIÊU GIẢM GIÁ ĐẾN"
                            className="w-full h-[40px] bg-white border border-[#cbd5e1] rounded-[9px] px-3.5 text-[13.5px] font-medium text-[#0f172a] focus:outline-none focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/15 transition-all"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                          {/* Mức giảm giá % */}
                          <div className="bg-[#eef5ff] border border-[#dbeafe] rounded-[11px] p-2 flex items-center gap-2">
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center text-[#0b63f3] font-black text-[22px] shrink-0 select-none">
                              %
                            </div>
                            <div className="flex-1 min-w-0">
                              <label className="block text-[11px] font-semibold text-[#475569] mb-1 leading-none">
                                Mức giảm giá %
                              </label>
                              <input
                                type="text"
                                value={addressFlyerData.discountPercentage}
                                onChange={e => setAddressFlyerData({ ...addressFlyerData, discountPercentage: e.target.value })}
                                placeholder="50%"
                                className="w-full h-[36px] bg-white border border-[#cbd5e1] rounded-[8px] px-2.5 text-[15px] font-black text-[#0f172a] focus:outline-none focus:border-[#0b63f3]"
                              />
                            </div>
                          </div>

                          {/* Thời gian áp dụng */}
                          <div className="bg-[#eef5ff] border border-[#dbeafe] rounded-[11px] p-2 flex items-center gap-2">
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center text-[#0b63f3] shrink-0">
                              <Clock size={22} strokeWidth={2.2} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <label className="block text-[11px] font-semibold text-[#475569] mb-1 leading-none">
                                Thời gian áp dụng
                              </label>
                              <input
                                type="text"
                                value={addressFlyerData.duration}
                                onChange={e => setAddressFlyerData({ ...addressFlyerData, duration: e.target.value })}
                                placeholder="1 NGÀY DUY NHẤT 28/03"
                                className="w-full h-[36px] bg-white border border-[#cbd5e1] rounded-[8px] px-2.5 text-[12.5px] font-bold text-[#0f172a] focus:outline-none focus:border-[#0b63f3]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* NHÓM 4: DANH MỤC & ƯU ĐÃI (Cam pastel) */}
                    <div className="rounded-[14px] border border-[#fed7aa] bg-[#fffcf7] overflow-hidden">
                      <div className="bg-[#fff3e0] px-3.5 py-2.5 flex items-center gap-2.5 border-b border-[#fed7aa]/80">
                        <span className="w-7 h-7 rounded-full bg-[#f59e0b] text-white font-extrabold text-[13px] flex items-center justify-center shrink-0">
                          4
                        </span>
                        <Tag size={20} className="text-[#f59e0b] shrink-0" strokeWidth={2.2} />
                        <div className="min-w-0">
                          <h3 className="text-[13.5px] font-extrabold text-[#0f172a] uppercase leading-tight">
                            DANH MỤC & ƯU ĐÃI
                          </h3>
                          <p className="text-[11.5px] text-[#64748b] font-medium leading-tight mt-0.5">
                            Chọn các ngành hàng nổi bật để hiển thị
                          </p>
                        </div>
                      </div>
                      <div className="p-3.5 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                          {ADDRESS_CATEGORY_OPTIONS.map(cat => {
                            const isChecked = selectedAddressCategories.includes(cat.value);
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleToggleAddressCategory(cat.value)}
                                className={`h-[38px] px-2.5 rounded-[9px] border flex items-center gap-2 text-left transition-all cursor-pointer min-w-0 ${
                                  isChecked
                                    ? 'bg-[#f0f6ff] border-[#93c5fd] text-[#0b63f3]'
                                    : 'bg-white border-[#e2e8f0] text-[#475569] hover:border-[#cbd5e1]'
                                }`}
                              >
                                <span
                                  className={`w-4 h-4 rounded-[4px] flex items-center justify-center shrink-0 transition-colors ${
                                    isChecked
                                      ? 'bg-[#0b63f3] text-white border border-[#0b63f3]'
                                      : 'bg-white border border-[#cbd5e1]'
                                  }`}
                                >
                                  {isChecked && <Check size={11} strokeWidth={3} />}
                                </span>
                                <span className="text-[10.5px] font-extrabold tracking-tight truncate">
                                  {cat.label}
                                </span>
                              </button>
                            );
                          })}

                          {/* Checkbox thứ 6: Khác (nhập thêm...) */}
                          <button
                            type="button"
                            onClick={() => {
                              const nextChecked = !isCustomCategoryChecked;
                              setIsCustomCategoryChecked(nextChecked);
                              applyCategoriesToAddressData(
                                selectedAddressCategories,
                                nextChecked ? customCategoryText : ''
                              );
                            }}
                            className={`h-[38px] px-2.5 rounded-[9px] border flex items-center gap-2 text-left transition-all cursor-pointer min-w-0 ${
                              isCustomCategoryChecked
                                ? 'bg-[#f0f6ff] border-[#93c5fd] text-[#0b63f3]'
                                : 'bg-white border-[#e2e8f0] text-[#475569] hover:border-[#cbd5e1]'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-[4px] flex items-center justify-center shrink-0 transition-colors ${
                                isCustomCategoryChecked
                                  ? 'bg-[#0b63f3] text-white border border-[#0b63f3]'
                                  : 'bg-white border border-[#cbd5e1]'
                              }`}
                            >
                              {isCustomCategoryChecked && <Check size={11} strokeWidth={3} />}
                            </span>
                            <span className="text-[11px] font-semibold tracking-tight truncate">
                              Khác (nhập thêm...)
                            </span>
                          </button>
                        </div>

                        {isCustomCategoryChecked && (
                          <div className="pt-1">
                            <input
                              type="text"
                              value={customCategoryText}
                              onChange={e => {
                                const val = e.target.value;
                                setCustomCategoryText(val);
                                applyCategoriesToAddressData(selectedAddressCategories, val);
                              }}
                              placeholder="Nhập thêm ngành hàng (VD: LOA KÉO - PHỤ KIỆN)..."
                              className="w-full h-[38px] bg-white border border-[#93c5fd] rounded-[9px] px-3 text-[12.5px] font-medium text-[#0f172a] focus:outline-none focus:border-[#0b63f3]"
                            />
                          </div>
                        )}

                        <div className="pt-0.5">
                          <button
                            type="button"
                            onClick={handleResetAddressContent}
                            className="h-[36px] px-3.5 bg-white hover:bg-[#f8fafc] text-[#0f172a] border border-[#cbd5e1] rounded-[9px] text-[11.5px] font-extrabold uppercase tracking-wide inline-flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <RefreshCw size={14} className="text-[#0f172a]" strokeWidth={2.3} />
                            <span>ĐẶT LẠI NỘI DUNG</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* VI. CỘT PHẢI — XEM TRƯỚC BẢN IN TRẮNG ĐEN & NÚT THAO TÁC */}
                  <div className="bg-white rounded-[16px] border border-[#e2e8f0] p-3.5 sm:p-4 flex flex-col justify-between gap-3.5 min-w-0">
                    {/* 1. Header khu vực xem trước */}
                    <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-[12px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-[10px] bg-[#10b981] text-white flex items-center justify-center shrink-0">
                          <Eye size={20} strokeWidth={2.2} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-[13.5px] sm:text-[14.5px] font-extrabold text-[#0f172a] uppercase leading-tight">
                            XEM TRƯỚC MẪU IN (6 Ô / A4)
                          </h3>
                          <p className="text-[11.5px] text-[#64748b] font-medium leading-tight mt-0.5">
                            Đây là bản xem trước 6 ô tờ rơi. Khi in sẽ chia thành 6 ô / A4.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setAddressPreviewMode('1')}
                          className={`h-[34px] px-3 rounded-[8px] border text-[12px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                            addressPreviewMode === '1'
                              ? 'bg-[#1e232a] text-white border-[#1e232a]'
                              : 'bg-white text-[#334155] border-[#cbd5e1] hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-[3px] border ${
                              addressPreviewMode === '1' ? 'border-white' : 'border-[#94a3b8]'
                            }`}
                          />
                          <span>Xem 1 ô</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAddressPreviewMode('6')}
                          className={`h-[34px] px-3 rounded-[8px] border text-[12px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                            addressPreviewMode === '6'
                              ? 'bg-[#1e232a] text-white border-[#1e232a]'
                              : 'bg-white text-[#334155] border-[#cbd5e1] hover:bg-slate-50'
                          }`}
                        >
                          <LayoutGrid size={14} />
                          <span>Xem 6 ô (A4)</span>
                        </button>
                      </div>
                    </div>

                    {/* 2. Khung xem trước tờ rơi trắng đen */}
                    <div
                      ref={addressPreviewBoxRef}
                      className="bg-white border border-[#e2e8f0] rounded-[12px] p-2 sm:p-2.5 flex-1 flex flex-col items-center justify-center overflow-hidden min-h-[360px]"
                    >
                      {addressPreviewMode === '6' ? (
                        <div
                          className="relative overflow-hidden flex items-start justify-center"
                          style={{
                            width: `${Math.round(738 * addressGridScale)}px`,
                            height: `${Math.round(692 * addressGridScale)}px`,
                          }}
                        >
                          <div
                            style={{
                              width: '738px',
                              height: '692px',
                              transform: `scale(${addressGridScale})`,
                              transformOrigin: 'top left',
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              display: 'grid',
                              gridTemplateColumns: 'repeat(3, 246px)',
                              gridTemplateRows: 'repeat(2, 346px)',
                              backgroundColor: '#ffffff',
                            }}
                          >
                            {Array.from({ length: 6 }).map((_, idx) => {
                              const colIdx = idx % 3;
                              const rowIdx = Math.floor(idx / 3);
                              return (
                                <div
                                  key={idx}
                                  className="relative flex items-center justify-center"
                                  style={{
                                    padding: '5px',
                                    borderRight: colIdx < 2 ? '1px dashed #cbd5e1' : 'none',
                                    borderBottom: rowIdx === 0 ? '1px dashed #cbd5e1' : 'none',
                                    boxSizing: 'border-box',
                                  }}
                                >
                                  <AddressFlyerPreview item={addressFlyerData} variant="preview" storeName={configuredStoreName} />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="w-full flex flex-col items-center justify-center gap-3 py-2">
                          <div className="flex items-center gap-2 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-2.5 py-1 text-xs font-semibold text-[#475569]">
                            <button
                              type="button"
                              onClick={() => setAddressSingleZoom(z => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                              className="p-1 hover:bg-white rounded cursor-pointer text-[#0f172a]"
                              title="Thu nhỏ"
                            >
                              <ZoomOut size={15} />
                            </button>
                            <span className="min-w-[44px] text-center font-bold text-[#0f172a]">
                              {Math.round(addressSingleZoom * 100)}%
                            </span>
                            <button
                              type="button"
                              onClick={() => setAddressSingleZoom(z => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                              className="p-1 hover:bg-white rounded cursor-pointer text-[#0f172a]"
                              title="Phóng to"
                            >
                              <ZoomIn size={15} />
                            </button>
                          </div>

                          <div
                            className="relative overflow-hidden flex items-start justify-center"
                            style={{
                              width: `${Math.round(236 * addressSingleZoom)}px`,
                              height: `${Math.round(334 * addressSingleZoom)}px`,
                            }}
                          >
                            <div
                              style={{
                                width: '236px',
                                height: '334px',
                                transform: `scale(${addressSingleZoom})`,
                                transformOrigin: 'top left',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                              }}
                            >
                              <AddressFlyerPreview item={addressFlyerData} variant="preview" storeName={configuredStoreName} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* IX. HAI NÚT THAO TÁC PHÍA DƯỚI */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        onClick={saveAddressConfig}
                        disabled={isSaving}
                        className="h-[54px] bg-white hover:bg-[#f0f6ff] text-[#1e3a8a] border-[1.5px] border-[#93c5fd] hover:border-[#3b82f6] rounded-[10px] font-extrabold text-[13.5px] uppercase tracking-wide flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 cursor-pointer"
                      >
                        {isSaving ? (
                          <Loader2 className="animate-spin text-[#0b63f3]" size={20} />
                        ) : (
                          <Save size={20} className="text-[#0b63f3]" strokeWidth={2.2} />
                        )}
                        <span>LƯU CẤU HÌNH</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDirectPrintAddressFlyer}
                        className="h-[54px] bg-[#1e232a] hover:bg-[#0f172a] text-white border border-[#1e232a] rounded-[10px] font-extrabold text-[13.5px] uppercase tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                      >
                        <Printer size={20} className="text-white" strokeWidth={2.2} />
                        <span>IN ĐỊA CHỈ (6 Ô / A4)</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Hướng dẫn sử dụng In Địa Chỉ */}
              {isAddressGuideOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden">
                  <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#f8fafc]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#10b981] text-white flex items-center justify-center">
                          <FileText size={18} />
                        </div>
                        <h3 className="font-extrabold text-[#0f172a] text-sm uppercase">
                          Hướng dẫn tạo & in tờ rơi địa chỉ (6 ô / A4)
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsAddressGuideOpen(false)}
                        className="w-8 h-8 rounded-lg hover:bg-slate-200/60 flex items-center justify-center text-slate-600 cursor-pointer"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    <div className="p-5 space-y-3 text-[13px] text-slate-700 leading-relaxed">
                      <p>
                        <strong>1. Nhập thông tin tờ rơi:</strong> Điền tên siêu thị, địa chỉ, tiêu đề thư mời, thời gian sự kiện, mức giảm giá % và chọn các ngành hàng hiển thị ở cột bên trái.
                      </p>
                      <p>
                        <strong>2. Kiểm tra bản xem trước:</strong> Cột bên phải hiển thị trực tiếp bản in trắng đen (chế độ <strong>Xem 6 ô (A4)</strong> hoặc <strong>Xem 1 ô</strong>).
                      </p>
                      <p>
                        <strong>3. Lưu cấu hình:</strong> Nhấn <strong>LƯU CẤU HÌNH</strong> để lưu lại nội dung cho siêu thị hiện tại và tự động khôi phục khi tải lại trang.
                      </p>
                      <p>
                        <strong>4. In tờ rơi chuẩn A4:</strong> Nhấn <strong>IN ĐỊA CHỈ (6 Ô / A4)</strong> để mở hộp thoại in chuẩn 1 trang A4 dọc (3 cột × 2 hàng = 6 ô trắng đen sắc nét), hoặc nhấn <strong>XEM MẪU IN</strong> để xuất PDF/Ảnh.
                      </p>
                    </div>
                    <div className="px-5 py-3 bg-[#f8fafc] border-t border-slate-200 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setIsAddressGuideOpen(false)}
                        className="px-4 py-2 bg-[#1e232a] text-white text-xs font-bold uppercase rounded-lg cursor-pointer"
                      >
                        Đã hiểu
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* X & XI. BẢN IN TRẮNG ĐEN ĐỘC LẬP KHI NHẤN IN TRỰC TIẾP (6 Ô / 1 TRANG A4 DỌC) */}
              {!isPrintModalOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                  <div className="address-flyer-print-portal hidden print:block">
                    <style type="text/css" media="print">{`
                      @page {
                        size: A4 portrait;
                        margin: 0;
                      }
                      html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 210mm !important;
                        height: 296mm !important;
                        max-height: 296mm !important;
                        overflow: hidden !important;
                        background: #ffffff !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                      }
                      body > *:not(.address-flyer-print-portal) {
                        display: none !important;
                      }
                      #root {
                        display: none !important;
                      }
                      .address-flyer-print-portal {
                        display: block !important;
                        position: static !important;
                        width: 210mm !important;
                        height: 296mm !important;
                        max-height: 296mm !important;
                        margin: 0 auto !important;
                        padding: 5mm 4.5mm !important;
                        box-sizing: border-box !important;
                        background: #ffffff !important;
                        overflow: hidden !important;
                        page-break-after: avoid !important;
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                      }
                      .address-flyer-print-grid {
                        width: 100% !important;
                        height: 100% !important;
                        display: grid !important;
                        grid-template-columns: repeat(3, 1fr) !important;
                        grid-template-rows: repeat(2, 1fr) !important;
                        column-gap: 1.5mm !important;
                        row-gap: 2mm !important;
                        align-items: center !important;
                        justify-items: center !important;
                        background: #ffffff !important;
                      }
                    `}</style>
                    <div className="address-flyer-print-grid">
                      {Array.from({ length: 6 }).map((_, index) => (
                        <div
                          key={index}
                          style={{
                            width: '66mm',
                            height: '142mm',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            backgroundColor: '#ffffff',
                          }}
                        >
                          <AddressFlyerPreview item={addressFlyerData} variant="print" storeName={configuredStoreName} />
                        </div>
                      ))}
                    </div>
                  </div>,
                  document.body
                )}
            </motion.div>
          )}

          {activeTab === 'in-phieu-bh' && (
            <motion.div
              key="in-phieu-bh"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-[32px] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 min-h-[500px]"
            >
              <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
                  <FileText size={24} />
                </div>
                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Cấu hình In Phiếu Bảo Hành (Phiếu BH)</h2>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                <div className="xl:col-span-7 space-y-6 max-h-[750px] overflow-y-auto pr-2">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-3 text-sm uppercase tracking-wider text-sky-700">1. Điền thông tin nhanh</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="md:col-span-2">
                        <label className="text-xs font-bold text-slate-500 block mb-1">Tên siêu thị</label>
                        <input
                          type="text"
                          placeholder="Ví dụ: ĐIỆN MÁY XANH PHƯỜNG 8"
                          value={phieuBhData.tenSieuThi}
                          onChange={e => setPhieuBhData({ ...phieuBhData, tenSieuThi: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Thời hạn bảo hành SP (tháng/năm)</label>
                        <input
                          type="text"
                          placeholder="Ví dụ: 12"
                          value={phieuBhData.sanPhamBh}
                          onChange={e => setPhieuBhData({ ...phieuBhData, sanPhamBh: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Thời hạn bảo hành Remote (tháng)</label>
                        <input
                          type="text"
                          placeholder="Ví dụ: 6"
                          value={phieuBhData.remoteBh}
                          onChange={e => setPhieuBhData({ ...phieuBhData, remoteBh: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Giao trước (số ngày)</label>
                        <input
                          type="text"
                          placeholder="Ví dụ: 3"
                          value={phieuBhData.giaoTruocNgay}
                          onChange={e => setPhieuBhData({ ...phieuBhData, giaoTruocNgay: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Chi tiết / Ngày giao hàng</label>
                        <input
                          type="text"
                          placeholder="Ví dụ: 25/06/2026"
                          value={phieuBhData.giaoTruocText}
                          onChange={e => setPhieuBhData({ ...phieuBhData, giaoTruocText: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs font-bold text-slate-500 block mb-1">Số điện thoại Hỗ trợ và mua hàng</label>
                        <input
                          type="text"
                          placeholder="Ví dụ: 1800.1061 hoặc hotline siêu thị"
                          value={phieuBhData.hoTroMuaHang}
                          onChange={e => setPhieuBhData({ ...phieuBhData, hoTroMuaHang: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-3 text-sm uppercase tracking-wider text-sky-700">2. Layout in</h3>
                    <div>
                      <label className="text-xs font-bold text-slate-500 block mb-2">Chọn số lượng phiếu trên một trang in:</label>
                      <div className="flex flex-col md:flex-row gap-3">
                        {[
                          { value: '1', label: '1 Phiếu / Trang A4 Dọc' },
                          { value: '2', label: '2 Phiếu / Trang A4 Ngang (Cỡ A5)' },
                          { value: '4', label: '4 Phiếu / Trang A4 Dọc (Cỡ A6)' },
                          { value: 'right', label: 'In bên phải (Trang A5 Ngang) điều chỉnh bố cục vừa trang in A5 Ngang' }
                        ].map(item => (
                          <label key={item.value} className="flex items-center gap-2 cursor-pointer font-semibold text-xs text-slate-700">
                            <input
                              type="radio"
                              name="phieuBhLayout"
                              value={item.value}
                              checked={phieuBhPrintLayout === item.value}
                              onChange={() => setPhieuBhPrintLayout(item.value)}
                              className="text-sky-600 focus:ring-sky-500"
                            />
                            {item.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                    <h3 className="font-bold text-slate-800 mb-2 text-sm uppercase tracking-wider text-sky-700 font-black">3. Biên soạn điều khoản (7 dòng chính)</h3>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 2 - Điều 1 (30 ngày đầu)</label>
                      <textarea
                        value={phieuBhData.row2Line1}
                        onChange={e => setPhieuBhData({ ...phieuBhData, row2Line1: e.target.value })}
                        rows={2}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 2 - Điều 2 (Qua 30 ngày)</label>
                      <textarea
                        value={phieuBhData.row2Line2}
                        onChange={e => setPhieuBhData({ ...phieuBhData, row2Line2: e.target.value })}
                        rows={2}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 2 - Điều 3 (Sản phẩm đổi trả)</label>
                      <textarea
                        value={phieuBhData.row2Line3}
                        onChange={e => setPhieuBhData({ ...phieuBhData, row2Line3: e.target.value })}
                        rows={2}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 2 - Điều 4 (Khấu trừ tháng đầu)</label>
                        <input
                          type="text"
                          value={phieuBhData.row2Line4}
                          onChange={e => setPhieuBhData({ ...phieuBhData, row2Line4: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 2 - Điều 5 (Khấu trừ tháng tiếp theo)</label>
                        <input
                          type="text"
                          value={phieuBhData.row2Line5}
                          onChange={e => setPhieuBhData({ ...phieuBhData, row2Line5: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 4 - Phí vật tư</label>
                      <input
                        type="text"
                        value={phieuBhData.row4Text}
                        onChange={e => setPhieuBhData({ ...phieuBhData, row4Text: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 5 - Tư vấn khách hàng</label>
                      <input
                        type="text"
                        value={phieuBhData.row5Text}
                        onChange={e => setPhieuBhData({ ...phieuBhData, row5Text: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 6 - Số điện thoại bảo hành</label>
                      <input
                        type="text"
                        value={phieuBhData.row6Line1}
                        onChange={e => setPhieuBhData({ ...phieuBhData, row6Line1: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Dòng 7 - Ghi chú phụ chân trang</label>
                      <input
                        type="text"
                        placeholder="Để trống hoặc ghi chú thêm (ví dụ: Chữ ký khách hàng, v.v.)"
                        value={phieuBhData.row7Text}
                        onChange={e => setPhieuBhData({ ...phieuBhData, row7Text: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="xl:col-span-5 flex flex-col items-center gap-6">
                  <div className="w-full bg-slate-50 rounded-3xl p-5 border border-slate-100 flex flex-col items-center">
                    <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wider text-sky-700 self-start">Xem trước phiếu bảo hành</h3>
                    <div className="border border-slate-300 shadow-md bg-white rounded-md overflow-hidden relative" style={{ transform: 'scale(0.85)', transformOrigin: 'top center', marginBottom: phieuBhPrintLayout === 'right' ? '-80px' : '-50px' }}>
                      <div className="flex items-center justify-center bg-white" style={{ width: phieuBhPrintLayout === 'right' ? '98mm' : '105mm', height: phieuBhPrintLayout === 'right' ? '132mm' : '148.5mm' }}>
                        <PhieuBHPreview item={phieuBhData} layout={phieuBhPrintLayout} />
                      </div>
                    </div>
                  </div>

                  <div className="w-full flex gap-3 mt-4">
                    <button
                      onClick={savePhieuBhConfig}
                      disabled={isSaving}
                      className="flex-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-800 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-md transition-all disabled:opacity-50 cursor-pointer text-xs uppercase"
                    >
                      {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                      Lưu Cấu Hình
                    </button>
                    <button
                      onClick={() => setIsPrintModalOpen(true)}
                      className="flex-1 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-600/20 hover:shadow-xl transition-all cursor-pointer text-xs uppercase"
                    >
                      <Printer size={20} />
                      IN PHIẾU BH
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          </AnimatePresence>
          )}
        </div>
      </div>

      <BienBanTinhTrangHangHoa 
        isOpen={isBienBanModalOpen}
        onClose={() => setIsBienBanModalOpen(false)}
        title={bienBanTitle}
      />

      <BaoGiaCongTyModal 
        isOpen={isBaoGiaModalOpen}
        onClose={() => setIsBaoGiaModalOpen(false)}
      />

      <PrintLayoutModal
        isOpen={isLayoutModalOpen}
        isCe={activeTab === 'sticker-ce'}
        isLk={activeTab === 'sticker-lk'}
        isPopupAllSp={activeTab === 'popup-all-sp'}
        onClose={() => setIsLayoutModalOpen(false)}
        onConfirm={(style, layout, showPromoLabel) => {
          setPrintConfig({ style, layout, showPromoLabel });
          setIsLayoutModalOpen(false);
          setIsPrintModalOpen(true);
        }}
      />

      <StickerPrintModal 
        isOpen={isPrintModalOpen} 
        onClose={() => {
          setIsPrintModalOpen(false);
          setPrintSource('table');
        }} 
        data={
          activeTab === 'sticker-dcnb'
            ? Array(24).fill({})
            : activeTab === 'in-dia-chi'
              ? Array(6).fill({ ...addressFlyerData, storeName: configuredStoreName })
              : activeTab === 'in-phieu-bh'
                ? (phieuBhPrintLayout === 'right' ? [null, phieuBhData] : Array(parseInt(phieuBhPrintLayout || '2')).fill(phieuBhData))
                : activeTab === 'sticker-dong-gia-100k'
                  ? Array.from({ length: dongGiaQuantity || 16 }).map(() => ({
                      name: dongGiaTitle || 'ĐỒNG GIÁ',
                      originalPrice: 0,
                      discountPrice: numericDongGiaPrice,
                      isDongGia: true,
                      maSanPham: '',
                      productCode: '',
                      qrData: ''
                    }))
                  : (isPrintModalOpen ? (
                      (activeTab === 'sticker-event-dmx' && printSource === 'cart')
                        ? cartItems.flatMap(item => Array(item.quantity || 1).fill(item))
                        : (activeTab === 'popup-all-sp' && printSource === 'posm_cart')
                          ? posmCartItems.flatMap(item => Array(item.quantity || 1).fill(item))
                          : filteredPriceData.flatMap((item, index) => {
                              const isSelected = selectedIndices.length === 0 || selectedIndices.includes(index);
                              const quantity = printQuantities[index] || 1;
                              return isSelected && quantity > 0 ? Array(quantity).fill(item) : [];
                            })
                    ) : [])
        } 
        config={
          activeTab === 'in-dia-chi'
            ? { style: 'address_flyer', layout: '6', showPromoLabel: false }
            : activeTab === 'in-phieu-bh'
              ? { style: 'phieu_bh', layout: phieuBhPrintLayout, showPromoLabel: false }
              : printConfig
        }
        mlnHeaderTemplate={activeTab === 'sticker-gvgs' ? gvgsHeaderTemplate : mlnHeaderTemplate}
        mlnFooterTemplate={activeTab === 'sticker-gvgs' ? gvgsFooterTemplate : mlnFooterTemplate}
        promoLabelText={promoLabelTextVal}
        onLayoutChange={(newLayout) => {
          setPrintConfig(prev => ({ ...prev, layout: newLayout }));
          if (activeTab === 'sticker-event-dmx' || activeTab === 'sticker-dong-gia-100k') {
            setEventPrintLayout(newLayout);
          } else if (activeTab === 'popup-all-sp') {
            setPopupPrintLayout(newLayout);
          } else if (activeTab === 'sticker-lk') {
            setLkPrintLayout(newLayout);
          } else if (activeTab === 'sticker-ce') {
            setCePrintLayout(newLayout);
          } else if (activeTab === 'sticker-mln') {
            setMlnPrintLayout(newLayout);
          } else if (activeTab === 'sticker-gvgs') {
            setGvgsPrintLayout(newLayout);
          } else if (activeTab === 'in-phieu-bh') {
            setPhieuBhPrintLayout(newLayout);
          }
        }}
      />

      {/* Modal Giỏ Hàng In - EVENT ĐMX */}
      {isCartModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 md:p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] shadow-2xl overflow-hidden border border-slate-200 flex flex-col">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-5 py-4 text-slate-950 flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-slate-950/10 backdrop-blur-xs flex items-center justify-center text-slate-950 font-black">
                  <ShoppingCart size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-base md:text-lg uppercase tracking-wider leading-tight text-slate-950">
                      Giỏ Hàng In Tem - EVENT ĐMX
                    </h3>
                    <span className="bg-slate-950 text-amber-300 text-xs font-black px-2.5 py-0.5 rounded-full shadow-xs">
                      {cartItems.length} sản phẩm
                    </span>
                    <span className="text-[10px] font-bold text-emerald-950 bg-emerald-200/80 px-2 py-0.5 rounded-lg border border-emerald-400/50 shadow-2xs flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                      <span>Cloud: <strong>{currentStoreId && currentStoreId !== 'ALL' ? currentStoreId : 'Siêu thị'}</strong></span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-900/90 font-semibold mt-0.5">
                    Đồng bộ Cloud Realtime trên Firestore • Hiển thị trên mọi thiết bị và trình duyệt • Tổng {totalCartStickers} tem in
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsCartModalOpen(false)}
                className="w-9 h-9 rounded-full bg-black/10 hover:bg-black/20 text-slate-950 flex items-center justify-center transition-colors cursor-pointer"
                title="Đóng modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Toolbar if cart has items */}
            {cartItems.length > 0 ? (
              <>
                <div className="px-4 sm:px-5 py-2.5 sm:py-3 bg-amber-50/70 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs shrink-0">
                  <div className="flex items-center gap-2 text-slate-700 font-medium">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                    <span className="text-[11px] sm:text-xs">
                      Dữ liệu giỏ in được đồng bộ tự động lên Firebase theo siêu thị <strong>{currentStoreId && currentStoreId !== 'ALL' ? currentStoreId : ''}</strong>, truy cập từ máy tính hoặc điện thoại khác đều hiển thị đầy đủ ngay lập tức.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer hover:border-red-300 shrink-0 self-end sm:self-auto"
                  >
                    <Trash2 size={13} />
                    <span>Xóa toàn bộ giỏ hàng</span>
                  </button>
                </div>

                {/* Thanh công cụ Set SL In Hàng Loạt */}
                <div className="px-3.5 sm:px-5 py-2.5 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-amber-500/10 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2.5 text-xs shrink-0">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                    <div className="flex items-center gap-1.5 font-black text-slate-800 uppercase tracking-wider text-[11px] sm:text-xs">
                      <Sparkles size={14} className="text-amber-600 shrink-0" />
                      <span>Set SL in toàn bộ:</span>
                    </div>

                    {/* Nút = 1 tem */}
                    <button
                      type="button"
                      onClick={() => handleSetAllCartQty(1)}
                      className="px-2.5 sm:px-3 py-1 bg-white hover:bg-amber-100 text-slate-900 border border-amber-300 hover:border-amber-400 rounded-xl text-xs font-black shadow-2xs transition-all cursor-pointer active:scale-95 flex items-center gap-1"
                      title="Đặt số lượng in của tất cả sản phẩm trong giỏ thành 1 tem"
                    >
                      <span>= 1 tem</span>
                    </button>

                    {/* Nút = 2 tem */}
                    <button
                      type="button"
                      onClick={() => handleSetAllCartQty(2)}
                      className="px-2.5 sm:px-3 py-1 bg-white hover:bg-amber-100 text-slate-900 border border-amber-300 hover:border-amber-400 rounded-xl text-xs font-black shadow-2xs transition-all cursor-pointer active:scale-95 flex items-center gap-1"
                      title="Đặt số lượng in của tất cả sản phẩm trong giỏ thành 2 tem"
                    >
                      <span>= 2 tem</span>
                    </button>

                    {/* Nút theo Tồn kho */}
                    <button
                      type="button"
                      onClick={handleSetAllCartQtyByTonKho}
                      className="px-2.5 sm:px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 hover:border-emerald-400 rounded-xl text-xs font-black shadow-2xs transition-all cursor-pointer active:scale-95 flex items-center gap-1"
                      title="Đặt số lượng in của từng sản phẩm bằng chính số lượng tồn kho (tối thiểu 1)"
                    >
                      <span>Theo Tồn kho</span>
                    </button>

                    {/* Nhập số lượng ngẫu nhiên / tùy chọn */}
                    <div className="inline-flex items-center bg-white border border-slate-300 rounded-xl overflow-hidden shadow-2xs focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20">
                      <span className="text-[11px] font-bold text-slate-400 pl-2.5 pr-1 select-none">SL:</span>
                      <input
                        type="number"
                        min="1"
                        max="999"
                        placeholder="Số..."
                        value={bulkCartQty}
                        onChange={(e) => setBulkCartQty(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const val = parseInt(bulkCartQty, 10);
                            if (val > 0) handleSetAllCartQty(val);
                          }
                        }}
                        className="w-14 sm:w-16 py-1 text-center font-black text-slate-900 text-xs focus:outline-none bg-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = parseInt(bulkCartQty, 10);
                          if (val > 0) {
                            handleSetAllCartQty(val);
                          } else {
                            showNotification('Vui lòng nhập số lượng in hợp lệ (> 0)!', 'error');
                          }
                        }}
                        className="px-2.5 sm:px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition-colors cursor-pointer"
                        title="Áp dụng số lượng này cho toàn bộ sản phẩm trong giỏ"
                      >
                        Áp dụng tất cả
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600 font-semibold ml-auto flex items-center gap-1.5">
                    <span>Tổng tem:</span>
                    <span className="bg-amber-200/80 text-amber-950 px-2.5 py-0.5 rounded-lg font-black text-xs">
                      {totalCartStickers} tem
                    </span>
                  </div>
                </div>
              </>
            ) : null}

            {/* Body */}
            <div className="p-4 md:p-5 overflow-y-auto flex-1 space-y-4">
              {cartItems.length === 0 ? (
                <div className="py-16 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-3xl bg-amber-50 border border-amber-200 text-amber-500 flex items-center justify-center mb-4 shadow-sm">
                    <ShoppingBag size={40} />
                  </div>
                  <h4 className="text-base font-black text-slate-800 uppercase tracking-wide">
                    Giỏ hàng in đang trống
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mt-1 font-medium leading-relaxed">
                    Hãy vào danh sách bảng giá sản phẩm EVENT ĐMX, tick chọn sản phẩm hoặc bấm icon <ShoppingCart size={14} className="inline text-indigo-600 mx-1 align-text-bottom" /> trên từng dòng để thêm vào giỏ in!
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsCartModalOpen(false)}
                    className="mt-5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                  >
                    Quay lại bảng giá
                  </button>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto max-h-[46vh]" style={{ WebkitOverflowScrolling: 'touch' }}>
                    <table className="w-full text-left border-collapse min-w-[700px]">
                      <thead className="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-xs border-b border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-3 text-center w-12">STT</th>
                          <th className="py-3 px-3 text-center w-36">
                            <div className="flex items-center justify-center gap-1.5">
                              <span>SL In (Tem)</span>
                              <button
                                type="button"
                                onClick={() => handleSetAllCartQty(1)}
                                className="text-[10px] text-amber-800 bg-amber-200/80 hover:bg-amber-300 px-1.5 py-0.5 rounded font-black cursor-pointer lowercase"
                                title="Đặt nhanh tất cả = 1 tem"
                              >
                                =1
                              </button>
                            </div>
                          </th>
                          <th className="py-3 px-3 text-center w-20">Tồn kho</th>
                          <th className="py-3 px-3">Mã SP</th>
                          <th className="py-3 px-4">Tên sản phẩm</th>
                          <th className="py-3 px-3 text-right">Giá KM</th>
                          <th className="py-3 px-3 text-center w-12">Xóa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {cartItems.map((item, idx) => (
                          <tr key={item.id || idx} className="hover:bg-amber-50/30 transition-colors">
                            <td className="py-3 px-3 text-center font-bold text-slate-400 text-xs">{idx + 1}</td>
                            <td className="py-3 px-3 text-center">
                              <div className="inline-flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCartItemQty(item.id, (item.quantity || 1) - 1)}
                                  className="p-1.5 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                                  title="Giảm 1 tem"
                                >
                                  <Minus size={12} />
                                </button>
                                <input
                                  type="number"
                                  min="1"
                                  value={item.quantity || 1}
                                  onChange={(e) => handleUpdateCartItemQty(item.id, parseInt(e.target.value) || 1)}
                                  className="w-12 text-center text-xs font-black text-slate-800 py-1 focus:outline-none bg-transparent"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCartItemQty(item.id, (item.quantity || 1) + 1)}
                                  className="p-1.5 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                                  title="Tăng 1 tem"
                                >
                                  <Plus size={12} />
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-center font-black text-emerald-600 text-xs">
                              <span className="bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                                {item.tonKho ?? 0}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-xs font-bold text-indigo-600 font-mono">
                              {item.maSanPham || item.productCode || '-'}
                            </td>
                            <td className="py-3 px-4 text-xs font-bold text-slate-800 leading-snug">
                              {item.name}
                              {(item.nganhHang || item.nhomHang) && (
                                <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                                  {[item.nganhHang, item.nhomHang].filter(Boolean).join(' • ')}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="text-xs font-black text-red-600">
                                {Number(item.discountPrice || 0).toLocaleString('vi-VN')} đ
                              </div>
                              {Number(item.originalPrice || 0) > 0 && (
                                <div className="text-[10px] text-slate-400 line-through">
                                  {Number(item.originalPrice || 0).toLocaleString('vi-VN')} đ
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveCartItem(item.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Xóa khỏi giỏ in"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Footer / Quick Print Layout Selector */}
            {cartItems.length > 0 && (
              <div className="p-4 md:p-5 bg-slate-50/90 border-t border-slate-200 shrink-0 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Printer size={16} className="text-indigo-600" />
                    <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                      Chọn Bố Cục In Nhanh Từ Toàn Bộ Giỏ Hàng
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Tổng cộng: <strong className="text-slate-900 font-black">{cartItems.length} sản phẩm</strong> • <strong className="text-orange-600 font-black">{totalCartStickers} tem in</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {[
                    { layout: '1', label: '1 Tem / A4' },
                    { layout: '2', label: '2 Tem / A4' },
                    { layout: '4', label: '4 Tem / A4' },
                    { layout: '8', label: '8 Tem / A4' },
                    { layout: '12', label: '12 Tem / A4' },
                    { layout: '16', label: '16 Tem / A4' },
                  ].map(l => {
                    const pages = Math.ceil(totalCartStickers / parseInt(l.layout));
                    return (
                      <button
                        key={l.layout}
                        type="button"
                        onClick={() => handlePrintFromCart(l.layout)}
                        className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer shadow-2xs ${
                          l.layout === '4' || l.layout === '8'
                            ? 'bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 border-amber-500 font-black'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 font-bold'
                        }`}
                        title={`In ${totalCartStickers} tem theo bố cục ${l.label} (khoảng ${pages} trang A4)`}
                      >
                        <span className="text-xs">{l.label}</span>
                        <span className="text-[10px] opacity-80 font-semibold">~{pages} trang A4</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Giỏ In POSM ALL SP */}
      {isPosmCartModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-4 animate-[fadeIn_0.2s_ease-out] overflow-x-hidden">
          <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-[calc(100vw-12px)] sm:max-w-5xl max-h-[92dvh] sm:max-h-[92vh] shadow-2xl overflow-hidden border border-slate-200 flex flex-col mx-auto">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-3.5 sm:px-5 py-3 sm:py-4 text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center text-white font-black shadow-inner shrink-0">
                  <ShoppingCart size={18} className="sm:w-[22px] sm:h-[22px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h3 className="font-black text-sm sm:text-base md:text-lg uppercase tracking-wider leading-tight text-white truncate">
                      Giỏ In POSM ALL SP
                    </h3>
                    <span className="bg-white/20 text-white text-[10px] sm:text-xs font-black px-2 sm:px-2.5 py-0.5 rounded-full backdrop-blur-xs shadow-2xs border border-white/20 shrink-0">
                      {posmCartItems.length} SP
                    </span>
                    {posmDeletedCarts.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsPosmHistoryModalOpen(true)}
                        className="bg-white/15 hover:bg-white/25 text-white text-[10px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 rounded-full backdrop-blur-xs shadow-2xs border border-white/20 flex items-center gap-1 transition-all cursor-pointer shrink-0"
                        title="Xem lịch sử các giỏ hàng đã xóa và khôi phục"
                      >
                        <RotateCcw size={10} />
                        <span>Lịch sử ({posmDeletedCarts.length})</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-emerald-100 font-semibold mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-snug">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse"></span>
                      <span>Lưu Firestore: <strong className="text-white underline font-black">{currentStoreId && currentStoreId !== 'ALL' ? currentStoreId : 'Siêu thị đang chọn'}</strong></span>
                    </span>
                    <span className="hidden sm:inline">•</span>
                    <span className="hidden sm:inline">Đồng bộ tất cả trình duyệt</span>
                    {isSavingPosmCart && <span className="text-amber-200 italic ml-1">Đang lưu...</span>}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsPosmCartModalOpen(false)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 ml-2"
                title="Đóng modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Toolbar if cart has items */}
            {posmCartItems.length > 0 && (
              <>
                <div className="px-3 sm:px-5 py-2 sm:py-2.5 bg-emerald-50/70 border-b border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs shrink-0">
                  <div className="flex items-center gap-1.5 text-slate-700 font-medium text-[10.5px] sm:text-xs leading-tight">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                    <span>Nhập trực tiếp <strong>Giá gốc</strong> và <strong>Giá giảm</strong>, dữ liệu tự động lưu tức thì.</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsPosmQrScannerOpen(true)}
                      className="flex items-center gap-1 px-2.5 py-1.5 sm:px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-[11px] sm:text-xs font-black shadow-md shadow-emerald-500/20 transition-all cursor-pointer active:scale-95"
                      title="Bật máy quét camera để tự động khớp sản phẩm từ Google Sheet và thêm vào giỏ in"
                    >
                      <Scan size={13} className="animate-pulse" />
                      <span>QUÉT QR MÃ SP</span>
                    </button>
                    {posmDeletedCarts.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsPosmHistoryModalOpen(true)}
                        className="flex items-center gap-1 px-2.5 py-1.5 sm:px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-[11px] sm:text-xs font-bold transition-all shadow-2xs cursor-pointer hover:border-slate-300"
                        title="Xem danh sách các giỏ in đã xóa và khôi phục"
                      >
                        <History size={12} className="text-amber-600" />
                        <span>Đã xóa ({posmDeletedCarts.length})</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleClearPosmCart}
                      className="flex items-center gap-1 px-2.5 py-1.5 sm:px-3 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-xl text-[11px] sm:text-xs font-bold transition-all shadow-2xs cursor-pointer hover:border-red-300"
                    >
                      <Trash2 size={12} />
                      <span>Xóa toàn bộ giỏ</span>
                    </button>
                  </div>
                </div>

                {/* Thanh công cụ Set SL In Hàng Loạt cho POSM ALL SP */}
                <div className="px-3 sm:px-5 py-2 bg-gradient-to-r from-emerald-600/10 via-teal-600/5 to-emerald-600/10 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                    <div className="flex items-center gap-1.5 font-black text-slate-800 uppercase tracking-wider text-[11px] sm:text-xs">
                      <Sparkles size={14} className="text-emerald-700 shrink-0" />
                      <span>Set SL in toàn bộ:</span>
                    </div>

                    {/* Nút = 1 tem */}
                    <button
                      type="button"
                      onClick={() => handleSetAllPosmCartQty(1)}
                      className="px-2.5 sm:px-3 py-1 bg-white hover:bg-emerald-100 text-slate-900 border border-emerald-300 hover:border-emerald-400 rounded-xl text-xs font-black shadow-2xs transition-all cursor-pointer active:scale-95 flex items-center gap-1"
                      title="Đặt số lượng in của tất cả sản phẩm thành 1 tem"
                    >
                      <span>= 1 tem</span>
                    </button>

                    {/* Nút = 2 tem */}
                    <button
                      type="button"
                      onClick={() => handleSetAllPosmCartQty(2)}
                      className="px-2.5 sm:px-3 py-1 bg-white hover:bg-emerald-100 text-slate-900 border border-emerald-300 hover:border-emerald-400 rounded-xl text-xs font-black shadow-2xs transition-all cursor-pointer active:scale-95 flex items-center gap-1"
                      title="Đặt số lượng in của tất cả sản phẩm thành 2 tem"
                    >
                      <span>= 2 tem</span>
                    </button>

                    {/* Nút theo Tồn kho */}
                    <button
                      type="button"
                      onClick={handleSetAllPosmCartQtyByTonKho}
                      className="px-2.5 sm:px-3 py-1 bg-white hover:bg-teal-50 text-teal-800 border border-teal-300 hover:border-teal-400 rounded-xl text-xs font-black shadow-2xs transition-all cursor-pointer active:scale-95 flex items-center gap-1"
                      title="Đặt số lượng in của từng sản phẩm bằng chính số lượng tồn kho (tối thiểu 1)"
                    >
                      <span>Theo Tồn kho</span>
                    </button>

                    {/* Nhập số lượng ngẫu nhiên / tùy chọn */}
                    <div className="inline-flex items-center bg-white border border-slate-300 rounded-xl overflow-hidden shadow-2xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20">
                      <span className="text-[11px] font-bold text-slate-400 pl-2.5 pr-1 select-none">SL:</span>
                      <input
                        type="number"
                        min="1"
                        max="999"
                        placeholder="Số..."
                        value={bulkPosmCartQty}
                        onChange={(e) => setBulkPosmCartQty(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const val = parseInt(bulkPosmCartQty, 10);
                            if (val > 0) handleSetAllPosmCartQty(val);
                          }
                        }}
                        className="w-14 sm:w-16 py-1 text-center font-black text-slate-900 text-xs focus:outline-none bg-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = parseInt(bulkPosmCartQty, 10);
                          if (val > 0) {
                            handleSetAllPosmCartQty(val);
                          } else {
                            showNotification('Vui lòng nhập số lượng in hợp lệ (> 0)!', 'error');
                          }
                        }}
                        className="px-2.5 sm:px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition-colors cursor-pointer"
                        title="Áp dụng số lượng này cho toàn bộ sản phẩm trong giỏ POSM"
                      >
                        Áp dụng tất cả
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600 font-semibold ml-auto flex items-center gap-1.5">
                    <span>Tổng tem:</span>
                    <span className="bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-lg font-black text-xs">
                      {totalPosmCartStickers} tem
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* Body */}
            <div className="p-2 sm:p-4 overflow-y-auto overflow-x-hidden flex-1 space-y-3 w-full max-w-full">
              {posmCartItems.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center">
                  {/* Banner khôi phục giỏ vừa xóa gần nhất nếu có */}
                  {posmDeletedCarts.length > 0 && (
                    <div className="w-full max-w-lg mb-6 p-4 bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-teal-500/10 border-2 border-emerald-500/40 rounded-3xl text-left shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/30">
                          <RotateCcw size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                            <span>Giỏ Vừa Xóa Gần Nhất</span>
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                              {posmDeletedCarts[0].totalItems} SP • {posmDeletedCarts[0].totalStickers} tem
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                            Đã xóa lúc: {new Date(posmDeletedCarts[0].deletedAt).toLocaleString('vi-VN')} {posmDeletedCarts[0].deletedBy ? `(${posmDeletedCarts[0].deletedBy})` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-emerald-200/60">
                        <button
                          type="button"
                          onClick={() => handleRestorePosmCart(posmDeletedCarts[0], 'replace')}
                          className="flex-1 py-2 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <RotateCcw size={13} />
                          <span>KHÔI PHỤC GIỎ NÀY NGAY</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPosmHistoryModalOpen(true)}
                          className="py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
                        >
                          Tất cả lịch sử ({posmDeletedCarts.length})
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="w-20 h-20 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-4 shadow-sm">
                    <ShoppingBag size={40} />
                  </div>
                  <h4 className="text-base font-black text-slate-800 uppercase tracking-wide">
                    Giỏ In POSM Đang Trống
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mt-1 font-medium leading-relaxed">
                    Hãy bấm nút <strong>Quét QR mã sản phẩm</strong> để camera tự động nhận diện và thêm ngay vào giỏ in, hoặc tìm kiếm từ ô Google Sheet!
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
                    <button
                      type="button"
                      onClick={() => setIsPosmQrScannerOpen(true)}
                      className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md shadow-emerald-500/25 cursor-pointer flex items-center gap-2 active:scale-95"
                    >
                      <Scan size={16} className="animate-pulse" />
                      <span>BẬT QUÉT QR MÃ SẢN PHẨM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPosmCartModalOpen(false)}
                      className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                    >
                      Quay lại danh sách sản phẩm
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-full border border-slate-200 rounded-xl sm:rounded-2xl overflow-hidden shadow-2xs bg-white">
                  <div className="w-full max-w-full overflow-x-auto max-h-[46vh] sm:max-h-[50vh]" style={{ WebkitOverflowScrolling: 'touch', maxWidth: '100%' }}>
                    <table className="w-full text-left border-collapse min-w-[640px] sm:min-w-[740px] table-fixed">
                      <colgroup>
                        <col style={{ width: '42px' }} />
                        <col style={{ width: '106px' }} />
                        <col style={{ width: '108px' }} />
                        <col style={{ minWidth: '160px' }} />
                        <col style={{ width: '124px' }} />
                        <col style={{ width: '124px' }} />
                        <col style={{ width: '42px' }} />
                      </colgroup>
                      <thead className="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-xs border-b border-slate-200 text-slate-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                        <tr>
                          <th className="py-2.5 px-1.5 sm:px-2 text-center">STT</th>
                          <th className="py-2.5 px-2 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <span>SL In (Tem)</span>
                              <button
                                type="button"
                                onClick={() => handleSetAllPosmCartQty(1)}
                                className="text-[10px] text-emerald-800 bg-emerald-200/80 hover:bg-emerald-300 px-1.5 py-0.5 rounded font-black cursor-pointer lowercase"
                                title="Đặt nhanh tất cả = 1 tem"
                              >
                                =1
                              </button>
                            </div>
                          </th>
                          <th className="py-2.5 px-2">Mã SP</th>
                          <th className="py-2.5 px-2 sm:px-3">Tên sản phẩm</th>
                          <th className="py-2.5 px-2 text-right">Giá gốc (VNĐ)</th>
                          <th className="py-2.5 px-2 text-right">Giá giảm (VNĐ)</th>
                          <th className="py-2.5 px-1 text-center">Xóa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {posmCartItems.map((item, idx) => (
                          <tr key={item.id || idx} className="hover:bg-emerald-50/20 transition-colors">
                            <td className="py-2 px-1 text-center font-bold text-slate-400 text-xs">{idx + 1}</td>
                            <td className="py-2 px-1.5 text-center">
                              <div className="inline-flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                                <button
                                  type="button"
                                  onClick={() => handleUpdatePosmCartItem(item.id, 'quantity', Math.max(1, (item.quantity || 1) - 1))}
                                  className="p-1 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                                  title="Giảm 1 tem"
                                >
                                  <Minus size={11} />
                                </button>
                                <input
                                  type="number"
                                  min="1"
                                  value={item.quantity || 1}
                                  onChange={(e) => handleUpdatePosmCartItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                                  className="w-9 text-center text-xs font-black text-slate-800 py-0.5 focus:outline-none bg-transparent"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleUpdatePosmCartItem(item.id, 'quantity', (item.quantity || 1) + 1)}
                                  className="p-1 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                                  title="Tăng 1 tem"
                                >
                                  <Plus size={11} />
                                </button>
                              </div>
                            </td>
                            <td className="py-2 px-2 text-[11px] sm:text-xs font-bold text-emerald-700 font-mono truncate">
                              {item.productCode || item.maSanPham || '-'}
                            </td>
                            <td className="py-2 px-2 sm:px-3 text-xs leading-snug">
                              <div className="font-bold text-slate-800 truncate" title={item.name}>
                                {item.name}
                              </div>
                              {(item.nganhHang || item.nhomHang) && (
                                <div className="text-[10px] text-slate-400 font-normal truncate mt-0.5">
                                  {[item.nganhHang, item.nhomHang].filter(Boolean).join(' • ')}
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-2 text-right">
                              <div className="relative inline-block w-full max-w-[115px]">
                                <input 
                                  type="text"
                                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-1 pl-1.5 pr-4 rounded-lg text-xs font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white text-right transition-all"
                                  value={item.originalPrice ? Number(item.originalPrice).toLocaleString('vi-VN') : ''}
                                  placeholder="0"
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) => handleUpdatePosmCartItem(item.id, 'originalPrice', e.target.value)}
                                />
                                <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 pointer-events-none select-none">
                                  đ
                                </span>
                              </div>
                            </td>
                            <td className="py-2 px-2 text-right">
                              <div className="relative inline-block w-full max-w-[115px]">
                                <input 
                                  type="text"
                                  className="w-full bg-rose-50/40 border border-rose-300 text-rose-600 py-1 pl-1.5 pr-4 rounded-lg text-xs font-black focus:outline-none focus:ring-1 focus:ring-rose-500 focus:bg-white text-right transition-all shadow-2xs"
                                  value={item.discountPrice ? Number(item.discountPrice).toLocaleString('vi-VN') : ''}
                                  placeholder="0"
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) => handleUpdatePosmCartItem(item.id, 'discountPrice', e.target.value)}
                                />
                                <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-rose-400 pointer-events-none select-none">
                                  đ
                                </span>
                              </div>
                            </td>
                            <td className="py-2 px-1 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveFromPosmCart(item.id)}
                                className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Xóa khỏi giỏ in"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Footer / POSM Print Buttons */}
            {posmCartItems.length > 0 && (
              <div className="p-3 sm:p-4 bg-slate-50/95 border-t border-slate-200 shrink-0 space-y-2 sm:space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                  <div className="flex items-center gap-1.5">
                    <Printer size={15} className="text-emerald-700 shrink-0" />
                    <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-slate-800">
                      BẤM IN TRỰC TIẾP TỪ GIỎ HÀNG POSM
                    </span>
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-600 font-medium">
                    Tổng: <strong className="text-slate-900 font-black">{posmCartItems.length} SP</strong> • <strong className="text-emerald-700 font-black">{totalPosmCartStickers} tem in</strong>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePrintFromPosmCart('a4_ngang')}
                    className="py-2.5 px-2.5 sm:p-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl sm:rounded-2xl text-[10.5px] sm:text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Printer size={15} className="shrink-0" />
                    <span>IN 1 STICKER / TRANG A4 NGANG ({totalPosmCartStickers} TRANG)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrintFromPosmCart('1')}
                    className="py-2.5 px-2.5 sm:p-3 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white rounded-xl sm:rounded-2xl text-[10.5px] sm:text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-sky-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Printer size={15} className="shrink-0" />
                    <span>IN 1 STICKER / TRANG A5 NGANG ({totalPosmCartStickers} TRANG)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrintFromPosmCart('2')}
                    className="py-2.5 px-2.5 sm:p-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 rounded-xl sm:rounded-2xl text-[10.5px] sm:text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Printer size={15} className="shrink-0" />
                    <span>IN 2 STICKER / TRANG A4 ĐỨNG ({Math.ceil(totalPosmCartStickers / 2)} TRANG)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrintFromPosmCart('2_a5')}
                    className="py-2.5 px-2.5 sm:p-3 bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white rounded-xl sm:rounded-2xl text-[10.5px] sm:text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-cyan-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Printer size={15} className="shrink-0" />
                    <span>IN 2 STICKER / TRANG A5 ĐỨNG ({Math.ceil(totalPosmCartStickers / 2)} TRANG)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrintFromPosmCart('8')}
                    className="py-2.5 px-2.5 sm:p-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl sm:rounded-2xl text-[10.5px] sm:text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-indigo-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Printer size={15} className="shrink-0" />
                    <span>IN 8 STICKER / TRANG A4 NGANG ({Math.ceil(totalPosmCartStickers / 8)} TRANG)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrintFromPosmCart('16')}
                    className="py-2.5 px-2.5 sm:p-3 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white rounded-xl sm:rounded-2xl text-[10.5px] sm:text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-rose-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Printer size={15} className="shrink-0" />
                    <span>IN 16 STICKER / TRANG A4 NGANG ({Math.ceil(totalPosmCartStickers / 16)} TRANG)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Quét QR Mã Sản Phẩm Cho POSM ALL SP */}
      {isPosmQrScannerOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-1.5 sm:p-4 animate-[fadeIn_0.2s_ease-out] overflow-hidden">
          <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-[calc(100vw-12px)] sm:max-w-lg max-h-[94dvh] sm:max-h-[95vh] shadow-2xl overflow-hidden border border-slate-200 flex flex-col mx-auto">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-4 sm:px-5 py-3.5 text-white flex items-center justify-between shrink-0 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center text-white font-black shadow-inner">
                  <Scan size={22} className="animate-pulse" />
                </div>
                <div>
                  <h3 className="font-black text-base md:text-lg uppercase tracking-wider leading-tight text-white flex items-center gap-2">
                    QUÉT QR MÃ SẢN PHẨM
                  </h3>
                  <p className="text-[11px] text-emerald-100 font-semibold mt-0.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                    <span>Tự động khớp & thêm giỏ liên tục ({combinedPriceData.length || googleSheetProducts.length} SP)</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Nút bật/tắt đèn Flash trợ sáng */}
                <button
                  type="button"
                  onClick={togglePosmTorch}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    posmTorchOn 
                      ? 'bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-400/40 ring-2 ring-white scale-105' 
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                  title={posmTorchOn ? "Tắt đèn Flash" : "Bật đèn Flash trợ sáng"}
                >
                  {posmTorchOn ? <Zap size={18} className="fill-slate-950" /> : <ZapOff size={18} />}
                </button>

                {/* Huy hiệu giỏ hàng thời gian thực */}
                <div 
                  onClick={() => {
                    stopPosmScanning();
                    setIsPosmQrScannerOpen(false);
                    setIsPosmCartModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-2xl text-xs font-black text-white shadow-inner cursor-pointer transition-all active:scale-95"
                  title="Bấm để mở giỏ in"
                >
                  <ShoppingCart size={15} className="text-emerald-200" />
                  <span>{posmCartItems.length} SP</span>
                </div>

                <button 
                  type="button"
                  onClick={() => {
                    stopPosmScanning();
                    setIsPosmQrScannerOpen(false);
                  }}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="Đóng máy quét"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Camera Viewport & Toolbar */}
            <div className="p-3 sm:p-4 bg-slate-900 flex-1 flex flex-col items-center justify-center relative overflow-hidden">
              {/* Chọn camera nếu có nhiều camera */}
              {posmCameras.length > 1 && (
                <div className="w-full flex items-center justify-between mb-2 z-10 px-1">
                  <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <Camera size={13} /> Camera:
                  </span>
                  <select
                    value={posmSelectedCameraId}
                    onChange={(e) => setPosmSelectedCameraId(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-white text-xs font-bold rounded-xl px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                  >
                    {posmCameras.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.label || (c.id === 'environment' ? 'Camera Sau (Mặc định)' : 'Camera ' + c.id.substring(0, 5))}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Khung Camera với hiệu ứng Flash khi quét thành công */}
              <div className={`w-full max-w-[340px] aspect-square bg-black rounded-3xl overflow-hidden relative shadow-2xl transition-all duration-300 ${
                posmScanFlash 
                  ? 'border-4 border-emerald-400 ring-4 ring-emerald-300/80 shadow-[0_0_35px_#10b981] scale-[1.02]' 
                  : 'border-2 border-emerald-500/60'
              } flex items-center justify-center`}>
                <div id="posm-cart-reader" className="w-full h-full object-cover"></div>

                {/* Laser animation & 4 góc ngắm */}
                <div className="absolute inset-0 pointer-events-none flex flex-col justify-center items-center">
                  <div className={`w-[78%] h-[72%] rounded-2xl relative transition-colors ${
                    posmScanFlash ? 'border-2 border-emerald-300' : 'border-2 border-emerald-400/70'
                  }`}>
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-emerald-400 -mt-1 -ml-1"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-emerald-400 -mt-1 -mr-1"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-emerald-400 -mb-1 -ml-1"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-emerald-400 -mb-1 -mr-1"></div>
                    
                    {/* Đường laser quét chạy lên xuống */}
                    <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-[bounce_2s_infinite]"></div>
                  </div>
                </div>

                {posmScannerError && (
                  <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-4 text-center z-20">
                    <AlertCircle size={32} className="text-rose-500 mb-2" />
                    <p className="text-xs font-bold text-slate-200">{posmScannerError}</p>
                    <button
                      type="button"
                      onClick={() => startPosmScanning(posmSelectedCameraId || 'environment')}
                      className="mt-3 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Thử lại
                    </button>
                  </div>
                )}
              </div>

              {/* Thông báo trạng thái quét trực tiếp */}
              <div className="w-full mt-3 z-10 min-h-[46px]">
                {posmScanMessage ? (
                  <div className={`p-2.5 rounded-2xl text-xs font-bold flex items-center gap-2.5 transition-all animate-[fadeIn_0.2s_ease-out] shadow-md ${
                    posmScanMessage.type === 'success' 
                      ? 'bg-emerald-500 text-white border border-emerald-300 ring-2 ring-emerald-400/30' 
                      : 'bg-amber-500 text-slate-950 border border-amber-300'
                  }`}>
                    {posmScanMessage.type === 'success' ? (
                      <CheckCircle2 size={18} className="shrink-0 text-white" />
                    ) : (
                      <AlertCircle size={18} className="shrink-0 text-slate-950" />
                    )}
                    <div className="min-w-0 flex-1 leading-snug">
                      {posmScanMessage.text}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] font-medium text-slate-400 text-center flex items-center justify-center gap-1.5 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <span>Đang sẵn sàng quét liên tục • Tự động thêm giỏ ngay khi phát hiện mã</span>
                  </div>
                )}
              </div>
            </div>

            {/* Danh sách các sản phẩm vừa quét trực tiếp với nút chỉnh SL ngay tại chỗ */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 shrink-0 max-h-52 overflow-y-auto space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 px-1">
                <span>Vừa quét ({posmScannedHistory.length} SP):</span>
                <span className="text-emerald-700 font-black">Tổng giỏ in: {totalPosmCartStickers} tem</span>
              </div>
              {posmScannedHistory.length === 0 ? (
                <div className="text-[11px] text-center text-slate-400 py-2.5 italic">
                  Chĩa camera vào mã QR hoặc mã vạch barcode sản phẩm để quét tự động...
                </div>
              ) : (
                posmScannedHistory.slice(0, 4).map((item, idx) => {
                  const code = String(item.productCode || item.maSanPham || '').trim();
                  const inCartItem = posmCartItems.find(it => 
                    (code && (it.maSanPham === code || it.productCode === code)) ||
                    (it.name && it.name === item.name)
                  );
                  const currentQty = inCartItem?.quantity || item.inCartQty || 1;

                  return (
                    <div key={item.id || idx} className="bg-white border border-slate-200/90 rounded-2xl p-2 flex items-center justify-between gap-2 shadow-2xs">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-800 truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 mt-0.5">
                          <span>Mã: <strong className="text-emerald-700">{code || '-'}</strong></span>
                          <span>•</span>
                          <strong className="text-rose-600">{Number(item.discountPrice || 0).toLocaleString('vi-VN')}đ</strong>
                        </div>
                      </div>

                      {/* Bộ nút tăng / giảm số lượng tem trực tiếp */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                          <button
                            type="button"
                            onClick={() => {
                              if (inCartItem) {
                                if (currentQty > 1) {
                                  handleUpdatePosmCartItem(inCartItem.id, 'quantity', currentQty - 1);
                                } else {
                                  handleRemoveFromPosmCart(inCartItem.id, true);
                                }
                              }
                            }}
                            className="p-1 hover:bg-slate-200 text-slate-600 cursor-pointer transition-colors"
                            title="Giảm 1 tem"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="w-7 text-center text-xs font-black text-emerald-800 select-none">
                            {currentQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              handleAddToCartPosm(item, 1, true);
                            }}
                            className="p-1 hover:bg-slate-200 text-slate-600 cursor-pointer transition-colors"
                            title="Tăng 1 tem"
                          >
                            <Plus size={11} />
                          </button>
                        </div>

                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-lg border border-emerald-200">
                          Đã thêm
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-3 sm:p-3.5 bg-white border-t border-slate-200 shrink-0 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  stopPosmScanning();
                  setIsPosmQrScannerOpen(false);
                }}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-colors cursor-pointer active:scale-95"
              >
                Đóng máy quét
              </button>

              <button
                type="button"
                onClick={() => {
                  stopPosmScanning();
                  setIsPosmQrScannerOpen(false);
                  setIsPosmCartModalOpen(true);
                }}
                className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-emerald-500/25 flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
              >
                <ShoppingCart size={16} />
                <span>Xem Giỏ In ({posmCartItems.length} SP • {totalPosmCartStickers} tem)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lịch Sử Giỏ In POSM Đã Xóa & Khôi Phục */}
      {isPosmHistoryModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-1.5 sm:p-4 animate-[fadeIn_0.2s_ease-out] overflow-hidden">
          <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-[calc(100vw-12px)] sm:max-w-2xl max-h-[92dvh] sm:max-h-[92vh] shadow-2xl overflow-hidden border border-slate-200 flex flex-col mx-auto">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 px-5 py-4 text-white flex items-center justify-between shrink-0 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center text-white font-black shadow-inner">
                  <History size={22} className="text-emerald-200" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-base md:text-lg uppercase tracking-wider leading-tight text-white">
                      LỊCH SỬ GIỎ IN ĐÃ XÓA
                    </h3>
                    <span className="bg-white/20 text-white text-xs font-black px-2 py-0.5 rounded-full backdrop-blur-xs shadow-2xs border border-white/20">
                      {posmDeletedCarts.length} lần xóa
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-100 font-semibold mt-0.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                    <span>Siêu thị: <strong className="text-white underline font-black">{currentStoreId && currentStoreId !== 'ALL' ? currentStoreId : 'Siêu thị đang chọn'}</strong> • Khôi phục giỏ in tức thì</span>
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsPosmHistoryModalOpen(false)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Đóng modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Sub-header hướng dẫn */}
            <div className="px-5 py-2.5 bg-amber-50/80 border-b border-amber-200/80 flex items-center justify-between gap-3 text-xs text-amber-900 font-medium shrink-0">
              <div className="flex items-center gap-2">
                <RotateCcw size={14} className="text-amber-700 shrink-0" />
                <span>
                  Bấm <strong>Khôi phục</strong> để phục hồi nguyên vẹn danh sách sản phẩm, số lượng tem và giá đã nhập.
                </span>
              </div>
              {posmDeletedCarts.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllDeletedHistory}
                  className="text-red-600 hover:text-red-700 hover:underline font-bold text-[11px] shrink-0 cursor-pointer"
                >
                  Xóa sạch lịch sử
                </button>
              )}
            </div>

            {/* Body */}
            <div className="p-4 md:p-5 overflow-y-auto flex-1 space-y-3.5">
              {posmDeletedCarts.length === 0 ? (
                <div className="py-16 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                    <Archive size={32} />
                  </div>
                  <h4 className="text-sm font-black text-slate-700 uppercase tracking-wide">
                    Chưa Có Giỏ In Nào Bị Xóa
                  </h4>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Khi bạn xóa giỏ in POSM, bản ghi sẽ tự động được lưu lại tại đây để khôi phục bất cứ khi nào cần.
                  </p>
                </div>
              ) : (
                posmDeletedCarts.map((record, rIdx) => {
                  const isPreviewOpen = posmHistoryPreviewId === record.id;
                  const dateStr = record.deletedAt ? new Date(record.deletedAt).toLocaleString('vi-VN') : 'Không rõ thời gian';

                  return (
                    <div 
                      key={record.id || rIdx}
                      className="border border-slate-200 hover:border-emerald-300 rounded-2xl p-4 bg-white hover:bg-slate-50/50 transition-all shadow-2xs space-y-3"
                    >
                      {/* Tiêu đề & Thông tin lần xóa */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xs">
                            #{rIdx + 1}
                          </div>
                          <div>
                            <div className="text-xs font-black text-slate-800 flex items-center gap-2">
                              <span>{dateStr}</span>
                              {rIdx === 0 && (
                                <span className="bg-emerald-500 text-white text-[9.5px] font-black px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                                  Mới nhất
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                              {record.deletedBy ? `Người xóa: ${record.deletedBy}` : ''}
                            </div>
                          </div>
                        </div>

                        {/* Badges số lượng */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                            {record.totalItems || record.items?.length || 0} sản phẩm
                          </span>
                          <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {record.totalStickers || 0} tem
                          </span>
                        </div>
                      </div>

                      {/* Các nút hành động */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          {/* Nút Khôi Phục */}
                          {posmCartItems.length === 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                handleRestorePosmCart(record, 'replace');
                                setIsPosmHistoryModalOpen(false);
                                setIsPosmCartModalOpen(true);
                              }}
                              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                            >
                              <RotateCcw size={13} />
                              <span>KHÔI PHỤC GIỎ NÀY</span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm('Giỏ in hiện tại đang có ' + posmCartItems.length + ' sản phẩm.\n\nBạn có muốn THAY THẾ toàn bộ giỏ in hiện tại bằng giỏ này?')) {
                                    handleRestorePosmCart(record, 'replace');
                                    setIsPosmHistoryModalOpen(false);
                                    setIsPosmCartModalOpen(true);
                                  }
                                }}
                                className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                                title="Thay thế toàn bộ giỏ hiện tại"
                              >
                                <RotateCcw size={12} />
                                <span>Khôi phục (Ghi đè)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleRestorePosmCart(record, 'merge');
                                  setIsPosmHistoryModalOpen(false);
                                  setIsPosmCartModalOpen(true);
                                }}
                                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                                title="Giữ giỏ hiện tại và cộng dồn thêm sản phẩm của giỏ này"
                              >
                                <Plus size={12} />
                                <span>Gộp thêm</span>
                              </button>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => setPosmHistoryPreviewId(isPreviewOpen ? null : record.id)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                          >
                            {isPreviewOpen ? 'Thu gọn' : `Xem chi tiết (${record.items?.length || 0})`}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteHistoryRecord(record.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Xóa bản ghi lịch sử này"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Chi tiết danh sách sản phẩm trong giỏ nếu bấm Xem chi tiết */}
                      {isPreviewOpen && (
                        <div className="mt-2 pt-2 border-t border-slate-100 max-h-48 overflow-y-auto space-y-1.5 bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80">
                          <div className="text-[11px] font-bold text-slate-600 mb-1">
                            Danh sách {record.items?.length} sản phẩm trong giỏ:
                          </div>
                          {record.items?.map((item, iIdx) => (
                            <div key={item.id || iIdx} className="bg-white p-2 rounded-lg border border-slate-200/60 flex items-center justify-between text-xs gap-2">
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-slate-800 truncate">{item.name}</div>
                                <div className="text-[10px] text-slate-500 font-mono">
                                  Mã: <strong className="text-emerald-700">{item.productCode || item.maSanPham}</strong> • SL: <strong className="text-emerald-700">{item.quantity || 1} tem</strong>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-xs font-bold text-rose-600 font-mono">
                                  {Number(item.discountPrice || 0).toLocaleString('vi-VN')}đ
                                </div>
                                {Number(item.originalPrice || 0) > 0 && (
                                  <div className="text-[10px] text-slate-400 line-through font-mono">
                                    {Number(item.originalPrice).toLocaleString('vi-VN')}đ
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-3.5 bg-slate-50 border-t border-slate-200 shrink-0 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500 font-medium">
                Tự động lưu tối đa 20 lần xóa gần nhất trên Cloud Firestore.
              </span>
              <button
                type="button"
                onClick={() => setIsPosmHistoryModalOpen(false)}
                className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scanner Modal */}
      {isScannerOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-0 md:p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-none md:rounded-3xl max-w-md w-full h-full md:h-auto md:max-h-[90vh] shadow-2xl overflow-hidden border border-slate-100 flex flex-col">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 md:px-6 md:py-4 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <Scan size={20} className="animate-pulse text-indigo-200" />
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wider leading-tight">Quét Tồn Kho</h3>
                  <p className="text-[10px] text-indigo-100 font-medium mt-0.5 truncate max-w-[220px]">
                    Siêu thị: {maKho || 'ALL'}
                  </p>
                </div>
              </div>
              <button 
                onClick={handleCloseScanner}
                className="text-white/80 hover:text-white text-xs font-bold uppercase transition-colors"
              >
                Đóng
              </button>
            </div>

            <div className="flex border-b border-slate-200 bg-slate-50 shrink-0">
              <button 
                onClick={() => {
                  setScannerMode('local');
                  setScannerError(null);
                }}
                className={`flex-1 py-2.5 md:py-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 ${
                  scannerMode === 'local' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                Quét trực tiếp
              </button>
              <button 
                onClick={() => {
                  stopScanning();
                  setScannerMode('qr');
                  setScannerError(null);
                }}
                className={`flex-1 py-2.5 md:py-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 ${
                  scannerMode === 'qr' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                Điện thoại khác
              </button>
            </div>

            <div className="p-4 md:p-6 overflow-hidden flex-1 flex flex-col items-center gap-3 md:gap-4 bg-white min-h-[300px]">
              {scannerMode === 'local' ? (
                <div className="w-full flex-1 flex flex-col items-center gap-3 min-h-0 overflow-hidden">
                  <div className="w-full max-w-[85vw] md:max-w-[320px] aspect-square bg-slate-950 rounded-2xl overflow-hidden relative border border-slate-800 shadow-inner flex items-center justify-center shrink-0">
                    <div id="modal-reader" className="w-full h-full object-cover" />
                    {isScanning && (
                      <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                        <div className="w-[55%] aspect-square max-w-[200px] border-2 border-emerald-500 rounded-2xl relative flex items-center justify-center">
                          <div className="absolute left-1 right-1 h-0.5 bg-emerald-400 shadow-[0_0_8px_#34d399] top-1/2 -translate-y-1/2 animate-pulse" />
                          <div className="absolute top-1.5 left-1.5 w-4 h-4 border-t-2 border-l-2 border-emerald-400 rounded-tl-lg" />
                          <div className="absolute top-1.5 right-1.5 w-4 h-4 border-t-2 border-r-2 border-emerald-400 rounded-tr-lg" />
                          <div className="absolute bottom-1.5 left-1.5 w-4 h-4 border-b-2 border-l-2 border-emerald-400 rounded-bl-lg" />
                          <div className="absolute bottom-1.5 right-1.5 w-4 h-4 border-b-2 border-r-2 border-emerald-400 rounded-br-lg" />
                        </div>
                      </div>
                    )}
                    {scannerError && (
                      <div className="absolute inset-x-3 top-3 bg-rose-500/90 text-white text-[10px] font-bold p-2.5 rounded-xl flex items-center gap-2 backdrop-blur-sm z-20">
                        <ShieldAlert size={14} className="shrink-0" />
                        <p>{scannerError}</p>
                      </div>
                    )}
                  </div>
                  <div className="w-full flex gap-2 shrink-0">
                    <div className="flex-1 relative">
                      <select 
                        value={selectedCameraId}
                        onChange={(e) => handleCameraChange(e.target.value)}
                        className="w-full bg-slate-100 border border-slate-200 text-slate-700 py-2.5 pl-3 pr-8 rounded-xl text-[11px] font-bold focus:outline-none appearance-none cursor-pointer"
                      >
                        <option value="">-- Chọn Camera --</option>
                        {cameras.map((c, i) => (
                          <option key={c.id} value={c.id}>{c.label || `Camera ${i + 1}`}</option>
                        ))}
                      </select>
                      <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    </div>
                    <button 
                      onClick={() => isScanning ? stopScanning() : startScanning(selectedCameraId)}
                      className={`px-3 py-2 rounded-xl text-[11px] font-bold uppercase transition-all flex items-center gap-1.5 text-white ${
                        isScanning ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                      }`}
                    >
                      {isScanning ? 'Tạm dừng' : 'Tiếp tục'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-full flex-1 flex flex-col items-center justify-center gap-4 min-h-0 overflow-hidden py-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center shrink-0">
                    <QRCode 
                      value={`${window.location.origin}${window.location.pathname}?scanner=true&session=${scannerSessionId}&store=${encodeURIComponent(maKho || 'ALL')}`} 
                      size={160} 
                    />
                    <span className="text-[10px] text-slate-400 font-bold uppercase mt-3 tracking-widest text-center">
                      Quét bằng camera điện thoại
                    </span>
                  </div>
                  <div className="text-center space-y-1 shrink-0">
                    <p className="text-xs font-bold text-slate-600">Đang chờ kết nối quét...</p>
                    <p className="text-[10px] text-slate-400 max-w-xs leading-relaxed">
                      Dùng điện thoại quét mã QR phía trên để mở camera điện thoại quét mã vạch sản phẩm tồn kho.
                    </p>
                  </div>
                </div>
              )}

              {/* Manual Input for scanner */}
              <div className="w-full flex gap-2 pt-1 border-t border-slate-100 shrink-0">
                <input 
                  type="text" 
                  placeholder="Nhập mã sản phẩm bằng tay..."
                  value={manualInputCode}
                  onChange={(e) => setManualInputCode(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const code = manualInputCode.trim();
                      if (code) {
                        setScannedCodes(prev => {
                          if (prev.includes(code)) return prev;
                          const next = [code, ...prev];
                          if (scannerSessionId) {
                            supabase.from('scanner_sessions').upsert({
                              id: scannerSessionId,
                              store_id: maKho || 'ALL',
                              scanned_codes: JSON.stringify(next)
                            }, {
                              onConflict: 'id'
                            }).catch(err => console.error('Error syncing manual code:', err));
                          }
                          return next;
                        });
                        setManualInputCode('');
                      }
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    const code = manualInputCode.trim();
                    if (code) {
                      setScannedCodes(prev => {
                        if (prev.includes(code)) return prev;
                        const next = [code, ...prev];
                        if (scannerSessionId) {
                          supabase.from('scanner_sessions').upsert({
                            id: scannerSessionId,
                            store_id: maKho || 'ALL',
                            scanned_codes: JSON.stringify(next)
                          }, {
                            onConflict: 'id'
                          }).catch(err => console.error('Error syncing manual code:', err));
                        }
                        return next;
                      });
                      setManualInputCode('');
                    }
                  }}
                  className="bg-indigo-600 text-white px-3 py-2 rounded-xl text-xs font-bold hover:bg-indigo-700"
                >
                  Thêm
                </button>
              </div>

              {/* Scanned codes list */}
              <div className="w-full bg-slate-50 rounded-2xl border border-slate-100 p-3 flex-1 flex flex-col min-h-[100px] max-h-[140px] overflow-y-auto">
                <div className="flex items-center justify-between mb-2 shrink-0">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Đã quét được</span>
                  <span className="bg-indigo-100 text-indigo-700 text-[9px] font-black px-2.5 py-0.5 rounded-full">
                    {scannedCodes.length} mã
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                  {scannedCodes.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-400 text-[10px] font-bold uppercase py-6">
                      Chưa có sản phẩm nào
                    </div>
                  ) : (
                    scannedCodes.map((code, idx) => (
                      <div key={`${code}-${idx}`} className="bg-white border border-slate-100 py-1 px-2.5 rounded-xl flex items-center justify-between text-xs font-bold text-slate-700 shadow-sm animate-[fadeIn_0.15s_ease-out]">
                        <span className="font-mono tracking-wider text-indigo-600">{code}</span>
                        <button 
                          onClick={() => {
                            const next = scannedCodes.filter(c => c !== code);
                            setScannedCodes(next);
                            if (scannerSessionId) {
                              supabase.from('scanner_sessions').upsert({
                                id: scannerSessionId,
                                store_id: maKho || 'ALL',
                                scanned_codes: JSON.stringify(next)
                              }, {
                                onConflict: 'id'
                              }).catch(err => console.error('Error syncing manual code deletion:', err));
                            }
                          }}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 px-4 py-3 md:px-6 md:py-4 border-t border-slate-100 flex gap-3 shrink-0">
              <button 
                onClick={handleCloseScanner}
                className="flex-1 py-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-2xl text-xs font-bold transition-all uppercase"
              >
                Hủy
              </button>
              <button 
                onClick={handleCompleteScanner}
                disabled={scannedCodes.length === 0}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-2xl text-xs font-bold transition-all uppercase shadow-md flex items-center justify-center gap-1.5"
              >
                <Save size={14} />
                Hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
