import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  FolderKanban,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useDmPortal } from '../../context/DmPortalContext';
import { DmCategoryGroup } from '../../types';

export const GroupManagementView: React.FC = () => {
  const { db, saveGroup, deleteGroup, toggleGroupVisibility, moveGroupOrder } = useDmPortal();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<DmCategoryGroup | null>(null);
  const [deleteError, setDeleteError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [orderNumber, setOrderNumber] = useState(1);
  const [description, setDescription] = useState('');
  const [isVisible, setIsVisible] = useState(true);

  const sortedGroups = useMemo(
    () => [...db.groups].sort((a, b) => a.orderNumber - b.orderNumber),
    [db.groups]
  );

  const openCreateModal = () => {
    setEditingGroup(null);
    const nextOrder = sortedGroups.length + 1;
    setTitle(`${nextOrder}. NHÓM DANH MỤC MỚI.`);
    setCode(`GROUP_${nextOrder}`);
    setOrderNumber(nextOrder);
    setDescription('');
    setIsVisible(true);
    setModalOpen(true);
  };

  const openEditModal = (group: DmCategoryGroup) => {
    setEditingGroup(group);
    setTitle(group.title);
    setCode(group.code);
    setOrderNumber(group.orderNumber);
    setDescription(group.description);
    setIsVisible(group.isVisible);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    saveGroup({
      id: editingGroup?.id,
      title: title.trim(),
      code: code.trim().toUpperCase() || `GROUP_${orderNumber}`,
      orderNumber: Number(orderNumber) || 1,
      description: description.trim(),
      isVisible,
    });
    setModalOpen(false);
  };

  const handleDelete = (groupId: string) => {
    setDeleteError('');
    const result = deleteGroup(groupId);
    if (!result.ok && result.message) {
      setDeleteError(result.message);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="text-[16px] font-black text-slate-900">Danh Sách Nhóm Danh Mục</h2>
          <p className="text-[12.5px] text-slate-500 mt-0.5">
            Cấu trúc 2 nhóm mặc định hiển thị trên trang chủ User AdminTNB.com
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-[13px] font-bold cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Thêm nhóm mới</span>
        </button>
      </div>

      {deleteError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle size={17} className="shrink-0" />
            <span>{deleteError}</span>
          </div>
          <button
            type="button"
            onClick={() => setDeleteError('')}
            className="p-1 hover:bg-rose-100 rounded-lg cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Groups List */}
      <div className="space-y-3.5">
        {sortedGroups.map((group, idx) => {
          const cardsInGroup = db.categories.filter((c) => c.groupId === group.id);
          return (
            <div
              key={group.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-[16px] shrink-0">
                  {group.orderNumber}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <h3 className="text-[15.5px] font-black text-slate-900 uppercase">
                      {group.title}
                    </h3>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {group.code}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        group.isVisible
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {group.isVisible ? 'Đang hiển thị' : 'Đang ẩn'}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-600 mt-1 leading-relaxed">
                    {group.description || 'Chưa có mô tả chi tiết cho nhóm danh mục này.'}
                  </p>

                  {/* Mini chips of cards inside this group */}
                  <div className="mt-3 flex items-center flex-wrap gap-1.5">
                    <span className="text-[11.5px] font-bold text-slate-500 mr-1">
                      {cardsInGroup.length} Card:
                    </span>
                    {cardsInGroup.length === 0 ? (
                      <span className="text-[11.5px] italic text-slate-400">Chưa có Card nào</span>
                    ) : (
                      cardsInGroup
                        .sort((a, b) => a.order - b.order)
                        .map((card) => (
                          <span
                            key={card.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-extrabold text-white"
                            style={{ backgroundColor: card.primaryColor }}
                          >
                            {card.title}
                          </span>
                        ))
                    )}
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center flex-wrap gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                <div className="inline-flex items-center rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveGroupOrder(group.id, 'up')}
                    className="p-2 text-slate-600 hover:bg-white disabled:opacity-35 cursor-pointer"
                    title="Đẩy lên trên"
                    aria-label="Đẩy lên trên"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedGroups.length - 1}
                    onClick={() => moveGroupOrder(group.id, 'down')}
                    className="p-2 text-slate-600 hover:bg-white border-l border-slate-200 disabled:opacity-35 cursor-pointer"
                    title="Đẩy xuống dưới"
                    aria-label="Đẩy xuống dưới"
                  >
                    <ArrowDown size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleGroupVisibility(group.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-700 cursor-pointer"
                >
                  {group.isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>{group.isVisible ? 'Ẩn nhóm' : 'Hiện nhóm'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openEditModal(group)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[12px] font-bold cursor-pointer"
                >
                  <Edit3 size={14} />
                  <span>Sửa</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(group.id)}
                  className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Xóa nhóm"
                  aria-label="Xóa nhóm"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FolderKanban size={18} className="text-[#C62828]" />
                <h3 className="text-[16px] font-black text-slate-900">
                  {editingGroup ? 'Chỉnh sửa nhóm danh mục' : 'Thêm nhóm danh mục mới'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1">
                  Tên hiển thị nhóm (Tiêu đề trang chủ) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: 1. TOOL HỖ TRỢ IN ẤN."
                  className="w-full px-3.5 py-2.5 text-[13.5px] border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Mã nhóm</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="GROUP_1"
                    className="w-full px-3.5 py-2.5 text-[13.5px] font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1">Thứ tự hiển thị</label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-[13.5px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1">Mô tả quản trị</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả mục đích sử dụng của nhóm danh mục này..."
                  className="w-full px-3.5 py-2.5 text-[13.5px] border border-slate-300 rounded-xl focus:outline-none focus:border-slate-500"
                />
              </div>

              <label className="inline-flex items-center gap-2.5 text-[13px] font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={(e) => setIsVisible(e.target.checked)}
                  className="w-4 h-4 accent-[#0F172A] cursor-pointer"
                />
                <span>Hiển thị nhóm này trên trang User</span>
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
                  {editingGroup ? 'Lưu thay đổi' : 'Tạo nhóm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
