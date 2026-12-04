import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  LayoutGrid,
  Lock,
  LogIn,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useDmPortal } from '../context/DmPortalContext';
import { DM_CARD_COLOR_PRESETS, PHASE1_DEMO_ADMIN_CREDENTIALS } from '../data/mockPortalData';

export const AdminLoginPage: React.FC = () => {
  const { db, adminUser, goHome, goAdmin, loginAdminMock } = useDmPortal();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    // Lightweight UX feedback delay (pure local mock check, ZERO Firebase calls)
    window.setTimeout(() => {
      const result = loginAdminMock(identifier, password, remember);
      if (!result.ok) {
        setError(result.error || 'Đăng nhập thất bại.');
      }
      setSubmitting(false);
    }, 220);
  };

  const handleAutofillDemo = () => {
    setIdentifier(PHASE1_DEMO_ADMIN_CREDENTIALS.email);
    setPassword(PHASE1_DEMO_ADMIN_CREDENTIALS.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Brand Showcase Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 bg-[#0F172A] text-white relative overflow-hidden flex-col justify-between p-10 xl:p-12">
        {/* Subtle decorative architectural grid & glows */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C62828]/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#343F92]/35 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11.5px] font-bold tracking-wide text-slate-200">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>HỆ THỐNG QUẢN TRỊ NỘI BỘ</span>
          </div>

          <div className="mt-7">
            <h1 className="text-[30px] xl:text-[34px] font-black tracking-tight leading-tight">
              {db.settings.brandName}
              <span className="block text-[#F87171] text-[22px] xl:text-[24px] font-extrabold mt-1">
                DM Tây Nam Bộ CMS
              </span>
            </h1>
            <p className="mt-4 text-[14px] text-slate-300 leading-relaxed max-w-md">
              Cổng quản trị tập trung toàn bộ nhóm danh mục, 8 thẻ chức năng mặc định, kho công cụ in ấn POSM, tài liệu vận hành và Hộp thư TNB 48h.
            </p>
          </div>

          {/* Color Swatches Preview of the 8 default cards */}
          <div className="mt-7 flex items-center gap-1.5">
            {DM_CARD_COLOR_PRESETS.map((preset) => (
              <span
                key={preset.id}
                title={preset.label}
                className="h-2.5 flex-1 rounded-full"
                style={{ backgroundColor: preset.primaryColor }}
              />
            ))}
          </div>

          {/* Highlights */}
          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 text-amber-300">
                <FolderKanban size={18} />
              </div>
              <div>
                <h3 className="text-[13.5px] font-bold text-white">Quản lý Nhóm & 8 Card Trang Chủ</h3>
                <p className="text-[12.5px] text-slate-400 mt-0.5">
                  Tùy chỉnh màu sắc, tiêu đề, mô tả 2 dòng, thứ tự và ẩn/hiện đồng bộ ngay trên trang User.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 text-sky-300">
                <LayoutGrid size={18} />
              </div>
              <div>
                <h3 className="text-[13.5px] font-bold text-white">Điều phối Tài liệu & Tool In Ấn</h3>
                <p className="text-[12.5px] text-slate-400 mt-0.5">
                  Phân loại Tool Web, File tải về, Quy trình vận hành, Khuyến mãi & Thi đua rõ ràng.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 text-orange-300">
                <Inbox size={18} />
              </div>
              <div>
                <h3 className="text-[13.5px] font-bold text-white">Hộp Thư TNB — Cam Kết 48 Giờ</h3>
                <p className="text-[12.5px] text-slate-400 mt-0.5">
                  Tiếp nhận, phân loại ưu tiên và trả lời trực tiếp thắc mắc của nhân viên toàn vùng.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-[12px] text-slate-400">
          <span>{db.settings.footerCopyright}</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[11px]">
            Giai đoạn 1 · UI Sandbox
          </span>
        </div>
      </aside>

      {/* Right Login Card Area */}
      <main className="flex-1 lg:col-span-7 xl:col-span-7 flex flex-col justify-between p-4 sm:p-8 lg:p-12">
        {/* Top Back Navigation */}
        <div className="w-full max-w-[460px] mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Quay về Trang User</span>
          </button>

          <span className="lg:hidden text-[12.5px] font-extrabold text-[#C62828]">
            {db.settings.brandName}
          </span>
        </div>

        {/* Centered Card */}
        <div className="w-full max-w-[460px] mx-auto my-6 sm:my-10">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/60 overflow-hidden">
            {/* Top color accent bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#E55249] via-[#F3B03B] to-[#343F92]" />

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shrink-0">
                  <Lock size={20} />
                </div>
                <div>
                  <h2 className="text-[20px] sm:text-[22px] font-black text-slate-900 leading-tight">
                    Đăng nhập Quản trị
                  </h2>
                  <p className="text-[12.5px] text-slate-500 mt-0.5">
                    Khu vực quản trị nội dung DM Tây Nam Bộ
                  </p>
                </div>
              </div>

              {/* Already signed in shortcut */}
              {adminUser && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
                    <div className="text-[12.5px] text-emerald-900 truncate">
                      Đang đăng nhập: <strong>{adminUser.email}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => goAdmin('overview')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold shrink-0 cursor-pointer text-center"
                  >
                    Vào Dashboard
                  </button>
                </div>
              )}

              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-[13px] font-medium">
                  <AlertCircle size={17} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="dm-admin-id" className="block text-[12.5px] font-bold text-slate-700 mb-1.5">
                    Tài khoản hoặc Email quản trị
                  </label>
                  <div className="relative">
                    <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      id="dm-admin-id"
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="admin@admintnb.com"
                      className="w-full pl-10 pr-3.5 py-2.5 text-[14px] bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C62828]/20 focus:border-[#C62828] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="dm-admin-pass" className="block text-[12.5px] font-bold text-slate-700 mb-1.5">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      id="dm-admin-pass"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu quản trị..."
                      className="w-full pl-10 pr-11 py-2.5 text-[14px] bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C62828]/20 focus:border-[#C62828] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <label className="inline-flex items-center gap-2 text-[13px] text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 accent-[#0F172A] cursor-pointer"
                    />
                    <span>Ghi nhớ phiên làm việc</span>
                  </label>
                  <span className="text-[12px] font-semibold text-slate-400">
                    Xác thực nội bộ GĐ 1
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 text-white text-[14px] font-extrabold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <LogIn size={17} />
                  <span>{submitting ? 'Đang kiểm tra...' : 'Đăng nhập vào Admin Dashboard'}</span>
                </button>
              </form>

              {/* Phase 1 Mock Credentials Box */}
              <div className="mt-6 p-4 rounded-xl bg-amber-50/90 border border-amber-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-900">
                    <Sparkles size={13} className="text-amber-600" />
                    Tài khoản kiểm thử UI (Giai đoạn 1)
                  </span>
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-white text-amber-800 border border-amber-200 whitespace-nowrap shrink-0">
                    No Firebase
                  </span>
                </div>
                <div className="text-[12.5px] text-amber-950 space-y-0.5">
                  <div>
                    Email / User:{' '}
                    <code className="px-1.5 py-0.5 bg-white rounded border border-amber-200 font-bold">
                      {PHASE1_DEMO_ADMIN_CREDENTIALS.email}
                    </code>
                  </div>
                  <div>
                    Mật khẩu:{' '}
                    <code className="px-1.5 py-0.5 bg-white rounded border border-amber-200 font-bold">
                      {PHASE1_DEMO_ADMIN_CREDENTIALS.password}
                    </code>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAutofillDemo}
                  className="w-full py-2 px-3 rounded-lg bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-900 text-[12.5px] font-bold transition-colors cursor-pointer"
                >
                  Điền nhanh tài khoản kiểm thử
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Bottom Copyright */}
        <div className="w-full max-w-[460px] mx-auto text-center text-[12px] text-slate-400">
          {db.settings.footerCopyright} · Phân tách hoàn toàn dữ liệu production
        </div>
      </main>
    </div>
  );
};
