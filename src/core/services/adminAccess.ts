import type { UserSession } from '../models/auth';
import { appConfig, isAdminUserName } from '../config/env';

export function isSafeLocalReturnUrl(url: string | null | undefined): url is string {
  if (!url) {
    return false;
  }
  return url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/\\');
}

export function canAccessAdmin(session: UserSession | null | undefined): boolean {
  if (!session) {
    return false;
  }
  const role = typeof session.role === 'string' ? session.role.trim() : '';
  if (role.length > 0) {
    return role === 'Admin';
  }
  return isAdminUserName(session.userName, appConfig.adminUsernames);
}

export function resolvePostLoginTarget(
  session: UserSession | null | undefined,
  returnUrl: string | null | undefined
): string {
  if (canAccessAdmin(session)) {
    if (isSafeLocalReturnUrl(returnUrl) && returnUrl.startsWith('/admin')) {
      return returnUrl;
    }
    return '/admin/dashboard';
  }
  return isSafeLocalReturnUrl(returnUrl) ? returnUrl : '/panel';
}
