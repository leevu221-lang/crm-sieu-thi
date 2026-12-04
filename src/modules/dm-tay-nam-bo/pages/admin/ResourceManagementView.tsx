import React, { useMemo, useState } from 'react';
import {
  Edit3,
  FileStack,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useDmPortal } from '../../context/DmPortalContext';
import { DmResourceItem, DmResourceStatus, DmResourceType } from '../../types';

const TYPE_LABELS: Record<DmResourceType, string> = {
  tool: 'Tool Web / In ấn',
  file: 'File tải về',
  guide: 'Hướng dẫn / Quy trình',
  link: 'Liên kết ngoài',
  announcement: 'Thông báo / Thi đua',
};

const STATUS_META: Record<DmResourceStatus, { label: string; cls: string }> = {
  published: { label: 'Đã đăng', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  draft: { label: 'Bản nháp', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  hidden: { label: 'Đang ẩn', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const ResourceManagementView: React.FC = () => {
  const { db, saveResource, deleteResource, toggleResourcePin } = useDmPortal();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | DmResourceType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | DmResourceStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DmResourceItem | null>(null);

  // Form states
  const [categoryId, setCategoryId] = useState(db.categories[0]?.id || 'cat-pop-up');
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [detailContent, setDetailContent] = useState('');
  const [type, setType] = useState<DmResourceType>('tool');
  const [url, setUrl] = useState('');
  const [fileFormat, setFileFormat] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [badge, setBadge] = useState<'' | 'MỚI' | 'HOT' | 'QUAN TRỌNG' | 'CẬP NHẬT'>('');
  const [status, setStatus] = useState<DmResourceStatus>('published');
  const [isPinned, setIsPinned] = useState(false);
  const [author, setAuthor] = useState('Admin Tây Nam Bộ');

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.resources
      .filter((r) => (categoryFilter === 'all' ? true : r.categoryId === categoryFilter))
      .filter((r) => (typeFilter === 'all' ? true : r.type === typeFilter))
      .filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter))
      .filter((r) => {
        if (!q) return true;
        return `${r.code} ${r.title} ${r.description} ${r.tags.join(' ')}`.toLowerCase().includes(q);
      });
  }, [db.resources, categoryFilter, typeFilter, statusFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingItem(null);
    const defaultCat = categoryFilter !== 'all' ? categoryFilter : (db.categories[0]?.id || 'cat-pop-up');
    setCategoryId(defaultCat);
    setCode(`TNB-${String(db.resources.length + 1).padStart(3, '0')}`);
    setTitle('');
    setDescription('');
    setDetailContent('');
    setType('tool');
    setUrl('#mock-resource-url');
    setFileFormat('WEB TOOL');
    setFileSize('');
    setTagsInput('Tây Nam Bộ');
    setBadge('MỚI');
    setStatus('published');
    setIsPinned(false);
    setAuthor('Admin Tây Nam Bộ');
    setModalOpen(true);
  };

  const openEditModal = (item: DmResourceItem) => {
    setEditingItem(item);
    setCategoryId(item.categoryId);
    setCode(item.code);
    setTitle(item.title);
    setDescription(item.description);
    setDetailContent(item.detailContent);
    setType(item.type);
    setUrl(item.url);
    setFileFormat(item.fileFormat || '');
    setFileSize(item.fileSize || '');
    setTagsInput(item.tags.join(', '));
    setBadge(item.badge || '');
    setStatus(item.status);
    setIsPinned(item.isPinned);
    setAuthor(item.author);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    saveResource({
      id: editingItem?.id,
      categoryId,
      code: code.trim().toUpperCase() || `TNB-${Date.now().toString().slice(-3)}`,
      title: title.trim(),
      description: description.trim(),
      detailContent: detailContent.trim() || description.trim(),
      type,
      url: url.trim() || '#mock-resource',
      fileFormat: fileFormat.trim() || undefined,
      fileSize: fileSize.trim() || undefined,
      tags: parsedTags,
      badge: badge || undefined,
      isPinned,
      status,
      author: author.trim() || 'Admin Tây Nam Bộ',
      usageCount: editingItem?.usageCount,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-black text-slate-900">
              Kho Tài Liệu & Công Cụ ({filteredResources.length})
            </h2>
            <p className="text-[12.5px] text-slate-500 mt-0.5">
              Quản trị các Tool in ấn, Biểu mẫu, Quy trình vận hành và Thông báo thi đua theo từng Card
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-[13px] font-bold cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>Thêm tài liệu / tool</span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mã, tiêu đề, tag..."
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-[12.5px] font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer"
          >
            <option value="all">Tất cả danh mục ({db.categories.length})</option>
            {db.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.title}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | DmResourceType)}
            className="px-3 py-2 text-[12.5px] font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer"
          >
            <option value="all">Tất cả loại nội dung</option>
            {(Object.keys(TYPE_LABELS) as DmResourceType[]).map((key) => (
              <option key={key} value={key}>
                {TYPE_LABELS[key]}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | DmResourceStatus)}
            className="px-3 py-2 text-[12.5px] font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="published">Đã đăng</option>
            <option value="draft">Bản nháp</option>
            <option value="hidden">Đang ẩn</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11.5px] font-extrabold uppercase text-slate-500">
                <th className="py-3 px-4">Mã & Tiêu đề</th>
                <th className="py-3 px-4">Danh mục</th>
                <th className="py-3 px-4">Loại</th>
                <th className="py-3 px-4 text-center">Trạng thái</th>
                <th className="py-3 px-4 text-right">Lượt mở</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filteredResources.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Không có tài liệu nào khớp điều kiện lọc.
                  </td>
                </tr>
              ) : (
                filteredResources.map((item) => {
                  const cat = db.categories.find((c) => c.id === item.categoryId);
                  const st = STATUS_META[item.status];
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 max-w-[340px]">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          {item.isPinned && <Pin size={12} className="text-amber-600 shrink-0" />}
                          <span className="text-[11px] font-mono font-bold text-slate-500">{item.code}</span>
                          {item.badge && (
                            <span className="text-[9.5px] font-black px-1.5 py-0.2 rounded bg-rose-600 text-white">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-slate-900 line-clamp-1">{item.title}</div>
                        <div className="text-[11.5px] text-slate-500 line-clamp-1">{item.description}</div>
                      </td>
                      <td className="py-3 px-4">
                        {cat ? (
                          <span
                            className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-extrabold text-white"
                            style={{ backgroundColor: cat.primaryColor }}
                          >
                            {cat.title}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3 px-4 text-[12px] font-semibold text-slate-600">
                        {item.fileFormat || TYPE_LABELS[item.type]}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${st.cls}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-700">
                        {item.usageCount.toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleResourcePin(item.id)}
                            className={`p-1.5 rounded-lg border cursor-pointer ${
                              item.isPinned
                                ? 'bg-amber-50 border-amber-200 text-amber-700'
                                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                            title={item.isPinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
                          >
                            {item.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11.5px] font-bold hover:bg-slate-800 cursor-pointer"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Xóa tài liệu "${item.title}" khỏi dữ liệu mẫu?`)) {
                                deleteResource(item.id);
                              }
                            }}
                            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards List */}
      <div className="md:hidden space-y-3">
        {filteredResources.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-[13px] text-slate-500">
            Không có tài liệu nào khớp điều kiện lọc.
          </div>
        ) : (
          filteredResources.map((item) => {
            const cat = db.categories.find((c) => c.id === item.categoryId);
            const st = STATUS_META[item.status];
            return (
              <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {cat && (
                      <span
                        className="px-2 py-0.5 rounded text-[10.5px] font-extrabold text-white"
                        style={{ backgroundColor: cat.primaryColor }}
                      >
                        {cat.title}
                      </span>
                    )}
                    <span className="text-[11px] font-mono font-bold text-slate-500">{item.code}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${st.cls}`}>
                    {st.label}
                  </span>
                </div>

                <h3 className="text-[14px] font-extrabold text-slate-900 leading-snug">{item.title}</h3>
                <p className="text-[12.5px] text-slate-600 line-clamp-2">{item.description}</p>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] text-slate-500">
                    {item.fileFormat || TYPE_LABELS[item.type]} · {item.usageCount.toLocaleString('vi-VN')} lượt
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleResourcePin(item.id)}
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        item.isPinned ? 'bg-amber-50 border-amber-200 text-amber-700' : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      {item.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[12px] font-bold cursor-pointer"
                    >
                      <Edit3 size={13} />
                      <span>Sửa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Xóa tài liệu "${item.title}"?`)) deleteResource(item.id);
                      }}
                      className="p-1.5 rounded-lg border border-rose-200 text-rose-600 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Resource Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <FileStack size={18} className="text-[#C62828]" />
                <h3 className="text-[16px] font-black text-slate-900">
                  {editingItem ? `Chỉnh sửa tài liệu (${editingItem.code})` : 'Thêm Tài Liệu / Tool Mới'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto dm-tnb-scroll p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">
                    Thuộc danh mục (Card)
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  >
                    {db.categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Mã tài liệu</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="PU-005"
                    className="w-full px-3 py-2 text-[13px] font-mono border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1">
                  Tiêu đề tài liệu / công cụ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nhập tiêu đề rõ ràng, dễ tra cứu..."
                  className="w-full px-3 py-2 text-[13.5px] border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Phân loại</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as DmResourceType)}
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  >
                    {(Object.keys(TYPE_LABELS) as DmResourceType[]).map((key) => (
                      <option key={key} value={key}>
                        {TYPE_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Nhãn nổi bật</label>
                  <select
                    value={badge}
                    onChange={(e) => setBadge(e.target.value as typeof badge)}
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  >
                    <option value="">Không gắn nhãn</option>
                    <option value="MỚI">MỚI</option>
                    <option value="HOT">HOT</option>
                    <option value="QUAN TRỌNG">QUAN TRỌNG</option>
                    <option value="CẬP NHẬT">CẬP NHẬT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Trạng thái</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DmResourceStatus)}
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  >
                    <option value="published">Đã đăng (Hiển thị User)</option>
                    <option value="draft">Bản nháp</option>
                    <option value="hidden">Tạm ẩn</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1">Mô tả ngắn</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tóm tắt 1-2 dòng hiển thị trên danh sách..."
                  className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1">
                  Nội dung hướng dẫn chi tiết
                </label>
                <textarea
                  rows={3}
                  value={detailContent}
                  onChange={(e) => setDetailContent(e.target.value)}
                  placeholder="Hướng dẫn sử dụng, lưu ý khổ giấy, phạm vi áp dụng..."
                  className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">
                    Đường dẫn URL / File mẫu
                  </label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://... hoặc #mock-tool"
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Định dạng</label>
                  <input
                    type="text"
                    value={fileFormat}
                    onChange={(e) => setFileFormat(e.target.value)}
                    placeholder="PDF / XLSX / WEB TOOL"
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Dung lượng (nếu có)</label>
                  <input
                    type="text"
                    value={fileSize}
                    onChange={(e) => setFileSize(e.target.value)}
                    placeholder="VD: 3.5 MB"
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Người phụ trách</label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Tags (cách nhau dấu phẩy)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Pop-up, A4, Khuyến mãi"
                    className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="w-4 h-4 accent-[#0F172A] cursor-pointer"
                />
                <span>Ghim mục này lên đầu trang danh mục</span>
              </label>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[13px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-[13px] font-bold text-white bg-[#0F172A] hover:bg-slate-800 cursor-pointer"
                >
                  {editingItem ? 'Lưu cập nhật' : 'Đăng tài liệu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
