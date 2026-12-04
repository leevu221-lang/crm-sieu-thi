import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Zap,
  Clock,
  ClipboardCheck,
  PartyPopper,
  Star,
  Store,
  Printer,
  Sparkles,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import {
  AnyStudioTemplate,
  BrandConfig,
  PrintSettings,
  StickerContentData,
  StickerGroupId,
  StickerStyleConfig,
  UserSavedTemplate,
} from './types';
import { DEFAULT_PRINT_SETTINGS, STICKER_GROUPS } from './constants/brandPresets';
import { DEFAULT_STICKER_TEMPLATES, getDefaultTemplateById } from './constants/defaultTemplates';
import { computePrintLayout } from './engine/printEngine';
import {
  loadBrandConfig,
  loadSavedPrintConfig,
  loadUserTemplates,
  saveBrandConfig,
  savePrintConfig,
  saveUserTemplates,
} from './engine/templateStorage';
import {
  exportSheetsToPdfFile,
  exportStickerPngFile,
  exportSvgFile,
  triggerBlobDownload,
} from './engine/exportEngine';
import { TemplateGallery } from './components/TemplateGallery';
import { PreviewCanvas } from './components/PreviewCanvas';
import { EditorInspector } from './components/EditorInspector';
import { StickerPrintPortal } from './components/StickerPrintPortal';
import { PrintGuideModal } from './components/PrintGuideModal';
import { BrandConfigModal } from './components/BrandConfigModal';
import { useStore } from '../../contexts/StoreContext';

const GROUP_ICONS: Record<StickerGroupId, React.ComponentType<{ size?: number; className?: string }>> = {
  'gia-soc': Zap,
  'gio-vang': Clock,
  'trien-khai': ClipboardCheck,
  event: PartyPopper,
  'ban-chay': Star,
};

function mergePrintWithTemplate(template: AnyStudioTemplate, basePrint: PrintSettings): PrintSettings {
  if (!template.isDefault) {
    return { ...DEFAULT_PRINT_SETTINGS, ...template.print };
  }
  return {
    ...basePrint,
    ...template.defaultPrint,
    manualWidthMm: template.defaultPrint.manualWidthMm ?? template.defaultWidthMm,
    manualHeightMm: template.defaultPrint.manualHeightMm ?? template.defaultHeightMm,
  };
}

interface StickerDesignStudioProps {
  initialGroupId?: StickerGroupId;
}

/**
 * CRM43751 – STICKER DESIGN STUDIO
 * Complete Vector SVG Sticker Design & Printing Platform for Điện Máy Xanh / Thế Giới Di Động.
 * - 5 Sticker Groups (20 immutable default templates + unlimited personal saved templates)
 * - 3-Column Desktop Studio / Fast Input + Live Preview Mobile Workspace
 * - Vector Print Engine (A4P, A4L, A5, Custom mm, auto-max sizing, multi-page, zero blank pages)
 * - Dynamic Brand Identity (DMX, TGDD, Custom logo & store name)
 * - Export: Direct Vector Print, SVG, High-DPI PNG, Exact-mm Multi-Page PDF, JSON Config
 */
export default function StickerDesignStudio({ initialGroupId = 'gia-soc' }: StickerDesignStudioProps) {
  const { currentStoreId } = useStore();

  const [activeGroupId, setActiveGroupId] = useState<StickerGroupId>(initialGroupId);
  const [userTemplates, setUserTemplates] = useState<UserSavedTemplate[]>(() => loadUserTemplates());
  const [brand, setBrand] = useState<BrandConfig>(() => loadBrandConfig(currentStoreId));

  // Initial template from chosen group
  const firstTemplate = useMemo(
    () => DEFAULT_STICKER_TEMPLATES.find((t) => t.groupId === initialGroupId) || DEFAULT_STICKER_TEMPLATES[0],
    [initialGroupId]
  );

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(firstTemplate.id);
  const [content, setContent] = useState<StickerContentData>(() => ({ ...firstTemplate.defaultContent }));
  const [style, setStyle] = useState<StickerStyleConfig>(() => ({ ...firstTemplate.defaultStyle }));
  const [printSettings, setPrintSettings] = useState<PrintSettings>(() =>
    mergePrintWithTemplate(firstTemplate, loadSavedPrintConfig())
  );

  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isPrintGuideOpen, setIsPrintGuideOpen] = useState(false);
  const [isExporting, setIsExporting] = useState<'png' | 'svg' | 'pdf' | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const singleSvgRef = useRef<SVGSVGElement | null>(null);
  const sheetSvgsMapRef = useRef<Map<number, SVGSVGElement>>(new Map());

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Sync brand config changes to localStorage
  useEffect(() => {
    saveBrandConfig(brand);
  }, [brand]);

  // Persist print settings defaults to localStorage
  useEffect(() => {
    savePrintConfig(printSettings);
  }, [printSettings]);

  // All templates combined (Default read-only + User personal)
  const allTemplates = useMemo<AnyStudioTemplate[]>(
    () => [...DEFAULT_STICKER_TEMPLATES, ...userTemplates],
    [userTemplates]
  );

  const groupTemplates = useMemo(
    () => allTemplates.filter((t) => t.groupId === activeGroupId),
    [allTemplates, activeGroupId]
  );

  const activeTemplate = useMemo(
    () => allTemplates.find((t) => t.id === selectedTemplateId) || groupTemplates[0] || DEFAULT_STICKER_TEMPLATES[0],
    [allTemplates, selectedTemplateId, groupTemplates]
  );

  // Compute exact mm print layout in real-time
  const computedLayout = useMemo(
    () => computePrintLayout(printSettings, activeTemplate.viewBoxWidth, activeTemplate.viewBoxHeight),
    [printSettings, activeTemplate.viewBoxWidth, activeTemplate.viewBoxHeight]
  );

  // Select a template and load its content/style/print defaults
  const handleSelectTemplate = useCallback((tpl: AnyStudioTemplate) => {
    setSelectedTemplateId(tpl.id);
    setActiveGroupId(tpl.groupId);
    if (tpl.isDefault) {
      setContent({ ...tpl.defaultContent });
      setStyle({ ...tpl.defaultStyle });
      setPrintSettings((prev) => mergePrintWithTemplate(tpl, prev));
    } else {
      setContent({ ...tpl.content });
      setStyle({ ...tpl.style });
      setPrintSettings({ ...DEFAULT_PRINT_SETTINGS, ...tpl.print });
    }
  }, []);

  // Switch between the 5 sticker groups
  const handleSwitchGroup = (groupId: StickerGroupId) => {
    setActiveGroupId(groupId);
    const firstInGroup = allTemplates.find((t) => t.groupId === groupId);
    if (firstInGroup) {
      handleSelectTemplate(firstInGroup);
    }
  };

  // Live reactive updaters
  const handleChangeContent = useCallback((patch: Partial<StickerContentData>) => {
    setContent((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleChangeStyle = useCallback((patch: Partial<StickerStyleConfig>) => {
    setStyle((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleChangePrint = useCallback((patch: Partial<PrintSettings>) => {
    setPrintSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Save personal template (create new or update existing user-owned template; NEVER overwrites defaults)
  const handleSavePersonalTemplate = (name: string, overwriteCurrent: boolean) => {
    const nowIso = new Date().toISOString();

    if (overwriteCurrent && !activeTemplate.isDefault) {
      const updatedList = userTemplates.map((t) =>
        t.id === activeTemplate.id
          ? {
              ...t,
              name,
              content: { ...content },
              style: { ...style },
              print: { ...printSettings },
              updatedAt: nowIso,
            }
          : t
      );
      setUserTemplates(updatedList);
      saveUserTemplates(updatedList);
      showToast(`Đã cập nhật mẫu "${name}"!`);
      return;
    }

    const baseId = activeTemplate.isDefault ? activeTemplate.id : activeTemplate.baseTemplateId;
    const newTpl: UserSavedTemplate = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      baseTemplateId: baseId,
      groupId: activeTemplate.groupId,
      rendererKey: activeTemplate.rendererKey,
      name,
      shortTag: activeTemplate.shortTag,
      shape: activeTemplate.shape,
      viewBoxWidth: activeTemplate.viewBoxWidth,
      viewBoxHeight: activeTemplate.viewBoxHeight,
      supportedFields: [...activeTemplate.supportedFields],
      supportsLogo: activeTemplate.supportsLogo,
      content: { ...content },
      style: { ...style },
      print: { ...printSettings },
      isDefault: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const nextList = [newTpl, ...userTemplates];
    setUserTemplates(nextList);
    saveUserTemplates(nextList);
    setSelectedTemplateId(newTpl.id);
    showToast(`Đã lưu mẫu cá nhân "${name}"!`);
  };

  // Duplicate any template (from gallery or active canvas)
  const handleDuplicateTemplate = (tpl: AnyStudioTemplate) => {
    const nowIso = new Date().toISOString();
    const isCurrent = tpl.id === activeTemplate.id;
    const sourceContent = isCurrent
      ? { ...content }
      : tpl.isDefault
      ? { ...tpl.defaultContent }
      : { ...tpl.content };
    const sourceStyle = isCurrent
      ? { ...style }
      : tpl.isDefault
      ? { ...tpl.defaultStyle }
      : { ...tpl.style };
    const sourcePrint = isCurrent
      ? { ...printSettings }
      : mergePrintWithTemplate(tpl, printSettings);

    const newTpl: UserSavedTemplate = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      baseTemplateId: tpl.isDefault ? tpl.id : tpl.baseTemplateId,
      groupId: tpl.groupId,
      rendererKey: tpl.rendererKey,
      name: `${tpl.name} (Bản sao)`,
      shortTag: tpl.shortTag,
      shape: tpl.shape,
      viewBoxWidth: tpl.viewBoxWidth,
      viewBoxHeight: tpl.viewBoxHeight,
      supportedFields: [...tpl.supportedFields],
      supportsLogo: tpl.supportsLogo,
      content: sourceContent,
      style: sourceStyle,
      print: sourcePrint,
      isDefault: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const nextList = [newTpl, ...userTemplates];
    setUserTemplates(nextList);
    saveUserTemplates(nextList);
    handleSelectTemplate(newTpl);
    showToast(`Đã nhân bản thành "${newTpl.name}"!`);
  };

  // Delete user template (strictly blocked for default templates)
  const handleDeleteUserTemplate = (templateId: string) => {
    const target = userTemplates.find((t) => t.id === templateId);
    if (!target) return;
    if (!window.confirm(`Xóa mẫu cá nhân "${target.name}"? (Các mẫu chuẩn mặc định không bị ảnh hưởng)`)) {
      return;
    }
    const nextList = userTemplates.filter((t) => t.id !== templateId);
    setUserTemplates(nextList);
    saveUserTemplates(nextList);
    if (selectedTemplateId === templateId) {
      const fallback =
        getDefaultTemplateById(target.baseTemplateId) ||
        DEFAULT_STICKER_TEMPLATES.find((t) => t.groupId === activeGroupId) ||
        DEFAULT_STICKER_TEMPLATES[0];
      handleSelectTemplate(fallback);
    }
    showToast(`Đã xóa mẫu "${target.name}".`);
  };

  // Reset active editor state to base default template
  const handleResetDefault = () => {
    const baseDefault = activeTemplate.isDefault
      ? activeTemplate
      : getDefaultTemplateById(activeTemplate.baseTemplateId) || DEFAULT_STICKER_TEMPLATES[0];

    setContent({ ...baseDefault.defaultContent });
    setStyle({ ...baseDefault.defaultStyle });
    setPrintSettings({
      ...DEFAULT_PRINT_SETTINGS,
      ...baseDefault.defaultPrint,
      manualWidthMm: baseDefault.defaultPrint.manualWidthMm ?? baseDefault.defaultWidthMm,
      manualHeightMm: baseDefault.defaultPrint.manualHeightMm ?? baseDefault.defaultHeightMm,
    });
    showToast('Đã khôi phục thông số mặc định của mẫu!');
  };

  // Register print portal sheet SVG nodes for multi-page PDF export
  const registerSheetSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    if (el) {
      sheetSvgsMapRef.current.set(pageIndex, el);
    } else {
      sheetSvgsMapRef.current.delete(pageIndex);
    }
  }, []);

  // Print via dedicated isolated vector portal
  const handlePrintNow = () => {
    window.print();
  };

  // Export Single Sticker SVG
  const handleExportSvg = async () => {
    if (!singleSvgRef.current) return;
    try {
      setIsExporting('svg');
      const slug = activeTemplate.rendererKey;
      await exportSvgFile(
        singleSvgRef.current,
        `CRM43751_Sticker_${slug}_${Date.now()}.svg`,
        computedLayout.stickerWidthMm,
        computedLayout.stickerHeightMm
      );
      showToast('Đã xuất file vector SVG sắc nét!');
    } catch (err) {
      console.error('[StickerStudio] Export SVG error:', err);
      alert('Không thể xuất file SVG. Vui lòng thử lại!');
    } finally {
      setIsExporting(null);
    }
  };

  // Export Single Sticker PNG (High DPI, Zero Shadow)
  const handleExportPng = async () => {
    if (!singleSvgRef.current) return;
    try {
      setIsExporting('png');
      const slug = activeTemplate.rendererKey;
      await exportStickerPngFile(
        singleSvgRef.current,
        activeTemplate.viewBoxWidth,
        activeTemplate.viewBoxHeight,
        `CRM43751_Sticker_${slug}_${Date.now()}.png`,
        '#ffffff'
      );
      showToast('Đã xuất ảnh PNG độ phân giải cao!');
    } catch (err) {
      console.error('[StickerStudio] Export PNG error:', err);
      alert('Không thể xuất ảnh PNG. Vui lòng thử lại!');
    } finally {
      setIsExporting(null);
    }
  };

  // Export Exact-mm Multi-Page PDF
  const handleExportPdf = async () => {
    try {
      setIsExporting('pdf');
      await new Promise((r) => setTimeout(r, 80));
      const orderedSvgs: SVGSVGElement[] = [];
      for (let i = 0; i < computedLayout.pages.length; i++) {
        const el = sheetSvgsMapRef.current.get(i);
        if (el) orderedSvgs.push(el);
      }
      if (!orderedSvgs.length) {
        alert('Chưa sẵn sàng trang in vector để xuất PDF.');
        return;
      }
      await exportSheetsToPdfFile(
        orderedSvgs,
        computedLayout.paperWidthMm,
        computedLayout.paperHeightMm,
        `CRM43751_InSticker_${computedLayout.paperWidthMm}x${computedLayout.paperHeightMm}mm_${computedLayout.totalPages}tr_${Date.now()}.pdf`
      );
      showToast(`Đã xuất file PDF chuẩn in (${computedLayout.totalPages} trang)!`);
    } catch (err) {
      console.error('[StickerStudio] Export PDF error:', err);
      alert('Không thể tạo file PDF. Vui lòng thử lại!');
    } finally {
      setIsExporting(null);
    }
  };

  // Export template JSON configuration
  const handleExportConfigJson = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      baseTemplateId: activeTemplate.isDefault ? activeTemplate.id : activeTemplate.baseTemplateId,
      groupId: activeTemplate.groupId,
      rendererKey: activeTemplate.rendererKey,
      name: activeTemplate.name,
      content,
      style,
      printSettings,
      brand,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerBlobDownload(blob, `CRM43751_CauHinh_${activeTemplate.rendererKey}.json`);
    showToast('Đã xuất file cấu hình mẫu (.json)!');
  };

  // Import template JSON configuration
  const handleImportConfigJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const base =
          getDefaultTemplateById(parsed.baseTemplateId) ||
          DEFAULT_STICKER_TEMPLATES.find((t) => t.rendererKey === parsed.rendererKey);
        if (!base) {
          alert('File cấu hình không hợp lệ hoặc không thuộc Sticker Design Studio.');
          return;
        }
        setActiveGroupId(base.groupId);
        setSelectedTemplateId(base.id);
        if (parsed.content) setContent({ ...base.defaultContent, ...parsed.content });
        if (parsed.style) setStyle({ ...base.defaultStyle, ...parsed.style });
        if (parsed.printSettings) setPrintSettings({ ...DEFAULT_PRINT_SETTINGS, ...parsed.printSettings });
        if (parsed.brand) setBrand((prev) => ({ ...prev, ...parsed.brand }));
        showToast(`Đã nạp cấu hình mẫu "${parsed.name || base.name}"!`);
      } catch {
        alert('Không thể đọc file cấu hình JSON.');
      }
    };
    reader.readAsText(file);
  };

  const activeGroupMeta = STICKER_GROUPS.find((g) => g.id === activeGroupId) || STICKER_GROUPS[0];

  return (
    <div className="w-full max-w-none space-y-3 sm:space-y-4">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-[95] bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-slate-700 text-[12px] font-extrabold flex items-center gap-2 print:hidden">
          <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* TOP STUDIO HEADER & 5-GROUP LIBRARY MENU */}
      <div className="bg-white rounded-[18px] sm:rounded-[22px] border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Brand Banner Row */}
        <div className="px-[14px] sm:px-[20px] py-[12px] bg-gradient-to-r from-[#081A38] via-[#0B2D66] to-[#003DA5] text-white flex flex-wrap items-center justify-between gap-[10px]">
          <div className="flex items-center gap-[10px] min-w-0">
            <div className="w-[38px] h-[38px] rounded-[12px] bg-[#FFD400] text-[#081A38] flex items-center justify-center shadow-md shrink-0">
              <Sparkles size={19} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-[8px] flex-wrap">
                <h1 className="text-[15px] sm:text-[18px] font-black uppercase tracking-tight leading-none">
                  STICKER DESIGN STUDIO
                </h1>
                <span className="px-[8px] py-[3px] rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 text-[10px] font-black uppercase">
                  Vector SVG • Chuẩn In A4/A5
                </span>
              </div>
              <p className="text-[11px] sm:text-[12px] text-blue-100/90 font-medium mt-[3px] truncate">
                {activeGroupMeta.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-[8px] shrink-0">
            <button
              type="button"
              onClick={() => setIsBrandModalOpen(true)}
              className="px-[12px] py-[7px] rounded-[11px] bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11.5px] font-extrabold flex items-center gap-[6px] cursor-pointer transition-colors"
            >
              <Store size={14} className="text-[#FFD400]" />
              <span className="max-w-[140px] truncate">{brand.storeName || brand.brandName}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsPrintGuideOpen(true)}
              className="p-[8px] rounded-[11px] bg-white/10 hover:bg-white/20 border border-white/20 text-white cursor-pointer transition-colors"
              title="Hướng dẫn cài đặt in Chrome chuẩn 100%"
            >
              <HelpCircle size={15} />
            </button>
            <button
              type="button"
              onClick={handlePrintNow}
              className="px-[15px] py-[7px] rounded-[11px] text-slate-950 text-[12px] font-black uppercase tracking-wide flex items-center gap-[6px] shadow-md hover:brightness-95 active:scale-95 transition-all cursor-pointer"
              style={{ backgroundColor: '#FFD400' }}
            >
              <Printer size={15} />
              <span>IN NGAY</span>
            </button>
          </div>
        </div>

        {/* 5 STICKER LIBRARY GROUPS BAR */}
        <div className="px-[10px] sm:px-[16px] py-[10px] bg-slate-50/90 border-t border-slate-200/70 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-[8px] min-w-max">
            {STICKER_GROUPS.map((group) => {
              const Icon = GROUP_ICONS[group.id];
              const isActive = activeGroupId === group.id;
              const count = allTemplates.filter((t) => t.groupId === group.id).length;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => handleSwitchGroup(group.id)}
                  className={`flex items-center gap-[8px] px-[14px] py-[8px] rounded-[12px] text-[11.5px] sm:text-[12px] font-black uppercase tracking-wide transition-all cursor-pointer border shrink-0 ${
                    isActive
                      ? `bg-gradient-to-r ${group.accentGradient} text-white border-transparent shadow-md`
                      : 'bg-white text-slate-700 border-slate-200/90 hover:border-slate-300 hover:bg-slate-100/70'
                  }`}
                >
                  <Icon size={14} className={isActive ? 'text-white' : 'text-slate-500'} />
                  <span className="hidden sm:inline">{group.label}</span>
                  <span className="sm:hidden">{group.shortLabel}</span>
                  <span
                    className={`px-[6px] py-[2px] rounded-[6px] text-[10px] font-black ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3-COLUMN DESKTOP WORKSPACE / RESPONSIVE MOBILE WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_350px] xl:grid-cols-[300px_minmax(0,1fr)_385px] gap-3 sm:gap-4 items-start">
        {/* LEFT COLUMN (Desktop) / TOP STRIP (Mobile): Template Gallery */}
        <div className="order-1">
          <TemplateGallery
            groupId={activeGroupId}
            templates={groupTemplates}
            selectedTemplateId={activeTemplate.id}
            brand={brand}
            onSelectTemplate={handleSelectTemplate}
            onDuplicateTemplate={handleDuplicateTemplate}
            onDeleteUserTemplate={handleDeleteUserTemplate}
          />
        </div>

        {/* CENTER COLUMN: Live Vector Preview Canvas & Sheet Preview */}
        <div className="order-2">
          <PreviewCanvas
            template={activeTemplate}
            content={content}
            style={style}
            brand={brand}
            printSettings={printSettings}
            layout={computedLayout}
            singleSvgRef={singleSvgRef}
            isExporting={isExporting}
            onToggleCutLines={() => handleChangePrint({ showCutLines: !printSettings.showCutLines })}
            onPrintNow={handlePrintNow}
            onExportPng={handleExportPng}
            onExportSvg={handleExportSvg}
            onExportPdf={handleExportPdf}
            onOpenPrintGuide={() => setIsPrintGuideOpen(true)}
          />
        </div>

        {/* RIGHT COLUMN (Desktop) / BOTTOM PANEL (Mobile): Contextual Inspector */}
        <div className="order-3">
          <EditorInspector
            template={activeTemplate}
            content={content}
            style={style}
            brand={brand}
            printSettings={printSettings}
            layout={computedLayout}
            onChangeContent={handleChangeContent}
            onChangeStyle={handleChangeStyle}
            onChangePrint={handleChangePrint}
            onOpenBrandModal={() => setIsBrandModalOpen(true)}
            onSavePersonalTemplate={handleSavePersonalTemplate}
            onDuplicateCurrent={() => handleDuplicateTemplate(activeTemplate)}
            onDeleteCurrent={() => handleDeleteUserTemplate(activeTemplate.id)}
            onResetDefault={handleResetDefault}
            onExportConfigJson={handleExportConfigJson}
            onImportConfigJson={handleImportConfigJson}
          />
        </div>
      </div>

      {/* ISOLATED VECTOR PRINT PORTAL (Hidden on screen, pure mm SVG pages on @media print) */}
      <StickerPrintPortal
        layout={computedLayout}
        rendererKey={activeTemplate.rendererKey}
        viewBoxWidth={activeTemplate.viewBoxWidth}
        viewBoxHeight={activeTemplate.viewBoxHeight}
        content={content}
        style={style}
        brand={brand}
        showCutLines={printSettings.showCutLines}
        registerSheetSvg={registerSheetSvg}
      />

      {/* BRAND IDENTITY MODAL */}
      <BrandConfigModal
        isOpen={isBrandModalOpen}
        onClose={() => setIsBrandModalOpen(false)}
        brand={brand}
        onChange={setBrand}
      />

      {/* CHROME PRINT & MOBILE PDF GUIDE MODAL */}
      <PrintGuideModal
        isOpen={isPrintGuideOpen}
        onClose={() => setIsPrintGuideOpen(false)}
        onPrintNow={handlePrintNow}
        onExportPdf={handleExportPdf}
        layout={computedLayout}
      />
    </div>
  );
}
