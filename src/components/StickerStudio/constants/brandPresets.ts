import {
  BrandConfig,
  BrandPresetId,
  ColorThemePreset,
  FontOption,
  PrintSettings,
  StickerGroupMeta,
} from '../types';

export const STICKER_GROUPS: StickerGroupMeta[] = [
  {
    id: 'gia-soc',
    label: 'STICKER SẢN PHẨM GIÁ SỐC',
    shortLabel: 'Giá Sốc',
    description: 'Mẫu lục giác viền nhiều lớp: Giá cũ/mới, Giá K, Hàng triệu, Giảm %',
    accentGradient: 'from-rose-600 to-orange-500',
    badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
  },
  {
    id: 'gio-vang',
    label: 'STICKER GIỜ VÀNG GIÁ SỐC',
    shortLabel: 'Giờ Vàng',
    description: 'Khuyến mãi theo khung giờ vàng, đếm giờ bắt đầu – kết thúc & ngày áp dụng',
    accentGradient: 'from-amber-500 to-yellow-500',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  {
    id: 'trien-khai',
    label: 'STICKER TRIỂN KHAI',
    shortLabel: 'Triển Khai',
    description: 'Trả chậm 0%, Đặc quyền quà tặng, Hoàn tiền – Thu cũ & Thông báo siêu thị',
    accentGradient: 'from-blue-600 to-cyan-500',
    badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
  },
  {
    id: 'event',
    label: 'STICKER EVENT',
    shortLabel: 'Event',
    description: 'Khai trương, Sinh nhật, Đại tiệc giảm giá, Ngày hội mua sắm & Sự kiện đặc biệt',
    accentGradient: 'from-violet-600 to-fuchsia-500',
    badgeColor: 'bg-violet-100 text-violet-700 border-violet-200',
  },
  {
    id: 'ban-chay',
    label: 'STICKER SẢN PHẨM BÁN CHẠY',
    shortLabel: 'Bán Chạy',
    description: 'Giữ nguyên thiết kế tem tròn chuẩn siêu thị, tùy biến đường kính, viền & số lượng',
    accentGradient: 'from-slate-800 to-slate-950',
    badgeColor: 'bg-slate-200 text-slate-800 border-slate-300',
  },
];

export const BRAND_PRESETS: Record<BrandPresetId, Omit<BrandConfig, 'storeName' | 'customLogoDataUrl'>> = {
  dmx: {
    preset: 'dmx',
    brandName: 'ĐIỆN MÁY XANH',
    tagline: 'Hàng chính hãng • Giá luôn tốt',
    primaryColor: '#003DA5',
    secondaryColor: '#FFD400',
  },
  tgdd: {
    preset: 'tgdd',
    brandName: 'THẾ GIỚI DI ĐỘNG',
    tagline: 'Phục vụ tận tâm • Chính hãng 100%',
    primaryColor: '#111111',
    secondaryColor: '#FFD400',
  },
  custom: {
    preset: 'custom',
    brandName: 'SIÊU THỊ ĐIỆN MÁY',
    tagline: 'Ưu đãi đặc biệt tại siêu thị',
    primaryColor: '#0F172A',
    secondaryColor: '#F59E0B',
  },
};

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  preset: 'dmx',
  brandName: 'ĐIỆN MÁY XANH',
  storeName: 'ĐIỆN MÁY XANH',
  tagline: 'Hàng chính hãng • Giá luôn tốt',
  primaryColor: '#003DA5',
  secondaryColor: '#FFD400',
  customLogoDataUrl: null,
};

export const COLOR_THEME_PRESETS: ColorThemePreset[] = [
  {
    id: 'bw-laser',
    name: 'Đen Trắng (In Laser)',
    primaryColor: '#000000',
    secondaryColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    textColor: '#000000',
    accentTextColor: '#ffffff',
    monochromePrint: true,
  },
  {
    id: 'dmx-official',
    name: 'Điện Máy Xanh',
    primaryColor: '#003DA5',
    secondaryColor: '#FFD400',
    backgroundColor: '#ffffff',
    textColor: '#0B1F4D',
    accentTextColor: '#FFD400',
    monochromePrint: false,
  },
  {
    id: 'tgdd-official',
    name: 'Thế Giới Di Động',
    primaryColor: '#111111',
    secondaryColor: '#FFD400',
    backgroundColor: '#FFFDF0',
    textColor: '#111111',
    accentTextColor: '#FFD400',
    monochromePrint: false,
  },
  {
    id: 'flash-red',
    name: 'Đỏ Giá Sốc',
    primaryColor: '#D91C24',
    secondaryColor: '#FFD400',
    backgroundColor: '#ffffff',
    textColor: '#111827',
    accentTextColor: '#ffffff',
    monochromePrint: false,
  },
  {
    id: 'gold-dark',
    name: 'Vàng Đen Nổi Bật',
    primaryColor: '#000000',
    secondaryColor: '#FFD400',
    backgroundColor: '#FFD400',
    textColor: '#000000',
    accentTextColor: '#FFD400',
    monochromePrint: false,
  },
  {
    id: 'event-royal',
    name: 'Tím Đỏ Event',
    primaryColor: '#6D28D9',
    secondaryColor: '#FDE047',
    backgroundColor: '#ffffff',
    textColor: '#1E1B4B',
    accentTextColor: '#ffffff',
    monochromePrint: false,
  },
];

export const STUDIO_FONT_OPTIONS: FontOption[] = [
  {
    id: 'utm-avo',
    label: 'UTM Avo (Chuẩn Siêu Thị)',
    family: '"UTM Avo", "Montserrat", "Inter", Arial, sans-serif',
    sample: 'GIẢM SỐC 50%',
  },
  {
    id: 'montserrat',
    label: 'Montserrat (Hiện đại đậm)',
    family: '"Montserrat", "UTM Avo", "Inter", Arial, sans-serif',
    sample: 'GIỜ VÀNG GIÁ SỐC',
  },
  {
    id: 'oswald',
    label: 'Oswald (Chữ cao mạnh mẽ)',
    family: '"Oswald", "UTM Avo", Arial, sans-serif',
    sample: '8.990.000Đ',
  },
  {
    id: 'utm-colossalis',
    label: 'UTM Colossalis (Tiêu đề lớn)',
    family: '"UTM Colossalis", "UTM Avo", Arial, sans-serif',
    sample: 'ĐẠI TIỆC SALE',
  },
  {
    id: 'lexend',
    label: 'Lexend (Dễ đọc sắc nét)',
    family: '"Lexend", "Inter", Arial, sans-serif',
    sample: 'TRẢ CHẬM 0%',
  },
  {
    id: 'inter',
    label: 'Inter (Gọn sạch chuẩn UI)',
    family: '"Inter", "UTM Avo", Arial, sans-serif',
    sample: 'SẢN PHẨM BÁN CHẠY',
  },
];

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  paperFormat: 'a4-portrait',
  customPaperWidthMm: 210,
  customPaperHeightMm: 297,
  mode: 'grid',
  cols: 2,
  rows: 3,
  gapMm: 5,
  marginTopMm: 7,
  marginRightMm: 7,
  marginBottomMm: 7,
  marginLeftMm: 7,
  uniformMargin: true,
  quantity: 6,
  sizeMode: 'auto',
  manualWidthMm: 90,
  manualHeightMm: 90,
  lockAspectRatio: true,
  showCutLines: false,
};

export const PAPER_FORMAT_SPECS: Record<
  Exclude<PrintSettings['paperFormat'], 'custom'>,
  { label: string; shortLabel: string; widthMm: number; heightMm: number; orientation: 'portrait' | 'landscape' }
> = {
  'a4-portrait': {
    label: 'A4 Dọc (210 × 297 mm)',
    shortLabel: 'A4 Dọc',
    widthMm: 210,
    heightMm: 297,
    orientation: 'portrait',
  },
  'a4-landscape': {
    label: 'A4 Ngang (297 × 210 mm)',
    shortLabel: 'A4 Ngang',
    widthMm: 297,
    heightMm: 210,
    orientation: 'landscape',
  },
  'a5-portrait': {
    label: 'A5 Dọc (148 × 210 mm)',
    shortLabel: 'A5 Dọc',
    widthMm: 148,
    heightMm: 210,
    orientation: 'portrait',
  },
  'a5-landscape': {
    label: 'A5 Ngang (210 × 148 mm)',
    shortLabel: 'A5 Ngang',
    widthMm: 210,
    heightMm: 148,
    orientation: 'landscape',
  },
};

export const QUICK_GRID_PRESETS: Array<{ label: string; cols: number; rows: number; quantity: number; mode: 'single' | 'grid' }> = [
  { label: '1 tem', cols: 1, rows: 1, quantity: 1, mode: 'single' },
  { label: '2 tem (1×2)', cols: 1, rows: 2, quantity: 2, mode: 'grid' },
  { label: '4 tem (2×2)', cols: 2, rows: 2, quantity: 4, mode: 'grid' },
  { label: '6 tem (2×3)', cols: 2, rows: 3, quantity: 6, mode: 'grid' },
  { label: '8 tem (2×4)', cols: 2, rows: 4, quantity: 8, mode: 'grid' },
  { label: '9 tem (3×3)', cols: 3, rows: 3, quantity: 9, mode: 'grid' },
  { label: '12 tem (3×4)', cols: 3, rows: 4, quantity: 12, mode: 'grid' },
  { label: '16 tem (4×4)', cols: 4, rows: 4, quantity: 16, mode: 'grid' },
];
