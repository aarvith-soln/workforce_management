export enum UserRole {
  SITE_MANAGER = 'site_manager',
  SUPERVISOR = 'supervisor',
  ADMIN = 'admin',
}

export interface SitePermissionFlags {
  canViewLeave: boolean;
  canApproveLeave: boolean;
  canRejectLeave: boolean;
  canRequestCorrection: boolean;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  assignedSiteIds: string[];
  activeSiteId: string | null;
  activeSiteName?: string;
  permissions: SitePermissionFlags;
  avatarUrl?: string;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
}
