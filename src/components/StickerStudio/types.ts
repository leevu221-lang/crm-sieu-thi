export type StickerGroupId =
  | 'gia-soc'
  | 'gio-vang'
  | 'trien-khai'
  | 'event'
  | 'ban-chay';

export type StickerRendererKey =
  // Group 1: Sản phẩm giá sốc (Hexagonal)
  | 'gs-hex-dual'
  | 'gs-hex-k'
  | 'gs-hex-trieu'
  | 'gs-hex-percent'
  | 'gs-hex-color'
  // Group 2: Giờ vàng giá sốc
  | 'gv-clock-shield'
  | 'gv-vertical-flash'
  | 'gv-shelf-banner'
  | 'gv-badge-burst'
  // Group 3: Triển khai
  | 'tk-tra-cham'
  | 'tk-dac-quyen'
  | 'tk-hoan-tien'
  | 'tk-thong-bao'
  // Group 4: Event
  | 'ev-khai-truong'
  | 'ev-sinh-nhat'
  | 'ev-dai-tiec'
  | 'ev-ngay-hoi'
  | 'ev-dac-biet'
  // Group 5: Sản phẩm bán chạy
  | 'bc-circle-classic'
  | 'bc-circle-price';

export type StickerFieldKey =
  | 'title'
  | 'subtitle'
  | 'programName'
  | 'productName'
  | 'oldPrice'
  | 'newPrice'
  | 'priceSuffix'
  | 'discountPercent'
  | 'badgeText'
  | 'description'
  | 'startTime'
  | 'endTime'
  | 'applyDate'
  | 'validityPeriod';

export type StickerShapeType = 'hexagon' | 'circle' | 'rectangle' | 'vertical' | 'badge';

export type BrandPresetId = 'dmx' | 'tgdd' | 'custom';

export type PaperFormatId =
  | 'a4-portrait'
  | 'a4-landscape'
  | 'a5-portrait'
  | 'a5-landscape'
  | 'custom';

export type PrintMode = 'single' | 'grid';

export type StickerSizeMode = 'auto' | 'manual';

export interface StickerContentData {
  title: string;
  subtitle: string;
  programName: string;
  productName: string;
  oldPrice: string;
  newPrice: string;
  priceSuffix: string;
  discountPercent: string;
  badgeText: string;
  description: string;
  startTime: string;
  endTime: string;
  applyDate: string;
  validityPeriod: string;
}

export interface StickerStyleConfig {
  fontFamily: string;
  fontScale: number; // 0.75 - 1.3
  borderThickness: number; // 0.5 - 2.0 multiplier
  primaryColor: string; // Main ink / frame / header fill
  secondaryColor: string; // Highlight / accent color
  backgroundColor: string; // Sticker fill background
  textColor: string; // Main body text color
  accentTextColor: string; // Text on primaryColor fill
  monochromePrint: boolean; // High contrast B&W laser optimization
  showLogo: boolean;
  showStoreName: boolean;
}

export interface BrandConfig {
  preset: BrandPresetId;
  brandName: string;
  storeName: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  customLogoDataUrl: string | null;
}

export interface PrintSettings {
  paperFormat: PaperFormatId;
  customPaperWidthMm: number;
  customPaperHeightMm: number;
  mode: PrintMode;
  cols: number;
  rows: number;
  gapMm: number;
  marginTopMm: number;
  marginRightMm: number;
  marginBottomMm: number;
  marginLeftMm: number;
  uniformMargin: boolean;
  quantity: number;
  sizeMode: StickerSizeMode;
  manualWidthMm: number;
  manualHeightMm: number;
  lockAspectRatio: boolean;
  showCutLines: boolean;
}

export interface StickerTemplateDefinition {
  id: string;
  groupId: StickerGroupId;
  rendererKey: StickerRendererKey;
  name: string;
  shortTag: string;
  description: string;
  shape: StickerShapeType;
  /** Natural SVG coordinate box for 1:1 vector precision */
  viewBoxWidth: number;
  viewBoxHeight: number;
  /** Recommended default physical size in mm (when manual) */
  defaultWidthMm: number;
  defaultHeightMm: number;
  /** Only fields listed here appear in the contextual editor */
  supportedFields: StickerFieldKey[];
  /** Whether this template supports toggling brand logo / store name */
  supportsLogo: boolean;
  defaultContent: StickerContentData;
  defaultStyle: StickerStyleConfig;
  defaultPrint: Partial<PrintSettings>;
  /** Built-in templates cannot be deleted or overwritten by regular users */
  isDefault: true;
}

export interface UserSavedTemplate {
  id: string;
  baseTemplateId: string;
  groupId: StickerGroupId;
  rendererKey: StickerRendererKey;
  name: string;
  shortTag: string;
  shape: StickerShapeType;
  viewBoxWidth: number;
  viewBoxHeight: number;
  supportedFields: StickerFieldKey[];
  supportsLogo: boolean;
  content: StickerContentData;
  style: StickerStyleConfig;
  print: PrintSettings;
  brandOverride?: Partial<BrandConfig>;
  isDefault: false;
  createdAt: string;
  updatedAt: string;
}

export type AnyStudioTemplate = StickerTemplateDefinition | UserSavedTemplate;

export interface StickerGroupMeta {
  id: StickerGroupId;
  label: string;
  shortLabel: string;
  description: string;
  accentGradient: string;
  badgeColor: string;
}

export interface PrintSlotPosition {
  slotIndex: number;
  globalIndex: number;
  row: number;
  col: number;
  xMm: number;
  yMm: number;
  widthMm: number;
  heightMm: number;
}

export interface ComputedPrintPage {
  pageIndex: number;
  slots: PrintSlotPosition[];
}

export interface ComputedPrintLayout {
  paperWidthMm: number;
  paperHeightMm: number;
  orientation: 'portrait' | 'landscape';
  effectiveCols: number;
  effectiveRows: number;
  perPage: number;
  totalQuantity: number;
  totalPages: number;
  printableWidthMm: number;
  printableHeightMm: number;
  cellWidthMm: number;
  cellHeightMm: number;
  maxFitWidthMm: number;
  maxFitHeightMm: number;
  stickerWidthMm: number;
  stickerHeightMm: number;
  isOverflowingCell: boolean;
  pages: ComputedPrintPage[];
}

export interface ColorThemePreset {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentTextColor: string;
  monochromePrint: boolean;
}

export interface FontOption {
  id: string;
  label: string;
  family: string;
  sample: string;
}
