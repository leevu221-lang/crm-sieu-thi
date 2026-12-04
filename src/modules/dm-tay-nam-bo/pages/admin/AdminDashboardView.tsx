import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  Clock,
  Database,
  ExternalLink,
  FileStack,
  FolderKanban,
  Inbox,
  LayoutGrid,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useDmPortal } from '../../context/DmPortalContext';

export const AdminDashboardView: React.FC = () => {
  const { db, goAdmin, goHome, goCategory } = useDmPortal();

  const stats = useMemo(() => {
    const visibleGroups = db.groups.filter((g) => g.isVisible).length;
    const visibleCards = db.categories.filter((c) => c.isVisible).length;
    const publishedResources = db.resources.filter((r) => r.status === 'published').length;
    const pendingTickets = db.tickets.filter((t) => t.status !== 'resolved').length;
    const totalUsage = db.resources.reduce((acc, item) => acc + item.usageCount, 0);
    return {
      totalGroups: db.groups.length,
      visibleGroups,
      totalCards: db.categories.length,
      visibleCards,
      totalResources: db.resources.length,
      publishedResources,
      totalTickets: db.tickets.length,
      pendingTickets,
      totalUsage,
    };
  }, [db]);

  const categoryDistribution = useMemo(() => {
    const groupOrderMap = new Map(db.groups.map((g) => [g.id, g.orderNumber]));
    const maxCount = Math.max(
      1,
      ...db.categories.map((cat) => db.resources.filter((r) => r.categoryId === cat.id).length)
    );
    return [...db.categories]
      .sort((a, b) => {
        const ga = groupOrderMap.get(a.groupId) ?? 99;
        const gb = groupOrderMap.get(b.groupId) ?? 99;
        if (ga !== gb) return ga - gb;
        return a.order - b.order;
      })
      .map((cat) => {
        const count = db.resources.filter((r) => r.categoryId === cat.id).length;
        return {
          ...cat,
          count,
          percent: Math.round((count / maxCount) * 100),
        };
      });
  }, [db.categories, db.groups, db.resources]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Phase 1 Isolation Banner */}
      <div className="bg-white rounded-2xl border border-amber-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
            <Database size={20} />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-[14.5px] font-extrabold text-slate-900">
                Môi Trường Kiểm Thử Giai Đoạn 1 (Dữ Liệu Mẫu Tách Biệt)
              </h2>
              <span className="text-[10.5px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                0 Firebase Write
              </span>
            </div>
            <p className="text-[12.5px] text-slate-600 mt-0.5">
              Mọi thao tác thêm/sửa/ẩn hiện trên Dashboard đều cập nhật tức thì sang trang User trong bộ nhớ cục bộ trình duyệt và <strong>không ảnh hưởng</strong> đến dữ liệu production.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={goHome}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[12.5px] font-bold shrink-0 cursor-pointer"
        >
          <ExternalLink size={14} />
          <span>Mở Trang User</span>
        </button>
      </div>

      {/* KPI Metrics Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => goAdmin('groups')}
          className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 p-4 sm:p-5 text-left shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold text-slate-500">Nhóm danh mục</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FolderKanban size={18} />
            </div>
          </div>
          <div className="mt-3 text-[26px] sm:text-[30px] font-black text-slate-900 leading-none">
            {stats.totalGroups}
          </div>
          <div className="mt-1.5 text-[11.5px] font-semibold text-emerald-600">
            {stats.visibleGroups} nhóm đang hiển thị
          </div>
        </button>

        <button
          type="button"
          onClick={() => goAdmin('categories')}
          className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 p-4 sm:p-5 text-left shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold text-slate-500">Card trang chủ</span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <LayoutGrid size={18} />
            </div>
          </div>
          <div className="mt-3 text-[26px] sm:text-[30px] font-black text-slate-900 leading-none">
            {stats.totalCards}
          </div>
          <div className="mt-1.5 text-[11.5px] font-semibold text-slate-500">
            {stats.visibleCards}/{stats.totalCards} card hiển thị
          </div>
        </button>

        <button
          type="button"
          onClick={() => goAdmin('resources')}
          className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 p-4 sm:p-5 text-left shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold text-slate-500">Tài liệu & Tool</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileStack size={18} />
            </div>
          </div>
          <div className="mt-3 text-[26px] sm:text-[30px] font-black text-slate-900 leading-none">
            {stats.totalResources}
          </div>
          <div className="mt-1.5 text-[11.5px] font-semibold text-slate-500">
            {stats.totalUsage.toLocaleString('vi-VN')} lượt mở (mẫu)
          </div>
        </button>

        <button
          type="button"
          onClick={() => goAdmin('inbox')}
          className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 p-4 sm:p-5 text-left shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold text-slate-500">Hộp thư TNB (48h)</span>
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Inbox size={18} />
            </div>
          </div>
          <div className="mt-3 text-[26px] sm:text-[30px] font-black text-slate-900 leading-none">
            {stats.pendingTickets}
          </div>
          <div className="mt-1.5 text-[11.5px] font-semibold text-orange-600">
            Chờ xử lý / {stats.totalTickets} tổng phiếu
          </div>
        </button>
      </section>

      {/* Quick Actions Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => goAdmin('categories')}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#E55249] text-left transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-red-50 text-[#E55249] flex items-center justify-center">
              <Plus size={16} />
            </span>
            <span className="text-[13px] font-bold text-slate-800">Tùy chỉnh 8 Card mẫu</span>
          </div>
          <ArrowRight size={15} className="text-slate-400 group-hover:text-[#E55249]" />
        </button>

        <button
          type="button"
          onClick={() => goAdmin('resources')}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#5DA346] text-left transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-[#5DA346] flex items-center justify-center">
              <Plus size={16} />
            </span>
            <span className="text-[13px] font-bold text-slate-800">Thêm Tool / Tài liệu</span>
          </div>
          <ArrowRight size={15} className="text-slate-400 group-hover:text-[#5DA346]" />
        </button>

        <button
          type="button"
          onClick={() => goAdmin('inbox')}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#E6762E] text-left transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-orange-50 text-[#E6762E] flex items-center justify-center">
              <Inbox size={16} />
            </span>
            <span className="text-[13px] font-bold text-slate-800">Xử lý Hộp thư 48h</span>
          </div>
          <ArrowRight size={15} className="text-slate-400 group-hover:text-[#E6762E]" />
        </button>

        <button
          type="button"
          onClick={() => goAdmin('settings')}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#343F92] text-left transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-indigo-50 text-[#343F92] flex items-center justify-center">
              <ShieldCheck size={16} />
            </span>
            <span className="text-[13px] font-bold text-slate-800">Cấu hình Header/Footer</span>
          </div>
          <ArrowRight size={15} className="text-slate-400 group-hover:text-[#343F92]" />
        </button>
      </section>

      {/* Main Analytics & Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Category Distribution Bars */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-[15px] font-extrabold text-slate-900">
                Phân Bổ Tài Liệu & Công Cụ Theo 8 Danh Mục
              </h3>
              <p className="text-[12px] text-slate-500">
                Bấm vào từng dòng để xem nhanh trang chi tiết tương ứng
              </p>
            </div>
            <button
              type="button"
              onClick={() => goAdmin('categories')}
              className="text-[12px] font-bold text-[#C62828] hover:underline cursor-pointer shrink-0"
            >
              Quản lý Card →
            </button>
          </div>

          <div className="space-y-3">
            {categoryDistribution.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goCategory(item.slug)}
                className="w-full text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[12.5px] mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.primaryColor }}
                    />
                    <span className="font-extrabold text-slate-800 group-hover:text-[#C62828] transition-colors truncate">
                      {item.title}
                    </span>
                    {!item.isVisible && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                        Đang ẩn
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-slate-600 shrink-0">{item.count} mục</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(item.percent, 8)}%`,
                      backgroundColor: item.primaryColor,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Right Stack: Latest Inbox & Recent Logs */}
        <div className="lg:col-span-5 space-y-5">
          {/* Latest Hộp thư TNB */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Inbox size={17} className="text-[#E6762E]" />
                <h3 className="text-[14.5px] font-extrabold text-slate-900">Hộp Thư TNB Mới Nhất</h3>
              </div>
              <button
                type="button"
                onClick={() => goAdmin('inbox')}
                className="text-[12px] font-bold text-[#E6762E] hover:underline cursor-pointer"
              >
                Xem tất cả
              </button>
            </div>

            <div className="space-y-2.5">
              {db.tickets.slice(0, 3).map((tkt) => (
                <div
                  key={tkt.id}
                  onClick={() => goAdmin('inbox')}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-100/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-600">
                      {tkt.ticketCode} · {tkt.province}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        tkt.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : tkt.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {tkt.status === 'resolved'
                        ? 'Đã giải đáp'
                        : tkt.status === 'in_progress'
                        ? 'Đang xử lý'
                        : 'Chờ xử lý'}
                    </span>
                  </div>
                  <p className="text-[12.5px] font-bold text-slate-900 mt-1 line-clamp-1">{tkt.subject}</p>
                  <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                    <Clock size={11} />
                    <span>{tkt.slaDeadlineLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Activity Log */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3.5 pb-2.5 border-b border-slate-100">
              <Activity size={17} className="text-slate-700" />
              <h3 className="text-[14.5px] font-extrabold text-slate-900">Nhật Ký Thao Tác (Local)</h3>
            </div>
            <div className="space-y-3">
              {db.activityLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="flex items-start gap-2.5 text-[12.5px]">
                  <span
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      log.tone === 'success'
                        ? 'bg-emerald-500'
                        : log.tone === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-blue-500'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-800 leading-snug">{log.action}</div>
                    <div className="text-[11.5px] text-slate-500 truncate">{log.target}</div>
                    <div className="text-[10.5px] text-slate-400 mt-0.5">
                      {log.actor} · {log.timestamp}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
