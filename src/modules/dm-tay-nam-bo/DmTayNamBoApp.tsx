import React, { useEffect, useLayoutEffect } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import './styles/dmTayNamBo.css';
import { DmPortalProvider, useDmPortal } from './context/DmPortalContext';
import { UserHomePage } from './pages/UserHomePage';
import { CategoryDetailPage } from './pages/CategoryDetailPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboardView } from './pages/admin/AdminDashboardView';
import { GroupManagementView } from './pages/admin/GroupManagementView';
import { CategoryManagementView } from './pages/admin/CategoryManagementView';
import { ResourceManagementView } from './pages/admin/ResourceManagementView';
import { InboxManagementView } from './pages/admin/InboxManagementView';
import { SettingsManagementView } from './pages/admin/SettingsManagementView';

const DmPortalToasts: React.FC = () => {
  const { toasts, dismissToast } = useDmPortal();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm">
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />,
          info: <Info size={16} className="text-sky-400 shrink-0" />,
          warning: <AlertTriangle size={16} className="text-amber-400 shrink-0" />,
          error: <XCircle size={16} className="text-rose-400 shrink-0" />,
        };
        return (
          <div
            key={toast.id}
            className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2.5 text-[13px] font-medium"
          >
            {iconMap[toast.type]}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Đóng thông báo"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

const DmPortalRouterView: React.FC = () => {
  const { db, route, adminUser } = useDmPortal();

  // Dynamic browser tab title
  useEffect(() => {
    const prevTitle = document.title;
    if (route.view === 'user-home') {
      document.title = `${db.settings.brandName} – ${db.settings.headerSubtitle} ${db.settings.regionHighlight}`;
    } else if (route.view === 'category-detail') {
      const cat = db.categories.find((c) => c.slug.toLowerCase() === route.slug.toLowerCase());
      document.title = cat
        ? `${cat.title} | ${db.settings.brandName}`
        : `Danh mục | ${db.settings.brandName}`;
    } else if (route.view === 'admin-login') {
      document.title = `Đăng nhập Quản trị | ${db.settings.brandName}`;
    } else {
      document.title = `Admin Dashboard | ${db.settings.brandName}`;
    }
    return () => {
      document.title = prevTitle;
    };
  }, [db.categories, db.settings, route]);

  if (route.view === 'user-home') {
    return <UserHomePage />;
  }

  if (route.view === 'category-detail') {
    return <CategoryDetailPage slug={route.slug} />;
  }

  if (route.view === 'admin-login') {
    return <AdminLoginPage />;
  }

  // Protected Admin Dashboard Routes (Phase 1 local mock guard)
  if (!adminUser) {
    return <AdminLoginPage />;
  }

  const renderAdminSection = () => {
    switch (route.section) {
      case 'groups':
        return <GroupManagementView />;
      case 'categories':
        return <CategoryManagementView />;
      case 'resources':
        return <ResourceManagementView />;
      case 'inbox':
        return <InboxManagementView />;
      case 'settings':
        return <SettingsManagementView />;
      case 'overview':
      default:
        return <AdminDashboardView />;
    }
  };

  return <AdminLayout activeSection={route.section}>{renderAdminSection()}</AdminLayout>;
};

export const DmTayNamBoApp: React.FC = () => {
  // Isolate root 16px typography & zoom: 1 strictly while inside DM Tây Nam Bộ
  useLayoutEffect(() => {
    const html = document.documentElement;
    const prevInlineFontSize = html.style.fontSize;
    html.classList.add('dm-tnb-portal-mode');
    html.style.fontSize = '16px';

    return () => {
      html.classList.remove('dm-tnb-portal-mode');
      html.style.fontSize = prevInlineFontSize;
    };
  }, []);

  return (
    <DmPortalProvider>
      <DmPortalRouterView />
      <DmPortalToasts />
    </DmPortalProvider>
  );
};

export default DmTayNamBoApp;
