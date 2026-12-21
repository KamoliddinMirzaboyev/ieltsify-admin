import type { UserProfile } from '@/types';

export function getUserDisplayName(user: UserProfile): string {
  return [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || "Noma'lum";
}

export function getUserAvatar(user: UserProfile): string {
  return getUserDisplayName(user).charAt(0).toUpperCase();
}

export function roleLabel(role: string): string {
  if (role === 'admin') return 'Admin';
  if (role === 'super_admin') return 'Super Admin';
  if (role === 'teacher') return "O'qituvchi";
  return 'User';
}

export function getActiveSubscription(user: UserProfile) {
  return user.user_subscriptions?.find((s) => s.status === 'active');
}
