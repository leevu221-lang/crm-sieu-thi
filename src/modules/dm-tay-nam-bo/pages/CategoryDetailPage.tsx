import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Inbox,
  LayoutGrid,
  List,
  Megaphone,
  Pin,
  Search,
  Send,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useDmPortal } from '../context/DmPortalContext';
import { DmResourceItem, DmResourceType, DmTicketPriority } from '../types';
import { CategoryIllustration } from '../components/CategoryIllustrations';
import { UserPortalFooter, UserPortalHeader } from '../components/UserPortalHeaderFooter';
import { TNB_PROVINCES } from '../data/mockPortalData';

interface CategoryDetailPageProps {
  slug: string;
}

const RESOURCE_TYPE_META: Record<
  DmResourceType,
  { label: string; badgeClass: string; icon: React.ComponentType<{ size?: number; className?: string }> }
> = {
  tool: {
    label: 'Tool Web / In ấn',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Wrench,
  },
  file: {
    label: 'File tải về',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: FileSpreadsheet,
  },
  guide: {
    label: 'Hướng dẫn / Quy trình',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: BookOpen,
  },
  link: {
    label: 'Liên kết ngoài',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: ExternalLink,
  },
  announcement: {
    label: 'Thông báo / Thi đua',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: Megaphone,
  },
};

const TICKET_TOPICS = [
  'Tool In Ấn / POSM',
  'Vận Hành & Quy Trình',
  'Hình Ảnh Trưng Bày',
  'Triển Khai & Thi Đua',
  'Chính Sách & Nghiệp Vụ',
  'Đề Xuất Cải Tiến / Khác',
];

export const CategoryDetailPage: React.FC<CategoryDetailPageProps> = ({ slug }) => {
  const { db, goHome, goCategory, pushToast, incrementResourceUsage, submitInboxTicket } = useDmPortal();

  const category = useMemo(
    () => db.categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase()),
    [db.categories, slug]
  );

  const group = useMemo(
    () => (category ? db.groups.find((g) => g.id === category.groupId) : undefined),
    [category, db.groups]
  );

  const visibleCategories = useMemo(() => {
    const groupOrderMap = new Map(db.groups.map((g) => [g.id, g.orderNumber]));
    return [...db.categories]
      .filter((c) => c.isVisible)
      .sort((a, b) => {
        const ga = groupOrderMap.get(a.groupId) ?? 99;
        const gb = groupOrderMap.get(b.groupId) ?? 99;
        if (ga !== gb) return ga - gb;
        return a.order - b.order;
      });
  }, [db.categories, db.groups]);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | DmResourceType>('all');
  const [sortBy, setSortBy] = useState<'pinned' | 'popular' | 'name'>('pinned');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedResource, setSelectedResource] = useState<DmResourceItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive Hộp thư TNB 48h Form State
  const [senderName, setSenderName] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [storeName, setStoreName] = useState('');
  const [province, setProvince] = useState<string>(TNB_PROVINCES[0]);
  const [topic, setTopic] = useState<string>(TICKET_TOPICS[0]);
  const [priority, setPriority] = useState<DmTicketPriority>('normal');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');
  const [lastSubmittedCode, setLastSubmittedCode] = useState<string | null>(null);

  const categoryResources = useMemo(() => {
    if (!category) return [];
    const q = searchQuery.trim().toLowerCase();
    return db.resources
      .filter((r) => r.categoryId === category.id && r.status === 'published')
      .filter((r) => (typeFilter === 'all' ? true : r.type === typeFilter))
      .filter((r) => {
        if (!q) return true;
        const hay = `${r.code} ${r.title} ${r.description} ${r.tags.join(' ')} ${r.author}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.usageCount - a.usageCount;
        if (sortBy === 'name') return a.title.localeCompare(b.title, 'vi');
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [category, db.resources, searchQuery, typeFilter, sortBy]);

  const totalCategoryResources = useMemo(() => {
    if (!category) return 0;
    return db.resources.filter((r) => r.categoryId === category.id && r.status === 'published').length;
  }, [category, db.resources]);

  const availableTypes = useMemo(() => {
    if (!category) return [] as DmResourceType[];
    const set = new Set<DmResourceType>();
    db.resources
      .filter((r) => r.categoryId === category.id && r.status === 'published')
      .forEach((r) => set.add(r.type));
    return Array.from(set);
  }, [category, db.resources]);

  const handleCopyResourceLink = async (item: DmResourceItem) => {
    const shareUrl = `${window.location.origin}/dm-tay-nam-bo/danh-muc/${category?.slug || slug}#${item.code}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedId(item.id);
    pushToast(`Đã sao chép liên kết mẫu (${item.code}).`, 'info');
    window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
  };

  const handleOpenResource = (item: DmResourceItem) => {
    incrementResourceUsage(item.id);
    setSelectedResource(item);
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!senderName.trim() || !employeeCode.trim() || !storeName.trim() || !subject.trim() || !content.trim()) {
      setFormError('Vui lòng điền đầy đủ Họ tên, Mã NV, Tên siêu thị, Tiêu đề và Nội dung cần hỗ trợ.');
      return;
    }
    const created = submitInboxTicket({
      senderName,
      employeeCode,
      storeName,
      province,
      topic,
      subject,
      content,
      priority,
    });
    setLastSubmittedCode(created.ticketCode);
    setSubject('');
    setContent('');
  };

  // Not found fallback
  if (!category) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <UserPortalHeader showSearchButton={false} />
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
            <FolderOpen size={30} />
          </div>
          <h2 className="text-[20px] font-extrabold text-slate-900">Không tìm thấy danh mục yêu cầu</h2>
          <p className="text-[14px] text-slate-500 mt-1.5 max-w-md">
            Đường dẫn danh mục <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{slug}</code>{' '}
            không tồn tại hoặc đã bị tạm ẩn trong dữ liệu mẫu.
          </p>
          <button
            type="button"
            onClick={goHome}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[13.5px] font-bold rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            Quay về Trang chủ DM Tây Nam Bộ
          </button>
        </main>
        <UserPortalFooter />
      </div>
    );
  }

  const isInboxCategory = category.slug === 'hop-thu-tnb';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] flex flex-col">
      <UserPortalHeader showSearchButton={false} />

      <main className="flex-1 w-full">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5 sm:space-y-6">
          {/* Breadcrumb & Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-[12.5px] sm:text-[13px] text-slate-500">
              <button
                type="button"
                onClick={goHome}
                className="font-semibold text-slate-600 hover:text-[#C62828] transition-colors cursor-pointer"
              >
                Trang chủ
              </button>
              <ChevronRight size={14} className="text-slate-400 shrink-0" />
              {group && (
                <>
                  <span className="font-medium text-slate-500 truncate max-w-[190px] sm:max-w-none">
                    {group.title.replace(/^\d+\.\s*/, '').replace(/\.$/, '')}
                  </span>
                  <ChevronRight size={14} className="text-slate-400 shrink-0" />
                </>
              )}
              <span className="font-extrabold text-slate-900">{category.title}</span>
            </nav>

            <button
              type="button"
              onClick={goHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[12.5px] font-bold text-slate-700 transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Quay lại trang chủ</span>
            </button>
          </div>

          {/* Themed Category Hero Banner */}
          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            {/* Top accent bar matching exact card colors */}
            <div className="h-2 w-full flex">
              <div className="flex-1" style={{ backgroundColor: category.primaryColor }} />
              <div className="w-24 sm:w-40" style={{ backgroundColor: category.capColor }} />
            </div>

            <div className="p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  <span
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-white"
                    style={{ backgroundColor: category.primaryColor }}
                  >
                    {group ? group.title.replace(/\.$/, '') : 'DANH MỤC HỖ TRỢ'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                    <FileText size={11} />
                    {totalCategoryResources} mục đang hiển thị
                  </span>
                </div>

                <h2 className="text-[24px] sm:text-[30px] font-black tracking-tight text-slate-900 uppercase leading-tight">
                  {category.title}
                </h2>

                <p className="text-[12px] sm:text-[13px] font-extrabold uppercase tracking-wide text-slate-600 mt-1">
                  {category.descriptionLine1} {category.descriptionLine2}
                </p>

                <p className="text-[13.5px] sm:text-[14.5px] text-slate-600 leading-relaxed mt-3 max-w-2xl">
                  {category.summary}
                </p>
              </div>

              {/* Category Illustration Showcase */}
              <div className="w-full md:w-[190px] h-[125px] md:h-[145px] shrink-0 rounded-xl bg-slate-50/90 border border-slate-100 flex items-center justify-center p-3">
                <CategoryIllustration
                  type={category.illustrationKey}
                  className="w-auto h-full max-w-[165px] object-contain"
                />
              </div>
            </div>

            {/* Sibling Category Quick Switcher Strip */}
            <div className="border-t border-slate-100 bg-slate-50/70 px-4 sm:px-7 py-2.5 overflow-x-auto dm-tnb-scroll">
              <div className="flex items-center gap-1.5 min-w-max">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1.5">
                  Chuyển nhanh:
                </span>
                {visibleCategories.map((item) => {
                  const isActive = item.id === category.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setTypeFilter('all');
                        goCategory(item.slug);
                      }}
                      className={`px-3 py-1 rounded-full text-[11.5px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? 'text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                      }`}
                      style={isActive ? { backgroundColor: item.primaryColor } : undefined}
                    >
                      {!isActive && (
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.primaryColor }}
                        />
                      )}
                      <span>{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Special Interactive Section for HỘP THƯ TNB (48H SLA) */}
          {isInboxCategory && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Submit Form */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: category.primaryColor }}
                    >
                      <Send size={17} />
                    </div>
                    <div>
                      <h3 className="text-[15.5px] font-extrabold text-slate-900">
                        Gửi Yêu Cầu / Góp Ý Đến Admin Tây Nam Bộ
                      </h3>
                      <p className="text-[12px] text-slate-500">
                        Cam kết tiếp nhận & phản hồi trực tiếp trong tối đa 48 giờ làm việc.
                      </p>
                    </div>
                  </div>
                </div>

                {lastSubmittedCode && (
                  <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5">
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <div className="text-[13px] text-emerald-900">
                      <p className="font-bold">
                        Đã ghi nhận phiếu hỗ trợ <span className="underline">{lastSubmittedCode}</span> (Dữ liệu mẫu cục bộ)!
                      </p>
                      <p className="text-[12px] text-emerald-700 mt-0.5">
                        Bạn có thể xem ngay phiếu này bên cột phải hoặc trong màn hình <strong>Admin Dashboard → Hộp thư TNB (48h)</strong>.
                      </p>
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-[12.5px] font-semibold text-rose-700">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleSubmitTicket} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Họ và tên nhân viên <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="VD: Nguyễn Văn A"
                        className="w-full px-3 py-2 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Mã nhân viên (User) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={employeeCode}
                        onChange={(e) => setEmployeeCode(e.target.value)}
                        placeholder="VD: 152910"
                        className="w-full px-3 py-2 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Tên siêu thị / Kho <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="VD: ĐMX Ninh Kiều - Cần Thơ"
                        className="w-full px-3 py-2 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Tỉnh / Khu vực Tây Nam Bộ
                      </label>
                      <select
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        className="w-full px-3 py-2 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                      >
                        {TNB_PROVINCES.map((prov) => (
                          <option key={prov} value={prov}>
                            {prov}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Nhóm vấn đề cần hỗ trợ
                      </label>
                      <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full px-3 py-2 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                      >
                        {TICKET_TOPICS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-700 mb-1">
                        Mức độ ưu tiên
                      </label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as DmTicketPriority)}
                        className="w-full px-3 py-2 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                      >
                        <option value="normal">Bình thường (Phản hồi ≤ 48h)</option>
                        <option value="high">Cao (Cần hỗ trợ trong ngày)</option>
                        <option value="urgent">Khẩn cấp (Ảnh hưởng bán hàng)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-slate-700 mb-1">
                      Tiêu đề vấn đề <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Tóm tắt ngắn gọn nội dung cần Admin hỗ trợ..."
                      className="w-full px-3 py-2 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-slate-700 mb-1">
                      Nội dung chi tiết <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Mô tả rõ tình huống, mã sản phẩm hoặc biểu mẫu đang gặp vướng mắc..."
                      className="w-full px-3 py-2 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500 resize-y"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <span className="text-[11.5px] text-slate-500">
                      * Giai đoạn 1: Dữ liệu gửi thử lưu cục bộ trình duyệt, không ghi Firebase.
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-white text-[13.5px] font-bold shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
                      style={{ backgroundColor: category.primaryColor }}
                    >
                      <Send size={15} />
                      <span>Gửi Hộp Thư TNB</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Recent Tickets Status Tracker */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Inbox size={18} className="text-[#E6762E]" />
                    <h3 className="text-[15px] font-extrabold text-slate-900">
                      Tiến Độ Phản Hồi Gần Đây
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                    {db.tickets.length} phiếu mẫu
                  </span>
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[440px] pr-1 dm-tnb-scroll">
                  {db.tickets.slice(0, 6).map((tkt) => {
                    const statusStyle =
                      tkt.status === 'resolved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : tkt.status === 'in_progress'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200';
                    const statusLabel =
                      tkt.status === 'resolved'
                        ? 'Đã giải đáp'
                        : tkt.status === 'in_progress'
                        ? 'Đang xử lý'
                        : 'Chờ tiếp nhận';

                    return (
                      <div
                        key={tkt.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11.5px] font-extrabold text-slate-700">
                            {tkt.ticketCode} · {tkt.province}
                          </span>
                          <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${statusStyle}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <p className="text-[13px] font-bold text-slate-900 leading-snug">{tkt.subject}</p>
                        <p className="text-[11.5px] text-slate-500">
                          {tkt.senderName} ({tkt.storeName}) · <Clock size={11} className="inline -mt-0.5" />{' '}
                          {tkt.slaDeadlineLabel}
                        </p>
                        {tkt.adminReply && (
                          <div className="mt-2 p-2.5 rounded-lg bg-white border border-slate-200 text-[12px] text-slate-700">
                            <span className="font-bold text-emerald-700">Phản hồi Admin: </span>
                            {tkt.adminReply}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Filter & Search Toolbar */}
          <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Tìm kiếm trong ${category.title} theo tên, mã tài liệu hoặc từ khóa...`}
                  className="w-full pl-10 pr-9 py-2.5 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Xóa tìm kiếm"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Sort & View Switcher */}
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'pinned' | 'popular' | 'name')}
                  aria-label="Sắp xếp tài liệu"
                  className="px-3 py-2.5 text-[12.5px] font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-slate-400 cursor-pointer"
                >
                  <option value="pinned">Ghim & Mới nhất</option>
                  <option value="popular">Dùng nhiều nhất</option>
                  <option value="name">Tên A – Z</option>
                </select>

                <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Hiển thị dạng lưới"
                    aria-label="Hiển thị dạng lưới"
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Hiển thị dạng danh sách"
                    aria-label="Hiển thị dạng danh sách"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Type Filter Chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setTypeFilter('all')}
                className={`px-3 py-1 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                  typeFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({totalCategoryResources})
              </button>
              {availableTypes.map((typeKey) => {
                const meta = RESOURCE_TYPE_META[typeKey];
                const active = typeFilter === typeKey;
                return (
                  <button
                    key={typeKey}
                    type="button"
                    onClick={() => setTypeFilter(typeKey)}
                    className={`px-3 py-1 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                      active ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    style={active ? { backgroundColor: category.primaryColor } : undefined}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Resource Items Grid / List */}
          {categoryResources.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 py-14 px-6 text-center">
              <Sparkles size={28} className="mx-auto text-slate-400 mb-3" />
              <h3 className="text-[16px] font-extrabold text-slate-800">
                Không tìm thấy tài liệu hoặc công cụ phù hợp
              </h3>
              <p className="text-[13px] text-slate-500 mt-1">
                Thử đổi từ khóa tìm kiếm hoặc bỏ chọn bộ lọc phân loại bên trên.
              </p>
              {(searchQuery || typeFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTypeFilter('all');
                  }}
                  className="mt-4 px-4 py-2 bg-slate-900 text-white text-[12.5px] font-bold rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {categoryResources.map((item) => {
                const typeMeta = RESOURCE_TYPE_META[item.type];
                const TypeIcon = typeMeta.icon;
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${typeMeta.badgeClass}`}
                          >
                            <TypeIcon size={12} />
                            {item.fileFormat || typeMeta.label}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {item.code}
                          </span>
                          {item.badge && (
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-600 text-white">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        {item.isPinned && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shrink-0"
                            title="Mục được ghim nổi bật"
                          >
                            <Pin size={11} />
                            Ghim
                          </span>
                        )}
                      </div>

                      <h3 className="text-[15.5px] sm:text-[16.5px] font-extrabold text-slate-900 leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-[13px] sm:text-[13.5px] text-slate-600 leading-relaxed mt-2">
                        {item.description}
                      </p>

                      {item.tags.length > 0 && (
                        <div className="flex items-center flex-wrap gap-1.5 mt-3">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-slate-500">
                        <span>Cập nhật: {item.updatedAt}</span>
                        {item.fileSize && <span>• {item.fileSize}</span>}
                        <span>• {item.usageCount.toLocaleString('vi-VN')} lượt mở</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyResourceLink(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-700 transition-colors cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check size={13} className="text-emerald-600" />
                              <span className="text-emerald-700">Đã chép</span>
                            </>
                          ) : (
                            <>
                              <Copy size={13} />
                              <span>Copy link</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenResource(item)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-white text-[12px] font-bold hover:opacity-95 transition-opacity cursor-pointer"
                          style={{ backgroundColor: category.primaryColor }}
                        >
                          {item.type === 'file' ? <Download size={13} /> : <ExternalLink size={13} />}
                          <span>Xem chi tiết</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          ) : (
            <section className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
              {categoryResources.map((item) => {
                const typeMeta = RESOURCE_TYPE_META[item.type];
                const TypeIcon = typeMeta.icon;
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center flex-wrap gap-1.5 mb-1">
                        {item.isPinned && <Pin size={13} className="text-amber-600 shrink-0" />}
                        <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {item.code}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${typeMeta.badgeClass}`}
                        >
                          <TypeIcon size={11} />
                          {item.fileFormat || typeMeta.label}
                        </span>
                        {item.badge && (
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-rose-600 text-white">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="text-[15px] font-extrabold text-slate-900">{item.title}</h3>
                      <p className="text-[13px] text-slate-600 mt-0.5 line-clamp-2">{item.description}</p>
                      <div className="text-[11.5px] text-slate-400 mt-1.5 flex items-center flex-wrap gap-x-3">
                        <span>{item.author}</span>
                        <span>• Cập nhật {item.updatedAt}</span>
                        <span>• {item.usageCount.toLocaleString('vi-VN')} lượt mở</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyResourceLink(item)}
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[12px] font-bold text-slate-700 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        {copiedId === item.id ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                        <span>{copiedId === item.id ? 'Đã chép' : 'Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenResource(item)}
                        className="px-4 py-2 rounded-lg text-white text-[12.5px] font-bold hover:opacity-95 cursor-pointer inline-flex items-center gap-1.5"
                        style={{ backgroundColor: category.primaryColor }}
                      >
                        <span>Mở chi tiết</span>
                        <ExternalLink size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </div>
      </main>

      <UserPortalFooter />

      {/* Resource Detail Preview Modal */}
      {selectedResource && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
          onClick={() => setSelectedResource(null)}
        >
          <div
            className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Strip */}
            <div
              className="px-5 py-4 text-white flex items-start justify-between gap-3"
              style={{ backgroundColor: category.primaryColor }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/85">
                  <span>{category.title}</span>
                  <span>•</span>
                  <span>{selectedResource.code}</span>
                </div>
                <h3 className="text-[17px] sm:text-[18px] font-black leading-snug mt-1">
                  {selectedResource.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
                aria-label="Đóng cửa sổ"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto dm-tnb-scroll">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10.5px] font-semibold text-slate-400 uppercase">Định dạng</div>
                  <div className="text-[12.5px] font-extrabold text-slate-800 mt-0.5">
                    {selectedResource.fileFormat || RESOURCE_TYPE_META[selectedResource.type].label}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10.5px] font-semibold text-slate-400 uppercase">Dung lượng</div>
                  <div className="text-[12.5px] font-extrabold text-slate-800 mt-0.5">
                    {selectedResource.fileSize || 'Trực tuyến'}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10.5px] font-semibold text-slate-400 uppercase">Cập nhật</div>
                  <div className="text-[12.5px] font-extrabold text-slate-800 mt-0.5">
                    {selectedResource.updatedAt}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10.5px] font-semibold text-slate-400 uppercase">Lượt mở</div>
                  <div className="text-[12.5px] font-extrabold text-slate-800 mt-0.5">
                    {selectedResource.usageCount.toLocaleString('vi-VN')}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[12px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                  Mô tả tóm tắt
                </h4>
                <p className="text-[13.5px] text-slate-700 leading-relaxed">{selectedResource.description}</p>
              </div>

              <div>
                <h4 className="text-[12px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                  Hướng dẫn & Nội dung chi tiết
                </h4>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[13.5px] text-slate-700 leading-relaxed">
                  {selectedResource.detailContent}
                </div>
              </div>

              {selectedResource.tags.length > 0 && (
                <div className="flex items-center flex-wrap gap-1.5">
                  {selectedResource.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[12px] text-amber-900">
                <strong>Lưu ý Giai đoạn 1 (UI Demo):</strong> Đây là dữ liệu mẫu nội bộ để kiểm tra trải nghiệm
                giao diện trang chi tiết danh mục. Liên kết tải file/tool production và Firebase sẽ được tích hợp ở giai đoạn tiếp theo.
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => handleCopyResourceLink(selectedResource)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[13px] font-bold text-slate-700 cursor-pointer"
              >
                <Copy size={14} />
                <span>Sao chép liên kết</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedResource(null)}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-lg text-[13px] font-bold text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pushToast(
                      `Đang mô phỏng mở "${selectedResource.code}" trong môi trường kiểm thử Giai đoạn 1.`,
                      'info'
                    );
                  }}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-white text-[13px] font-bold hover:opacity-95 cursor-pointer"
                  style={{ backgroundColor: category.primaryColor }}
                >
                  {selectedResource.type === 'file' ? <Download size={14} /> : <ExternalLink size={14} />}
                  <span>{selectedResource.type === 'file' ? 'Tải file mẫu' : 'Mở công cụ'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
