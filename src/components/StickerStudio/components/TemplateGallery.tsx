import React, { useMemo, useState } from 'react';
import { Copy, Lock, Search, Trash2, UserCheck, Layers } from 'lucide-react';
import { AnyStudioTemplate, BrandConfig, StickerGroupId } from '../types';
import { StandaloneStickerSvg } from '../renderers/StickerSvgRenderer';

interface TemplateGalleryProps {
  groupId: StickerGroupId;
  templates: AnyStudioTemplate[];
  selectedTemplateId: string;
  brand: BrandConfig;
  onSelectTemplate: (template: AnyStudioTemplate) => void;
  onDuplicateTemplate: (template: AnyStudioTemplate) => void;
  onDeleteUserTemplate: (templateId: string) => void;
}

/**
 * Left Panel (Desktop) & Horizontal Thumbnail Strip (Mobile)
 * Renders crisp live SVG thumbnails directly from the vector engine — zero static images!
 */
export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  templates,
  selectedTemplateId,
  brand,
  onSelectTemplate,
  onDuplicateTemplate,
  onDeleteUserTemplate,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'default' | 'personal'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const personalCount = useMemo(() => templates.filter((t) => !t.isDefault).length, [templates]);

  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      if (filterMode === 'default' && !tpl.isDefault) return false;
      if (filterMode === 'personal' && tpl.isDefault) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tpl.name.toLowerCase().includes(q) ||
          tpl.shortTag.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [templates, filterMode, searchQuery]);

  const getPreviewData = (tpl: AnyStudioTemplate) => {
    if (tpl.isDefault) {
      return { content: tpl.defaultContent, style: tpl.defaultStyle };
    }
    return { content: tpl.content, style: tpl.style };
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col overflow-hidden lg:h-[calc(100vh-230px)] lg:min-h-[600px]">
      {/* Header & Search */}
      <div className="p-[12px] border-b border-slate-200/80 space-y-[10px] bg-slate-50/70 shrink-0">
        <div className="flex items-center justify-between gap-[6px] flex-wrap">
          <div className="flex items-center gap-[6px]">
            <Layers size={15} className="text-blue-600 shrink-0" />
            <h3 className="text-[12.5px] font-black uppercase tracking-wide text-slate-800">
              Thư Viện Mẫu ({filteredTemplates.length})
            </h3>
          </div>
          {/* Filter pills */}
          <div className="flex items-center gap-[4px] bg-slate-200/70 p-[3px] rounded-[10px]">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'default', label: 'Chuẩn' },
                { id: 'personal', label: `Của tôi (${personalCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-[8px] py-[4px] rounded-[7px] text-[10.5px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterMode === tab.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-[10px] top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nhanh mẫu sticker..."
            className="w-full pl-[32px] pr-[12px] py-[7px] rounded-[12px] bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
      </div>

      {/* Template List: Horizontal scrollable strip on Mobile, Vertical 1-col/2-col gallery on Desktop */}
      <div className="p-[10px] overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto sidebar-custom-scroll flex-1">
        {filteredTemplates.length === 0 ? (
          <div className="py-[28px] px-[16px] text-center text-[12px] text-slate-500 font-semibold">
            {filterMode === 'personal'
              ? 'Chưa có mẫu cá nhân nào trong nhóm này. Hãy chỉnh sửa rồi bấm "Lưu mẫu"!'
              : 'Không tìm thấy mẫu phù hợp.'}
          </div>
        ) : (
          <div className="flex flex-row lg:grid lg:grid-cols-2 gap-[10px] min-w-max lg:min-w-0">
            {filteredTemplates.map((tpl) => {
              const isSelected = tpl.id === selectedTemplateId;
              const { content, style } = getPreviewData(tpl);

              return (
                <div
                  key={tpl.id}
                  onClick={() => onSelectTemplate(tpl)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTemplate(tpl);
                    }
                  }}
                  className={`group relative w-[142px] lg:w-full rounded-2xl border-2 p-2 transition-all cursor-pointer flex flex-col justify-between shrink-0 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/50 shadow-md ring-2 ring-blue-500/20'
                      : 'border-slate-200/90 bg-white hover:border-blue-300 hover:bg-slate-50/70'
                  }`}
                >
                  {/* Top Badge: Default vs Personal */}
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    {tpl.isDefault ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[9.5px] font-extrabold uppercase">
                        <Lock size={9} />
                        Chuẩn
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[9.5px] font-extrabold uppercase">
                        <UserCheck size={9} />
                        Cá nhân
                      </span>
                    )}

                    {/* Quick Hover / Tap Actions */}
                    <div
                      className="flex items-center gap-[4px]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onDuplicateTemplate(tpl)}
                        title="Nhân bản thành mẫu cá nhân"
                        className="w-[22px] h-[22px] rounded-[6px] bg-slate-100 hover:bg-blue-600 text-slate-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Copy size={11} />
                      </button>
                      {!tpl.isDefault && (
                        <button
                          type="button"
                          onClick={() => onDeleteUserTemplate(tpl.id)}
                          title="Xóa mẫu cá nhân"
                          className="w-[22px] h-[22px] rounded-[6px] bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Live Vector Thumbnail */}
                  <div className="w-full h-[96px] rounded-xl bg-slate-100/75 border border-slate-200/60 flex items-center justify-center p-1.5 overflow-hidden">
                    <StandaloneStickerSvg
                      rendererKey={tpl.rendererKey}
                      content={content}
                      style={style}
                      brand={brand}
                      instanceId={`thumb-${tpl.id}`}
                      viewBoxWidth={tpl.viewBoxWidth}
                      viewBoxHeight={tpl.viewBoxHeight}
                      inlineStyle={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        width: 'auto',
                        height: '100%',
                      }}
                    />
                  </div>

                  {/* Caption */}
                  <div className="mt-2 space-y-0.5">
                    <div
                      className={`text-[11.5px] font-black leading-tight line-clamp-2 ${
                        isSelected ? 'text-blue-900' : 'text-slate-800'
                      }`}
                    >
                      {tpl.name}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 truncate">
                      {tpl.shortTag}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
