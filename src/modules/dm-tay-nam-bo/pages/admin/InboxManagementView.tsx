import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Inbox,
  MapPin,
  Search,
  Send,
  Store,
  User,
} from 'lucide-react';
import { useDmPortal } from '../../context/DmPortalContext';
import { DmTicketPriority, DmTicketStatus } from '../../types';

const STATUS_CONFIG: Record<DmTicketStatus, { label: string; cls: string }> = {
  new: { label: 'Chờ tiếp nhận', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  in_progress: { label: 'Đang xử lý', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  resolved: { label: 'Đã giải đáp', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

const PRIORITY_CONFIG: Record<DmTicketPriority, { label: string; cls: string }> = {
  normal: { label: 'Bình thường', cls: 'bg-slate-100 text-slate-600' },
  high: { label: 'Ưu tiên cao', cls: 'bg-orange-100 text-orange-700' },
  urgent: { label: 'Khẩn cấp', cls: 'bg-rose-100 text-rose-700' },
};

export const InboxManagementView: React.FC = () => {
  const { db, updateInboxTicket } = useDmPortal();

  const [statusFilter, setStatusFilter] = useState<'all' | DmTicketStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState<string>(db.tickets[0]?.id || '');
  const [replyDraft, setReplyDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<DmTicketStatus>('in_progress');

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.tickets
      .filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter))
      .filter((t) => {
        if (!q) return true;
        return `${t.ticketCode} ${t.senderName} ${t.employeeCode} ${t.storeName} ${t.province} ${t.subject} ${t.content}`
          .toLowerCase()
          .includes(q);
      });
  }, [db.tickets, statusFilter, searchQuery]);

  const activeTicket = useMemo(() => {
    return (
      filteredTickets.find((t) => t.id === selectedTicketId) ||
      filteredTickets[0] ||
      null
    );
  }, [filteredTickets, selectedTicketId]);

  const handleSelectTicket = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    const found = db.tickets.find((t) => t.id === ticketId);
    if (found) {
      setReplyDraft(found.adminReply || '');
      setStatusDraft(found.status === 'new' ? 'in_progress' : found.status);
    }
  };

  const handleSaveReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    updateInboxTicket(activeTicket.id, {
      status: statusDraft,
      adminReply: replyDraft.trim() || activeTicket.adminReply,
    });
  };

  const counts = useMemo(
    () => ({
      all: db.tickets.length,
      new: db.tickets.filter((t) => t.status === 'new').length,
      in_progress: db.tickets.filter((t) => t.status === 'in_progress').length,
      resolved: db.tickets.filter((t) => t.status === 'resolved').length,
    }),
    [db.tickets]
  );

  return (
    <div className="space-y-5">
      {/* Top Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-black text-slate-900">
              Hộp Thư TNB — Hỗ Trợ Nhân Viên Trong 48H
            </h2>
            <p className="text-[12.5px] text-slate-500 mt-0.5">
              Tiếp nhận, phân loại mức độ ưu tiên và phản hồi thắc mắc từ các siêu thị vùng Tây Nam Bộ
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[12px] font-bold self-start sm:self-auto">
            <Clock size={14} />
            SLA Cam kết ≤ 48 giờ
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mã phiếu, tên NV, siêu thị, tỉnh thành..."
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                ['all', `Tất cả (${counts.all})`],
                ['new', `Chờ tiếp nhận (${counts.new})`],
                ['in_progress', `Đang xử lý (${counts.in_progress})`],
                ['resolved', `Đã giải đáp (${counts.resolved})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                  statusFilter === key
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Split Queue & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Ticket Queue */}
        <div className="lg:col-span-5 space-y-2.5">
          {filteredTickets.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-[13px] text-slate-500">
              Không có phiếu hỗ trợ nào phù hợp bộ lọc.
            </div>
          ) : (
            filteredTickets.map((ticket) => {
              const selected = activeTicket?.id === ticket.id;
              const st = STATUS_CONFIG[ticket.status];
              const pr = PRIORITY_CONFIG[ticket.priority];
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => handleSelectTicket(ticket.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    selected
                      ? 'bg-white border-[#E6762E] ring-2 ring-orange-500/15 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11.5px] font-mono font-extrabold text-slate-700">
                      {ticket.ticketCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${pr.cls}`}>
                        {pr.label}
                      </span>
                      <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${st.cls}`}>
                        {st.label}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-[13.5px] font-extrabold text-slate-900 leading-snug">
                    {ticket.subject}
                  </h3>
                  <p className="text-[12px] text-slate-500 mt-1 line-clamp-2">{ticket.content}</p>
                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="truncate font-semibold">
                      {ticket.senderName} · {ticket.province}
                    </span>
                    <span className="shrink-0 font-semibold text-orange-600">
                      {ticket.slaDeadlineLabel}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail & Reply Composer */}
        <div className="lg:col-span-7">
          {!activeTicket ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <Inbox size={32} className="mx-auto text-slate-300 mb-3" />
              <p className="text-[14px] font-bold text-slate-600">Chọn một phiếu bên trái để xem chi tiết & phản hồi</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Ticket Header */}
              <div className="p-5 border-b border-slate-100 bg-slate-50/70">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[11.5px] font-bold">
                      {activeTicket.ticketCode}
                    </span>
                    <span className="text-[12px] font-bold text-slate-600">{activeTicket.topic}</span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      STATUS_CONFIG[activeTicket.status].cls
                    }`}
                  >
                    {STATUS_CONFIG[activeTicket.status].label}
                  </span>
                </div>
                <h3 className="text-[17px] font-black text-slate-900 leading-snug">
                  {activeTicket.subject}
                </h3>

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12px] text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <User size={14} className="text-slate-400 shrink-0" />
                    <span className="truncate">
                      <strong>{activeTicket.senderName}</strong> ({activeTicket.employeeCode})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Store size={14} className="text-slate-400 shrink-0" />
                    <span className="truncate">{activeTicket.storeName}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-slate-400 shrink-0" />
                    <span>{activeTicket.province}</span>
                  </div>
                </div>
              </div>

              {/* Ticket Body */}
              <div className="p-5 space-y-5">
                <div>
                  <div className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    Nội dung nhân viên gửi
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-[13.5px] text-slate-800 leading-relaxed whitespace-pre-line">
                    {activeTicket.content}
                  </div>
                </div>

                {activeTicket.adminReply && (
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase text-emerald-700 mb-1">
                      <CheckCircle2 size={14} />
                      <span>Phản hồi gần nhất ({activeTicket.repliedBy || 'Admin Tây Nam Bộ'})</span>
                    </div>
                    <p className="text-[13.5px] text-emerald-950 leading-relaxed">
                      {activeTicket.adminReply}
                    </p>
                  </div>
                )}

                {/* Reply Form */}
                <form onSubmit={handleSaveReply} className="pt-4 border-t border-slate-100 space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-[12.5px] font-extrabold text-slate-800">
                      Cập nhật trạng thái & Phản hồi nhân viên
                    </label>
                    <select
                      value={statusDraft}
                      onChange={(e) => setStatusDraft(e.target.value as DmTicketStatus)}
                      className="px-3 py-1.5 text-[12.5px] font-bold border border-slate-300 rounded-lg bg-white cursor-pointer"
                    >
                      <option value="new">Chờ tiếp nhận</option>
                      <option value="in_progress">Đang xử lý</option>
                      <option value="resolved">Đã giải đáp hoàn tất</option>
                    </select>
                  </div>

                  <textarea
                    rows={4}
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    placeholder="Nhập nội dung giải đáp, hướng dẫn hoặc link tài liệu phản hồi cho nhân viên..."
                    className="w-full px-3.5 py-2.5 text-[13.5px] bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#E6762E]"
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <span className="text-[11.5px] text-slate-500">
                      Lưu trực tiếp vào trạng thái mẫu Giai đoạn 1 (đồng bộ sang trang Hộp thư TNB).
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#E6762E] hover:bg-[#cf6420] text-white text-[13px] font-bold cursor-pointer shrink-0"
                    >
                      <Send size={14} />
                      <span>Lưu phản hồi</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
