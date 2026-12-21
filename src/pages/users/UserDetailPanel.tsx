import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate as formatShortDate } from '@/lib/format';
import type { UserProfile } from '@/types';
import { Award, Calendar, Crown, Loader2, Minus, Plus, Star, Target, Users } from 'lucide-react';

import { getActiveSubscription, getUserAvatar, getUserDisplayName, roleLabel } from './userHelpers';

interface UserDetailPanelProps {
  selectedUser: UserProfile | null;
  loading: boolean;
  onRoleChange: (user: UserProfile, role: 'user' | 'teacher' | 'admin') => void;
  onOpenCoinModal: (user: UserProfile) => void;
  onOpenSubModal: (user: UserProfile, action: 'activate' | 'cancel') => void;
}

export default function UserDetailPanel({
  selectedUser,
  loading,
  onRoleChange,
  onOpenCoinModal,
  onOpenSubModal,
}: UserDetailPanelProps) {
  const formatDate = (date?: string) => formatShortDate(date, true);

  return (
    <div className="user-detail-section">
      <Card className="user-detail-card">
        {!selectedUser ? (
          <div className="detail-empty">
            <Users size={48} />
            <p>Foydalanuvchini tanlang</p>
            <span>Batafsil ma&apos;lumot uchun ro&apos;yxatdan birini tanlang</span>
          </div>
        ) : loading ? (
          <div className="loading-state">
            <Loader2 className="animate-spin" size={24} />
          </div>
        ) : (
          <>
            <div className="detail-header">
              <div className="detail-avatar">{getUserAvatar(selectedUser)}</div>
              <div>
                <h3>{getUserDisplayName(selectedUser)}</h3>
                <p>@{selectedUser.username}</p>
                <span className={`role-badge role-${selectedUser.role}`}>
                  {roleLabel(selectedUser.role)}
                </span>
                <div style={{ marginTop: 8 }}>
                  <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Rol</label>
                  <select
                    className="role-select"
                    value={selectedUser.role === 'super_admin' ? 'admin' : selectedUser.role}
                    onChange={(e) =>
                      onRoleChange(selectedUser, e.target.value as 'user' | 'teacher' | 'admin')
                    }
                  >
                    <option value="user">User</option>
                    <option value="teacher">O&apos;qituvchi</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                {selectedUser.is_vip && (
                  <span className="vip-badge">
                    <Star size={12} /> VIP
                  </span>
                )}
              </div>
            </div>

            <div className="detail-stats">
              <div className="detail-stat">
                <Award size={18} className="stat-icon" />
                <div>
                  <span className="stat-label">Coin balansi</span>
                  <strong>{selectedUser.user_coins?.balance || 0}</strong>
                </div>
              </div>
              <div className="detail-stat">
                <Target size={18} className="stat-icon" />
                <div>
                  <span className="stat-label">Target Score</span>
                  <strong>{selectedUser.target_score || '—'}</strong>
                </div>
              </div>
              <div className="detail-stat">
                <Calendar size={18} className="stat-icon" />
                <div>
                  <span className="stat-label">Target sana</span>
                  <strong>{formatDate(selectedUser.target_date)}</strong>
                </div>
              </div>
            </div>

            {selectedUser.bio && (
              <div className="detail-section">
                <h4>Bio</h4>
                <p className="user-bio">{selectedUser.bio}</p>
              </div>
            )}

            {selectedUser.vip_expires_at && (
              <div className="detail-section">
                <h4>VIP ma&apos;lumotlari</h4>
                <p>VIP tugash sanasi: {formatDate(selectedUser.vip_expires_at)}</p>
              </div>
            )}

            <div className="detail-section">
              <h4>Amallar</h4>
              <div className="detail-actions">
                <Button onClick={() => onOpenCoinModal(selectedUser)}>
                  <Plus size={16} /> Coin qo&apos;shish
                </Button>
                <Button variant="outline" onClick={() => onOpenCoinModal(selectedUser)}>
                  <Minus size={16} /> Coin ayirish
                </Button>
                <Button
                  variant={getActiveSubscription(selectedUser) ? 'destructive' : 'default'}
                  onClick={() =>
                    onOpenSubModal(
                      selectedUser,
                      getActiveSubscription(selectedUser) ? 'cancel' : 'activate',
                    )
                  }
                >
                  <Crown size={16} />
                  {getActiveSubscription(selectedUser) ? 'Obunani bekor qilish' : 'Obuna yoqish'}
                </Button>
              </div>
            </div>

            {selectedUser.user_subscriptions && selectedUser.user_subscriptions.length > 0 && (
              <div className="detail-section">
                <h4>Obuna tarixi</h4>
                {selectedUser.user_subscriptions.map((sub) => (
                  <div key={sub.id} className="subscription-item">
                    <span className={`sub-status status-${sub.status}`}>{sub.status}</span>
                    <span className="plan-name">{sub.plan_type}</span>
                    <span className="sub-date">{formatDate(sub.started_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
