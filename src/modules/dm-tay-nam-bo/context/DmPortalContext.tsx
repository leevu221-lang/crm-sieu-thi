import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  DmAdminSection,
  DmAdminUser,
  DmCategoryCard,
  DmCategoryGroup,
  DmInboxTicket,
  DmMockDatabase,
  DmPortalSettings,
  DmResourceItem,
  DmRouteState,
  DmTicketStatus,
  DmToastMessage,
} from '../types';
import {
  cloneInitialDmMockDb,
  PHASE1_DEMO_ADMIN_CREDENTIALS,
  PHASE1_MOCK_ADMIN_SESSION_KEY,
  PHASE1_MOCK_STORAGE_KEY,
} from '../data/mockPortalData';

export const DM_PORTAL_BASE_PATH = '/dm-tay-nam-bo';

const ADMIN_SECTION_SLUGS: DmAdminSection[] = [
  'overview',
  'groups',
  'categories',
  'resources',
  'inbox',
  'settings',
];

export function isDmTayNamBoPathname(pathname: string): boolean {
  const clean = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return (
    clean === '/dm-tay-nam-bo' ||
    clean.startsWith('/dm-tay-nam-bo/') ||
    clean === '/admintnb' ||
    clean.startsWith('/admintnb/') ||
    clean === '/dmtaynambo' ||
    clean.startsWith('/dmtaynambo/')
  );
}

export function parseDmRouteFromPathname(pathname: string): DmRouteState {
  const normalized = pathname.replace(/\/+$/, '') || DM_PORTAL_BASE_PATH;
  const lower = normalized.toLowerCase();

  // Normalize alias prefixes to /dm-tay-nam-bo
  let subPath = '';
  if (lower.startsWith('/dm-tay-nam-bo')) {
    subPath = normalized.slice('/dm-tay-nam-bo'.length);
  } else if (lower.startsWith('/admintnb')) {
    subPath = normalized.slice('/admintnb'.length);
  } else if (lower.startsWith('/dmtaynambo')) {
    subPath = normalized.slice('/dmtaynambo'.length);
  }

  const segments = subPath.split('/').filter(Boolean);
  if (segments.length === 0) {
    return { view: 'user-home' };
  }

  const first = segments[0].toLowerCase();
  if (first === 'danh-muc' || first === 'category') {
    const slug = decodeURIComponent(segments[1] || '').toLowerCase();
    return slug ? { view: 'category-detail', slug } : { view: 'user-home' };
  }

  if (first === 'login') {
    return { view: 'admin-login' };
  }

  if (first === 'admin') {
    const second = (segments[1] || '').toLowerCase();
    if (second === 'login') {
      return { view: 'admin-login' };
    }
    if (ADMIN_SECTION_SLUGS.includes(second as DmAdminSection)) {
      return { view: 'admin', section: second as DmAdminSection };
    }
    return { view: 'admin', section: 'overview' };
  }

  // Direct category slug fallback (e.g. /dm-tay-nam-bo/pop-up)
  return { view: 'category-detail', slug: decodeURIComponent(first) };
}

export function buildDmRoutePath(route: DmRouteState): string {
  switch (route.view) {
    case 'user-home':
      return DM_PORTAL_BASE_PATH;
    case 'category-detail':
      return `${DM_PORTAL_BASE_PATH}/danh-muc/${encodeURIComponent(route.slug)}`;
    case 'admin-login':
      return `${DM_PORTAL_BASE_PATH}/admin/login`;
    case 'admin':
      return route.section === 'overview'
        ? `${DM_PORTAL_BASE_PATH}/admin`
        : `${DM_PORTAL_BASE_PATH}/admin/${route.section}`;
  }
}

function formatNowShort(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

function formatDateIsoShort(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function loadIsolatedMockDb(): DmMockDatabase {
  if (typeof window === 'undefined') return cloneInitialDmMockDb();
  try {
    const raw = window.localStorage.getItem(PHASE1_MOCK_STORAGE_KEY);
    if (!raw) return cloneInitialDmMockDb();
    const parsed = JSON.parse(raw) as Partial<DmMockDatabase>;
    if (
      parsed &&
      parsed.dataSourceTag === 'PHASE_1_LOCAL_MOCK_ONLY' &&
      Array.isArray(parsed.groups) &&
      Array.isArray(parsed.categories) &&
      Array.isArray(parsed.resources) &&
      Array.isArray(parsed.tickets) &&
      parsed.settings
    ) {
      return {
        ...cloneInitialDmMockDb(),
        ...parsed,
        settings: {
          ...cloneInitialDmMockDb().settings,
          ...parsed.settings,
        },
        activityLogs: Array.isArray(parsed.activityLogs)
          ? parsed.activityLogs
          : cloneInitialDmMockDb().activityLogs,
      };
    }
  } catch {
    // Fallback cleanly to pristine mock data
  }
  return cloneInitialDmMockDb();
}

function loadIsolatedAdminSession(): DmAdminUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PHASE1_MOCK_ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DmAdminUser;
    if (parsed && parsed.email) return parsed;
  } catch {
    // Ignore parse error
  }
  return null;
}

interface DmPortalContextValue {
  db: DmMockDatabase;
  route: DmRouteState;
  adminUser: DmAdminUser | null;
  toasts: DmToastMessage[];
  navigate: (nextRoute: DmRouteState) => void;
  goHome: () => void;
  goCategory: (slug: string) => void;
  goAdminLogin: () => void;
  goAdmin: (section?: DmAdminSection) => void;
  pushToast: (message: string, type?: DmToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  loginAdminMock: (identifier: string, password: string, remember: boolean) => { ok: boolean; error?: string };
  logoutAdminMock: () => void;
  resetMockData: () => void;

  // Groups CRUD (Local Mock Only)
  saveGroup: (payload: Omit<DmCategoryGroup, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  deleteGroup: (groupId: string) => { ok: boolean; message?: string };
  toggleGroupVisibility: (groupId: string) => void;
  moveGroupOrder: (groupId: string, direction: 'up' | 'down') => void;

  // Categories / Cards CRUD (Local Mock Only)
  saveCategory: (payload: Omit<DmCategoryCard, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  deleteCategory: (categoryId: string) => void;
  toggleCategoryVisibility: (categoryId: string) => void;

  // Resources CRUD (Local Mock Only)
  saveResource: (payload: Omit<DmResourceItem, 'id' | 'usageCount' | 'updatedAt'> & { id?: string; usageCount?: number }) => void;
  deleteResource: (resourceId: string) => void;
  toggleResourcePin: (resourceId: string) => void;
  incrementResourceUsage: (resourceId: string) => void;

  // Inbox Tickets (Hộp thư TNB 48h — Local Mock Only)
  submitInboxTicket: (payload: {
    senderName: string;
    employeeCode: string;
    storeName: string;
    province: string;
    topic: string;
    subject: string;
    content: string;
    priority: DmInboxTicket['priority'];
  }) => DmInboxTicket;
  updateInboxTicket: (ticketId: string, updates: { status?: DmTicketStatus; adminReply?: string }) => void;

  // Settings (Local Mock Only)
  updateSettings: (updates: Partial<DmPortalSettings>) => void;
}

const DmPortalContext = createContext<DmPortalContextValue | null>(null);

export const DmPortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<DmMockDatabase>(() => loadIsolatedMockDb());
  const [adminUser, setAdminUser] = useState<DmAdminUser | null>(() => loadIsolatedAdminSession());
  const [route, setRoute] = useState<DmRouteState>(() =>
    typeof window !== 'undefined' ? parseDmRouteFromPathname(window.location.pathname) : { view: 'user-home' }
  );
  const [toasts, setToasts] = useState<DmToastMessage[]>([]);

  // Persist strictly to isolated Phase 1 localStorage key (ZERO Firebase writes)
  useEffect(() => {
    try {
      window.localStorage.setItem(PHASE1_MOCK_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }, [db]);

  // Listen to browser back / forward navigation
  useEffect(() => {
    const handlePopState = () => {
      if (isDmTayNamBoPathname(window.location.pathname)) {
        setRoute(parseDmRouteFromPathname(window.location.pathname));
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const pushToast = useCallback((message: string, type: DmToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((nextRoute: DmRouteState) => {
    const nextPath = buildDmRoutePath(nextRoute);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({ dmPortal: true, route: nextRoute }, '', nextPath);
    }
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const goHome = useCallback(() => navigate({ view: 'user-home' }), [navigate]);
  const goCategory = useCallback((slug: string) => navigate({ view: 'category-detail', slug }), [navigate]);
  const goAdminLogin = useCallback(() => navigate({ view: 'admin-login' }), [navigate]);
  const goAdmin = useCallback(
    (section: DmAdminSection = 'overview') => {
      if (!adminUser) {
        navigate({ view: 'admin-login' });
        return;
      }
      navigate({ view: 'admin', section });
    },
    [adminUser, navigate]
  );

  const appendLog = useCallback(
    (prev: DmMockDatabase, action: string, target: string, tone: 'info' | 'success' | 'warning' = 'info') => {
      const nextLog = {
        id: `log-${Date.now()}`,
        action,
        target,
        actor: adminUser?.fullName || 'Admin TNB (Demo)',
        timestamp: formatNowShort(),
        tone,
      };
      return [nextLog, ...prev.activityLogs].slice(0, 20);
    },
    [adminUser?.fullName]
  );

  const loginAdminMock = useCallback(
    (identifier: string, password: string, remember: boolean): { ok: boolean; error?: string } => {
      const cleanId = identifier.trim().toLowerCase();
      const validId =
        cleanId === PHASE1_DEMO_ADMIN_CREDENTIALS.email.toLowerCase() ||
        cleanId === PHASE1_DEMO_ADMIN_CREDENTIALS.username.toLowerCase();

      if (!cleanId || !password.trim()) {
        return { ok: false, error: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu quản trị.' };
      }

      if (!validId || password !== PHASE1_DEMO_ADMIN_CREDENTIALS.password) {
        return {
          ok: false,
          error: 'Sai tài khoản hoặc mật khẩu kiểm thử Giai đoạn 1. Vui lòng kiểm tra lại hoặc bấm "Điền nhanh".',
        };
      }

      const sessionUser: DmAdminUser = {
        id: 'admin-tnb-phase1',
        email: PHASE1_DEMO_ADMIN_CREDENTIALS.email,
        fullName: PHASE1_DEMO_ADMIN_CREDENTIALS.fullName,
        roleTitle: PHASE1_DEMO_ADMIN_CREDENTIALS.roleTitle,
        region: PHASE1_DEMO_ADMIN_CREDENTIALS.region,
        loggedInAt: new Date().toISOString(),
      };

      setAdminUser(sessionUser);
      if (remember) {
        try {
          window.localStorage.setItem(PHASE1_MOCK_ADMIN_SESSION_KEY, JSON.stringify(sessionUser));
        } catch {
          // Ignore storage error
        }
      }
      pushToast('Đăng nhập Quản trị (Chế độ mẫu GĐ 1) thành công!', 'success');
      navigate({ view: 'admin', section: 'overview' });
      return { ok: true };
    },
    [navigate, pushToast]
  );

  const logoutAdminMock = useCallback(() => {
    setAdminUser(null);
    try {
      window.localStorage.removeItem(PHASE1_MOCK_ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage error
    }
    pushToast('Đã đăng xuất khỏi khu vực Quản trị.', 'info');
    navigate({ view: 'admin-login' });
  }, [navigate, pushToast]);

  const resetMockData = useCallback(() => {
    const fresh = cloneInitialDmMockDb();
    setDb(fresh);
    try {
      window.localStorage.setItem(PHASE1_MOCK_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
    pushToast('Đã khôi phục toàn bộ dữ liệu mẫu mặc định (2 nhóm & 8 Card).', 'info');
  }, [pushToast]);

  // ---------- GROUPS CRUD ----------
  const saveGroup: DmPortalContextValue['saveGroup'] = useCallback(
    (payload) => {
      const nowIso = new Date().toISOString();
      setDb((prev) => {
        const exists = payload.id ? prev.groups.some((g) => g.id === payload.id) : false;
        const groups = exists
          ? prev.groups.map((g) =>
              g.id === payload.id ? { ...g, ...payload, updatedAt: nowIso } : g
            )
          : [
              ...prev.groups,
              {
                ...payload,
                id: `grp-${Date.now()}`,
                createdAt: nowIso,
                updatedAt: nowIso,
              },
            ];
        return {
          ...prev,
          groups: groups.sort((a, b) => a.orderNumber - b.orderNumber),
          activityLogs: appendLog(
            prev,
            exists ? 'Cập nhật nhóm danh mục' : 'Thêm nhóm danh mục mới',
            payload.title,
            'success'
          ),
        };
      });
      pushToast(payload.id ? 'Đã cập nhật nhóm danh mục.' : 'Đã thêm nhóm danh mục mới.', 'success');
    },
    [appendLog, pushToast]
  );

  const deleteGroup: DmPortalContextValue['deleteGroup'] = useCallback(
    (groupId) => {
      const linkedCards = db.categories.filter((c) => c.groupId === groupId);
      if (linkedCards.length > 0) {
        return {
          ok: false,
          message: `Nhóm đang chứa ${linkedCards.length} Card danh mục. Vui lòng chuyển hoặc xóa các Card trước.`,
        };
      }
      const target = db.groups.find((g) => g.id === groupId);
      setDb((prev) => ({
        ...prev,
        groups: prev.groups.filter((g) => g.id !== groupId),
        activityLogs: appendLog(prev, 'Xóa nhóm danh mục', target?.title || groupId, 'warning'),
      }));
      pushToast('Đã xóa nhóm danh mục khỏi dữ liệu mẫu.', 'info');
      return { ok: true };
    },
    [appendLog, db.categories, db.groups, pushToast]
  );

  const toggleGroupVisibility = useCallback(
    (groupId: string) => {
      setDb((prev) => {
        const target = prev.groups.find((g) => g.id === groupId);
        return {
          ...prev,
          groups: prev.groups.map((g) =>
            g.id === groupId ? { ...g, isVisible: !g.isVisible, updatedAt: new Date().toISOString() } : g
          ),
          activityLogs: appendLog(
            prev,
            target?.isVisible ? 'Tạm ẩn nhóm danh mục' : 'Hiển thị nhóm danh mục',
            target?.title || groupId,
            'info'
          ),
        };
      });
    },
    [appendLog]
  );

  const moveGroupOrder = useCallback((groupId: string, direction: 'up' | 'down') => {
    setDb((prev) => {
      const sorted = [...prev.groups].sort((a, b) => a.orderNumber - b.orderNumber);
      const idx = sorted.findIndex((g) => g.id === groupId);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const temp = sorted[idx].orderNumber;
      sorted[idx] = { ...sorted[idx], orderNumber: sorted[swapIdx].orderNumber };
      sorted[swapIdx] = { ...sorted[swapIdx], orderNumber: temp };
      return {
        ...prev,
        groups: sorted.sort((a, b) => a.orderNumber - b.orderNumber),
      };
    });
  }, []);

  // ---------- CATEGORIES CRUD ----------
  const saveCategory: DmPortalContextValue['saveCategory'] = useCallback(
    (payload) => {
      const nowIso = new Date().toISOString();
      setDb((prev) => {
        const exists = payload.id ? prev.categories.some((c) => c.id === payload.id) : false;
        const categories = exists
          ? prev.categories.map((c) =>
              c.id === payload.id ? { ...c, ...payload, updatedAt: nowIso } : c
            )
          : [
              ...prev.categories,
              {
                ...payload,
                id: `cat-${Date.now()}`,
                createdAt: nowIso,
                updatedAt: nowIso,
              },
            ];
        return {
          ...prev,
          categories,
          activityLogs: appendLog(
            prev,
            exists ? 'Cập nhật Card danh mục' : 'Tạo mới Card danh mục',
            payload.title,
            'success'
          ),
        };
      });
      pushToast(payload.id ? `Đã cập nhật Card "${payload.title}".` : `Đã tạo Card "${payload.title}".`, 'success');
    },
    [appendLog, pushToast]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      setDb((prev) => {
        const target = prev.categories.find((c) => c.id === categoryId);
        return {
          ...prev,
          categories: prev.categories.filter((c) => c.id !== categoryId),
          resources: prev.resources.filter((r) => r.categoryId !== categoryId),
          activityLogs: appendLog(prev, 'Xóa Card danh mục', target?.title || categoryId, 'warning'),
        };
      });
      pushToast('Đã xóa Card danh mục khỏi dữ liệu mẫu.', 'info');
    },
    [appendLog, pushToast]
  );

  const toggleCategoryVisibility = useCallback(
    (categoryId: string) => {
      setDb((prev) => {
        const target = prev.categories.find((c) => c.id === categoryId);
        return {
          ...prev,
          categories: prev.categories.map((c) =>
            c.id === categoryId ? { ...c, isVisible: !c.isVisible, updatedAt: new Date().toISOString() } : c
          ),
          activityLogs: appendLog(
            prev,
            target?.isVisible ? 'Ẩn Card trên trang User' : 'Hiển thị Card trên trang User',
            target?.title || categoryId,
            'info'
          ),
        };
      });
    },
    [appendLog]
  );

  // ---------- RESOURCES CRUD ----------
  const saveResource: DmPortalContextValue['saveResource'] = useCallback(
    (payload) => {
      const updatedDate = formatDateIsoShort();
      setDb((prev) => {
        const exists = payload.id ? prev.resources.some((r) => r.id === payload.id) : false;
        const resources = exists
          ? prev.resources.map((r) =>
              r.id === payload.id ? { ...r, ...payload, updatedAt: updatedDate } : r
            )
          : [
              {
                ...payload,
                id: `res-${Date.now()}`,
                usageCount: payload.usageCount ?? 1,
                updatedAt: updatedDate,
              },
              ...prev.resources,
            ];
        return {
          ...prev,
          resources,
          activityLogs: appendLog(
            prev,
            exists ? 'Chỉnh sửa tài liệu/tool' : 'Thêm tài liệu/tool mới',
            `${payload.code} – ${payload.title}`,
            'success'
          ),
        };
      });
      pushToast(payload.id ? 'Đã cập nhật tài liệu.' : 'Đã thêm tài liệu mới vào danh mục.', 'success');
    },
    [appendLog, pushToast]
  );

  const deleteResource = useCallback(
    (resourceId: string) => {
      setDb((prev) => {
        const target = prev.resources.find((r) => r.id === resourceId);
        return {
          ...prev,
          resources: prev.resources.filter((r) => r.id !== resourceId),
          activityLogs: appendLog(prev, 'Xóa tài liệu/tool', target?.title || resourceId, 'warning'),
        };
      });
      pushToast('Đã xóa mục tài liệu khỏi dữ liệu mẫu.', 'info');
    },
    [appendLog, pushToast]
  );

  const toggleResourcePin = useCallback((resourceId: string) => {
    setDb((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === resourceId ? { ...r, isPinned: !r.isPinned } : r
      ),
    }));
  }, []);

  const incrementResourceUsage = useCallback((resourceId: string) => {
    setDb((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === resourceId ? { ...r, usageCount: r.usageCount + 1 } : r
      ),
    }));
  }, []);

  // ---------- INBOX TICKETS ----------
  const submitInboxTicket: DmPortalContextValue['submitInboxTicket'] = useCallback(
    (payload) => {
      const nextNum = db.tickets.length + 42;
      const newTicket: DmInboxTicket = {
        id: `tkt-${Date.now()}`,
        ticketCode: `TNB-2025-0${nextNum}`,
        senderName: payload.senderName.trim(),
        employeeCode: payload.employeeCode.trim(),
        storeName: payload.storeName.trim(),
        province: payload.province,
        topic: payload.topic,
        subject: payload.subject.trim(),
        content: payload.content.trim(),
        priority: payload.priority,
        status: 'new',
        createdAt: new Date().toISOString(),
        slaDeadlineLabel: 'Còn 48 giờ (SLA 48h)',
      };
      setDb((prev) => ({
        ...prev,
        tickets: [newTicket, ...prev.tickets],
        activityLogs: appendLog(
          prev,
          'Tiếp nhận phiếu Hộp thư TNB mới',
          `${newTicket.ticketCode} – ${newTicket.storeName}`,
          'warning'
        ),
      }));
      pushToast(`Đã gửi yêu cầu thành công! Mã phiếu: ${newTicket.ticketCode} (Lưu cục bộ GĐ 1).`, 'success');
      return newTicket;
    },
    [appendLog, db.tickets.length, pushToast]
  );

  const updateInboxTicket: DmPortalContextValue['updateInboxTicket'] = useCallback(
    (ticketId, updates) => {
      setDb((prev) => {
        const target = prev.tickets.find((t) => t.id === ticketId);
        return {
          ...prev,
          tickets: prev.tickets.map((t) => {
            if (t.id !== ticketId) return t;
            const nextStatus = updates.status ?? t.status;
            return {
              ...t,
              status: nextStatus,
              adminReply: updates.adminReply !== undefined ? updates.adminReply : t.adminReply,
              repliedAt: updates.adminReply !== undefined ? new Date().toISOString() : t.repliedAt,
              repliedBy: updates.adminReply !== undefined ? (adminUser?.fullName || 'Admin Tây Nam Bộ') : t.repliedBy,
              slaDeadlineLabel:
                nextStatus === 'resolved' ? 'Đã giải đáp đúng hạn 48h' : t.slaDeadlineLabel,
            };
          }),
          activityLogs: appendLog(
            prev,
            'Cập nhật xử lý Hộp thư TNB',
            target?.ticketCode || ticketId,
            'success'
          ),
        };
      });
      pushToast('Đã lưu trạng thái & phản hồi phiếu hỗ trợ.', 'success');
    },
    [adminUser?.fullName, appendLog, pushToast]
  );

  // ---------- SETTINGS ----------
  const updateSettings = useCallback(
    (updates: Partial<DmPortalSettings>) => {
      setDb((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
        activityLogs: appendLog(prev, 'Cập nhật cấu hình giao diện User', 'Cài đặt hệ thống', 'info'),
      }));
      pushToast('Đã lưu cấu hình hiển thị trang User (Giai đoạn 1).', 'success');
    },
    [appendLog, pushToast]
  );

  const value = useMemo<DmPortalContextValue>(
    () => ({
      db,
      route,
      adminUser,
      toasts,
      navigate,
      goHome,
      goCategory,
      goAdminLogin,
      goAdmin,
      pushToast,
      dismissToast,
      loginAdminMock,
      logoutAdminMock,
      resetMockData,
      saveGroup,
      deleteGroup,
      toggleGroupVisibility,
      moveGroupOrder,
      saveCategory,
      deleteCategory,
      toggleCategoryVisibility,
      saveResource,
      deleteResource,
      toggleResourcePin,
      incrementResourceUsage,
      submitInboxTicket,
      updateInboxTicket,
      updateSettings,
    }),
    [
      db,
      route,
      adminUser,
      toasts,
      navigate,
      goHome,
      goCategory,
      goAdminLogin,
      goAdmin,
      pushToast,
      dismissToast,
      loginAdminMock,
      logoutAdminMock,
      resetMockData,
      saveGroup,
      deleteGroup,
      toggleGroupVisibility,
      moveGroupOrder,
      saveCategory,
      deleteCategory,
      toggleCategoryVisibility,
      saveResource,
      deleteResource,
      toggleResourcePin,
      incrementResourceUsage,
      submitInboxTicket,
      updateInboxTicket,
      updateSettings,
    ]
  );

  return <DmPortalContext.Provider value={value}>{children}</DmPortalContext.Provider>;
};

export function useDmPortal(): DmPortalContextValue {
  const ctx = useContext(DmPortalContext);
  if (!ctx) {
    throw new Error('useDmPortal must be used inside DmPortalProvider');
  }
  return ctx;
}
