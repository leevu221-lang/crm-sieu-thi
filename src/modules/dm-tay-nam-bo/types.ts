// ============================================================================
// DM TÂY NAM BỘ (AdminTNB.com) — PHASE 1 UI TYPES
// Tách biệt hoàn toàn khỏi hệ thống dữ liệu production CRM & Firebase.
// ============================================================================

export type DmIllustrationKey =
  | 'pop-up'
  | 'sticker'
  | 'ho-tro'
  | 'trang-tri'
  | 'van-hanh'
  | 'hinh-anh'
  | 'hop-thu-tnb'
  | 'trien-khai';

export type DmResourceType =
  | 'tool'
  | 'file'
  | 'guide'
  | 'link'
  | 'announcement';

export type DmResourceStatus = 'published' | 'draft' | 'hidden';

export type DmTicketStatus = 'new' | 'in_progress' | 'resolved';

export type DmTicketPriority = 'normal' | 'high' | 'urgent';

export interface DmCategoryGroup {
  id: string;
  code: string;
  orderNumber: number;
  title: string;
  description: string;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DmCategoryCard {
  id: string;
  groupId: string;
  slug: string;
  title: string;
  descriptionLine1: string;
  descriptionLine2: string;
  summary: string;
  primaryColor: string;
  capColor: string;
  illustrationKey: DmIllustrationKey;
  order: number;
  isVisible: boolean;
  isDefault: boolean;
  badgeText?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DmResourceItem {
  id: string;
  categoryId: string;
  code: string;
  title: string;
  description: string;
  detailContent: string;
  type: DmResourceType;
  url: string;
  fileFormat?: string;
  fileSize?: string;
  tags: string[];
  badge?: 'MỚI' | 'HOT' | 'QUAN TRỌNG' | 'CẬP NHẬT';
  isPinned: boolean;
  status: DmResourceStatus;
  usageCount: number;
  author: string;
  updatedAt: string;
}

export interface DmInboxTicket {
  id: string;
  ticketCode: string;
  senderName: string;
  employeeCode: string;
  storeName: string;
  province: string;
  topic: string;
  subject: string;
  content: string;
  priority: DmTicketPriority;
  status: DmTicketStatus;
  createdAt: string;
  slaDeadlineLabel: string;
  adminReply?: string;
  repliedAt?: string;
  repliedBy?: string;
}

export interface DmPortalSettings {
  brandName: string;
  headerSubtitle: string;
  regionHighlight: string;
  footerCopyright: string;
  showQuickSearch: boolean;
  showGroupDivider: boolean;
  desktopColumns: 4 | 3;
  announcementBanner: string;
  showAnnouncementBanner: boolean;
}

export interface DmAdminUser {
  id: string;
  email: string;
  fullName: string;
  roleTitle: string;
  region: string;
  loggedInAt: string;
}

export interface DmActivityLog {
  id: string;
  action: string;
  target: string;
  actor: string;
  timestamp: string;
  tone: 'info' | 'success' | 'warning';
}

export interface DmMockDatabase {
  schemaVersion: string;
  dataSourceTag: 'PHASE_1_LOCAL_MOCK_ONLY';
  groups: DmCategoryGroup[];
  categories: DmCategoryCard[];
  resources: DmResourceItem[];
  tickets: DmInboxTicket[];
  settings: DmPortalSettings;
  activityLogs: DmActivityLog[];
}

export type DmAdminSection =
  | 'overview'
  | 'groups'
  | 'categories'
  | 'resources'
  | 'inbox'
  | 'settings';

export type DmRouteState =
  | { view: 'user-home' }
  | { view: 'category-detail'; slug: string }
  | { view: 'admin-login' }
  | { view: 'admin'; section: DmAdminSection };

export interface DmToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
