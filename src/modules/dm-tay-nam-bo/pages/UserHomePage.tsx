import React, { useMemo, useState } from 'react';
import { ArrowRight, FileText, Search, X } from 'lucide-react';
import { useDmPortal } from '../context/DmPortalContext';
import { CategoryCard } from '../components/CategoryCard';
import { UserPortalFooter, UserPortalHeader } from '../components/UserPortalHeaderFooter';

export const UserHomePage: React.FC = () => {
  const { db, goCategory } = useDmPortal();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const visibleGroups = useMemo(() => {
    return [...db.groups]
      .filter((g) => g.isVisible)
      .sort((a, b) => a.orderNumber - b.orderNumber);
  }, [db.groups]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const matchingResources = useMemo(() => {
    if (!trimmedQuery) return [];
    return db.resources
      .filter((r) => r.status === 'published')
      .filter((r) => {
        const haystack = `${r.code} ${r.title} ${r.description} ${r.tags.join(' ')}`.toLowerCase();
        return haystack.includes(trimmedQuery);
      })
      .slice(0, 8);
  }, [db.resources, trimmedQuery]);

  const gridColsClass =
    db.settings.desktopColumns === 3
      ? 'grid-cols-1 min-[520px]:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 min-[520px]:grid-cols-2 lg:grid-cols-4';

  return (
    <div className="min-h-screen bg-white text-[#111827] flex flex-col">
      <UserPortalHeader
        searchOpen={searchOpen}
        onToggleSearch={() => {
          setSearchOpen((prev) => !prev);
          if (searchOpen) setSearchQuery('');
        }}
      />

      {/* Expandable Clean Quick Search Panel */}
      {searchOpen && (
        <div className="w-full bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="relative flex items-center">
              <Search size={17} className="absolute left-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh danh mục (Pop-up, Sticker, Vận hành...) hoặc tài liệu, biểu mẫu..."
                className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C62828]/25 focus:border-[#C62828]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Xóa từ khóa"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {trimmedQuery && (
              <div className="mt-3">
                <p className="text-[12px] font-semibold text-slate-500 mb-2">
                  Tài liệu & Tool khớp từ khóa ({matchingResources.length})
                </p>
                {matchingResources.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {matchingResources.map((res) => {
                      const cat = db.categories.find((c) => c.id === res.categoryId);
                      return (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => cat && goCategory(cat.slug)}
                          className="flex items-start justify-between gap-3 p-2.5 bg-white hover:bg-red-50/40 border border-slate-200 hover:border-slate-300 rounded-lg text-left transition-colors cursor-pointer"
                        >
                          <div className="min-w-0 flex items-start gap-2.5">
                            <span
                              className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                              style={{ backgroundColor: cat?.primaryColor || '#334155' }}
                            />
                            <div className="min-w-0">
                              <div className="text-[13px] font-bold text-slate-900 truncate">
                                {res.title}
                              </div>
                              <div className="text-[11.5px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                                <FileText size={11} />
                                <span>{cat?.title || 'Danh mục'}</span>
                                <span>•</span>
                                <span>{res.code}</span>
                              </div>
                            </div>
                          </div>
                          <ArrowRight size={15} className="text-slate-400 shrink-0 mt-0.5" />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[13px] text-slate-500 py-1">
                    Không tìm thấy tài liệu nào khớp "{searchQuery}".
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content — 2 Category Groups & 8 Default Cards */}
      <main className="flex-1 w-full">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {visibleGroups.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-slate-300 rounded-xl">
              <p className="text-[15px] font-bold text-slate-700">
                Hiện chưa có nhóm danh mục nào đang hiển thị.
              </p>
              <p className="text-[13px] text-slate-500 mt-1">
                Vui lòng vào khu vực Quản trị để bật hiển thị nhóm danh mục.
              </p>
            </div>
          ) : (
            visibleGroups.map((group, groupIdx) => {
              const groupCards = db.categories
                .filter((card) => card.groupId === group.id && card.isVisible)
                .filter((card) => {
                  if (!trimmedQuery) return true;
                  const text = `${card.title} ${card.descriptionLine1} ${card.descriptionLine2} ${card.summary}`.toLowerCase();
                  return text.includes(trimmedQuery);
                })
                .sort((a, b) => a.order - b.order);

              return (
                <React.Fragment key={group.id}>
                  {/* Dotted Horizontal Divider between Group 1 and Group 2 matching mockup */}
                  {groupIdx > 0 && db.settings.showGroupDivider && (
                    <hr className="my-8 sm:my-10 border-0 border-t-[2px] border-dotted border-[#334155]" />
                  )}

                  <section aria-labelledby={`heading-${group.id}`} className="w-full">
                    {/* Section Title matching mockup */}
                    <h2
                      id={`heading-${group.id}`}
                      className="text-[15px] sm:text-[17px] font-black uppercase text-[#111827] tracking-[-0.01em] mb-5 sm:mb-7"
                    >
                      {group.title}
                    </h2>

                    {groupCards.length === 0 ? (
                      <div className="py-8 px-4 rounded-lg bg-slate-50 border border-slate-200 text-center text-[13px] text-slate-500">
                        {trimmedQuery
                          ? `Không có thẻ danh mục nào trong nhóm này khớp với "${searchQuery}".`
                          : 'Nhóm này hiện chưa có Card danh mục hiển thị.'}
                      </div>
                    ) : (
                      <div className={`grid ${gridColsClass} gap-x-5 gap-y-8 sm:gap-y-9`}>
                        {groupCards.map((card) => (
                          <div
                            key={card.id}
                            className="w-full max-w-[330px] mx-auto min-[520px]:max-w-none"
                          >
                            <CategoryCard card={card} onClick={() => goCategory(card.slug)} />
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </React.Fragment>
              );
            })
          )}
        </div>
      </main>

      <UserPortalFooter />
    </div>
  );
};
