import React, { useMemo, useState } from 'react';
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useDmPortal } from '../../context/DmPortalContext';
import { DmCategoryCard, DmIllustrationKey } from '../../types';
import { CategoryCard } from '../../components/CategoryCard';
import { DM_CARD_COLOR_PRESETS, DM_ILLUSTRATION_OPTIONS } from '../../data/mockPortalData';

function slugifyVi(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const CategoryManagementView: React.FC = () => {
  const { db, saveCategory, deleteCategory, toggleCategoryVisibility, goCategory } = useDmPortal();

  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<DmCategoryCard | null>(null);

  // Form states
  const [groupId, setGroupId] = useState(db.groups[0]?.id || 'grp-print-tools');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [descriptionLine1, setDescriptionLine1] = useState('');
  const [descriptionLine2, setDescriptionLine2] = useState('');
  const [summary, setSummary] = useState('');
  const [primaryColor, setPrimaryColor] = useState(DM_CARD_COLOR_PRESETS[0].primaryColor);
  const [capColor, setCapColor] = useState(DM_CARD_COLOR_PRESETS[0].capColor);
  const [illustrationKey, setIllustrationKey] = useState<DmIllustrationKey>('pop-up');
  const [order, setOrder] = useState(1);
  const [isVisible, setIsVisible] = useState(true);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const groupOrderMap = new Map(db.groups.map((g) => [g.id, g.orderNumber]));

    return [...db.categories]
      .filter((c) => (groupFilter === 'all' ? true : c.groupId === groupFilter))
      .filter((c) => {
        if (!q) return true;
        return `${c.title} ${c.slug} ${c.descriptionLine1} ${c.descriptionLine2}`.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const ga = groupOrderMap.get(a.groupId) ?? 99;
        const gb = groupOrderMap.get(b.groupId) ?? 99;
        if (ga !== gb) return ga - gb;
        return a.order - b.order;
      });
  }, [db.categories, db.groups, groupFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingCard(null);
    const defaultGroupId = groupFilter !== 'all' ? groupFilter : (db.groups[0]?.id || 'grp-print-tools');
    setGroupId(defaultGroupId);
    setTitle('');
    setSlug('');
    setDescriptionLine1('TỔNG HỢP CÔNG CỤ / TÀI LIỆU');
    setDescriptionLine2('TRIỂN KHAI CỦA VÙNG TÂY NAM BỘ');
    setSummary('');
    setPrimaryColor(DM_CARD_COLOR_PRESETS[0].primaryColor);
    setCapColor(DM_CARD_COLOR_PRESETS[0].capColor);
    setIllustrationKey('pop-up');
    setOrder(db.categories.filter((c) => c.groupId === defaultGroupId).length + 1);
    setIsVisible(true);
    setModalOpen(true);
  };

  const openEditModal = (card: DmCategoryCard) => {
    setEditingCard(card);
    setGroupId(card.groupId);
    setTitle(card.title);
    setSlug(card.slug);
    setDescriptionLine1(card.descriptionLine1);
    setDescriptionLine2(card.descriptionLine2);
    setSummary(card.summary);
    setPrimaryColor(card.primaryColor);
    setCapColor(card.capColor);
    setIllustrationKey(card.illustrationKey);
    setOrder(card.order);
    setIsVisible(card.isVisible);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const finalSlug = slug.trim() || slugifyVi(title) || `danh-muc-${Date.now()}`;
    saveCategory({
      id: editingCard?.id,
      groupId,
      slug: finalSlug,
      title: title.trim().toUpperCase(),
      descriptionLine1: descriptionLine1.trim().toUpperCase(),
      descriptionLine2: descriptionLine2.trim().toUpperCase(),
      summary: summary.trim() || `${title.trim()} – Danh mục hỗ trợ vùng Tây Nam Bộ.`,
      primaryColor,
      capColor,
      illustrationKey,
      order: Number(order) || 1,
      isVisible,
      isDefault: editingCard?.isDefault ?? false,
    });
    setModalOpen(false);
  };

  const previewCard: DmCategoryCard = {
    id: editingCard?.id || 'preview',
    groupId,
    slug: slug || 'preview',
    title: title.trim().toUpperCase() || 'TÊN DANH MỤC',
    descriptionLine1: descriptionLine1.trim().toUpperCase() || 'MÔ TẢ DÒNG 1',
    descriptionLine2: descriptionLine2.trim().toUpperCase() || 'MÔ TẢ DÒNG 2',
    summary,
    primaryColor,
    capColor,
    illustrationKey,
    order,
    isVisible,
    isDefault: false,
    createdAt: '',
    updatedAt: '',
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-black text-slate-900">
              Quản Lý Card & Danh Mục ({filteredCategories.length})
            </h2>
            <p className="text-[12.5px] text-slate-500 mt-0.5">
              Chỉnh sửa 8 Card mặc định hoặc tạo thêm Card mới với xem trước trực tiếp
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-[13px] font-bold cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>Thêm Card mới</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên Card, slug hoặc mô tả..."
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="px-3 py-2 text-[12.5px] font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer"
            >
              <option value="all">Tất cả nhóm ({db.groups.length})</option>
              {db.groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
                title="Xem dạng Card"
                aria-label="Xem dạng Card"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
                title="Xem dạng bảng"
                aria-label="Xem dạng bảng"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {filteredCategories.map((card) => {
            const grp = db.groups.find((g) => g.id === card.groupId);
            const resCount = db.resources.filter((r) => r.categoryId === card.id).length;

            return (
              <div
                key={card.id}
                className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col justify-between gap-4 ${
                  card.isVisible ? 'border-slate-200' : 'border-dashed border-slate-300 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10.5px] font-bold text-slate-500 truncate">
                      {grp ? grp.title.replace(/\.$/, '') : 'Nhóm'} · #{card.order}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                        card.isVisible ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {card.isVisible ? 'Hiển thị' : 'Đang ẩn'}
                    </span>
                  </div>

                  {/* Exact Visual Card Preview */}
                  <div className="p-2 rounded-xl bg-white border border-slate-100">
                    <CategoryCard card={card} compact interactive={false} />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between text-[11.5px] text-slate-500">
                    <span className="font-mono">/{card.slug}</span>
                    <span className="font-bold text-slate-700">{resCount} tài liệu</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(card)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[12px] font-bold cursor-pointer"
                    >
                      <Edit3 size={13} />
                      <span>Sửa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCategoryVisibility(card.id)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      title={card.isVisible ? 'Ẩn Card' : 'Hiện Card'}
                    >
                      {card.isVisible ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => goCategory(card.slug)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      title="Xem trang chi tiết"
                    >
                      <ExternalLink size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Xóa Card "${card.title}" khỏi dữ liệu mẫu?`)) {
                          deleteCategory(card.id);
                        }
                      }}
                      className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Xóa Card"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11.5px] font-extrabold uppercase text-slate-500">
                  <th className="py-3 px-4">Card danh mục</th>
                  <th className="py-3 px-4">Nhóm</th>
                  <th className="py-3 px-4">Đường dẫn</th>
                  <th className="py-3 px-4 text-center">Tài liệu</th>
                  <th className="py-3 px-4 text-center">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {filteredCategories.map((card) => {
                  const grp = db.groups.find((g) => g.id === card.groupId);
                  const resCount = db.resources.filter((r) => r.categoryId === card.id).length;
                  return (
                    <tr key={card.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3.5 h-3.5 rounded-md shrink-0"
                            style={{ backgroundColor: card.primaryColor }}
                          />
                          <div>
                            <div className="font-extrabold text-slate-900">{card.title}</div>
                            <div className="text-[11px] text-slate-500">
                              {card.descriptionLine1} {card.descriptionLine2}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[12px] font-semibold text-slate-600">
                        {grp?.title || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[12px] text-slate-500">/{card.slug}</td>
                      <td className="py-3 px-4 text-center font-bold text-slate-800">{resCount}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            card.isVisible
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {card.isVisible ? 'Hiển thị' : 'Đang ẩn'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(card)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11.5px] font-bold hover:bg-slate-800 cursor-pointer"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCategoryVisibility(card.id)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            {card.isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Xóa Card "${card.title}" khỏi dữ liệu mẫu?`)) {
                                deleteCategory(card.id);
                              }
                            }}
                            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal with LIVE 3D Card Preview */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-[16px] font-black text-slate-900">
                  {editingCard ? `Chỉnh sửa Card: ${editingCard.title}` : 'Tạo mới Card danh mục'}
                </h3>
                <p className="text-[12px] text-slate-500">
                  Thay đổi cập nhật trực tiếp sang bản xem trước bên phải và trang chủ User (Local GĐ 1)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto dm-tnb-scroll">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-6">
                {/* Left Form Fields */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Tiêu đề Card <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value);
                          if (!editingCard) setSlug(slugifyVi(e.target.value));
                        }}
                        placeholder="VD: POP-UP"
                        className="w-full px-3 py-2 text-[13.5px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Slug URL
                      </label>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(slugifyVi(e.target.value))}
                        placeholder="pop-up"
                        className="w-full px-3 py-2 text-[13.5px] font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">Nhóm danh mục</label>
                      <select
                        value={groupId}
                        onChange={(e) => setGroupId(e.target.value)}
                        className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                      >
                        {db.groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">Thứ tự trong nhóm</label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={order}
                        onChange={(e) => setOrder(Number(e.target.value))}
                        className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Mô tả dòng 1 (Trên Card)
                      </label>
                      <input
                        type="text"
                        value={descriptionLine1}
                        onChange={(e) => setDescriptionLine1(e.target.value)}
                        placeholder="TỔNG HỢP TOOL IN POP-UP"
                        className="w-full px-3 py-2 text-[12.5px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Mô tả dòng 2 (Trên Card)
                      </label>
                      <input
                        type="text"
                        value={descriptionLine2}
                        onChange={(e) => setDescriptionLine2(e.target.value)}
                        placeholder="TRIỂN KHAI CỦA VÙNG TÂY NAM BỘ"
                        className="w-full px-3 py-2 text-[12.5px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-slate-700 mb-1">
                      Mô tả chi tiết trang danh mục
                    </label>
                    <textarea
                      rows={2}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Giới thiệu chi tiết công dụng của danh mục khi người dùng bấm vào..."
                      className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                      Hình minh họa chuẩn bộ nhận diện
                    </label>
                    <select
                      value={illustrationKey}
                      onChange={(e) => setIllustrationKey(e.target.value as DmIllustrationKey)}
                      className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                    >
                      {DM_ILLUSTRATION_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                      Bộ màu sắc chuẩn (8 màu mẫu)
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {DM_CARD_COLOR_PRESETS.map((preset) => {
                        const selected =
                          preset.primaryColor.toLowerCase() === primaryColor.toLowerCase();
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setPrimaryColor(preset.primaryColor);
                              setCapColor(preset.capColor);
                            }}
                            title={preset.label}
                            className={`h-9 rounded-lg border-2 transition-transform cursor-pointer ${
                              selected
                                ? 'border-slate-900 scale-105 shadow-sm'
                                : 'border-transparent hover:scale-105'
                            }`}
                            style={{ backgroundColor: preset.primaryColor }}
                          />
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-2.5">
                      <label className="flex items-center gap-2 text-[12px] font-semibold text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        <input
                          type="color"
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer border-0"
                        />
                        <span>Màu chính ({primaryColor})</span>
                      </label>
                      <label className="flex items-center gap-2 text-[12px] font-semibold text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        <input
                          type="color"
                          value={capColor}
                          onChange={(e) => setCapColor(e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer border-0"
                        />
                        <span>Màu gờ 3D ({capColor})</span>
                      </label>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={(e) => setIsVisible(e.target.checked)}
                      className="w-4 h-4 accent-[#0F172A] cursor-pointer"
                    />
                    <span>Hiển thị Card này trên trang chủ User</span>
                  </label>
                </div>

                {/* Right Live Card Preview */}
                <div className="lg:col-span-5 flex flex-col">
                  <div className="text-[12px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                    Xem trước Card thực tế
                  </div>
                  <div className="flex-1 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 flex items-center justify-center">
                    <div className="w-full max-w-[265px] bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                      <CategoryCard card={previewCard} interactive={false} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[13px] font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-[13px] font-bold text-white bg-[#0F172A] hover:bg-slate-800 cursor-pointer"
                >
                  {editingCard ? 'Lưu thay đổi Card' : 'Tạo Card mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
