import { useCallback, useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adminUsersApi } from '@/lib/admin-api';
import { formatDate as formatShortDate } from '@/lib/format';
import { getErrorMessage } from '@/types';
import type { UserProfile } from '@/types';
import {
  AlertCircle,
  Award,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import UserDetailPanel from './users/UserDetailPanel';
import { getActiveSubscription, getUserAvatar, getUserDisplayName, roleLabel } from './users/userHelpers';
import UserModals from './users/UserModals';
import './UsersPage.css';

export default function UsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userDetailLoading, setUserDetailLoading] = useState(false);

  const [coinModal, setCoinModal] = useState({ open: false, userId: '', userName: '' });
  const [coinAmount, setCoinAmount] = useState(0);
  const [coinDescription, setCoinDescription] = useState('');
  const [coinProcessing, setCoinProcessing] = useState(false);

  const [subModal, setSubModal] = useState({ open: false, userId: '', userName: '' });
  const [planType, setPlanType] = useState('monthly');
  const [subAction, setSubAction] = useState<'activate' | 'cancel'>('activate');
  const [subProcessing, setSubProcessing] = useState(false);

  const [teacherOpen, setTeacherOpen] = useState(false);
  const [teacherForm, setTeacherForm] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
  });
  const [teacherBusy, setTeacherBusy] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminUsersApi.list({
        page,
        limit: 20,
        search: appliedSearch || undefined,
      });
      if (response.success) {
        setUsers(response.data || []);
        if (response.pagination) setTotalPages(response.pagination.total_pages);
      } else {
        setError(response.error || 'Foydalanuvchilarni yuklashda xatolik');
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Foydalanuvchilarni yuklashda xatolik');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const handleSearch = () => {
    setPage(1);
    setAppliedSearch(search);
  };

  const handleUserClick = async (user: UserProfile) => {
    try {
      setUserDetailLoading(true);
      const response = await adminUsersApi.getById(user.id);
      if (response.success) setSelectedUser(response.data);
    } catch {
      toast.error("Foydalanuvchi ma'lumotlarini yuklashda xatolik");
    } finally {
      setUserDetailLoading(false);
    }
  };

  const handleOpenCoinModal = (user: UserProfile) => {
    setCoinModal({ open: true, userId: user.id, userName: getUserDisplayName(user) });
    setCoinAmount(0);
    setCoinDescription('');
  };

  const handleCoinSubmit = async () => {
    if (coinAmount === 0) {
      toast.error('Miqdorni kiriting');
      return;
    }
    try {
      setCoinProcessing(true);
      const response = await adminUsersApi.adjustCoins(coinModal.userId, coinAmount, coinDescription);
      if (response.success) {
        toast.success(`${coinAmount > 0 ? "Qo'shildi" : 'Ayirildi'}! Yangi balans: ${response.data.new_balance}`);
        setCoinModal({ open: false, userId: '', userName: '' });
        void fetchUsers();
        if (selectedUser?.id === coinModal.userId) void handleUserClick(selectedUser);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCoinProcessing(false);
    }
  };

  const handleOpenSubModal = (user: UserProfile, action: 'activate' | 'cancel') => {
    setSubModal({ open: true, userId: user.id, userName: getUserDisplayName(user) });
    setSubAction(action);
    setPlanType('monthly');
  };

  const handleSubSubmit = async () => {
    try {
      setSubProcessing(true);
      const status = subAction === 'activate' ? 'active' : 'cancelled';
      const response = await adminUsersApi.toggleSubscription(subModal.userId, planType, status);
      if (response.success) {
        toast.success(`Obuna ${subAction === 'activate' ? 'faollashtirildi' : 'bekor qilindi'}`);
        setSubModal({ open: false, userId: '', userName: '' });
        void fetchUsers();
        if (selectedUser?.id === subModal.userId) void handleUserClick(selectedUser);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubProcessing(false);
    }
  };

  const handleRoleChange = async (user: UserProfile, role: 'user' | 'teacher' | 'admin') => {
    const res = await adminUsersApi.setRole(user.id, role);
    if (res.success) {
      toast.success(`Rol o'zgartirildi: ${roleLabel(role)}`);
      setSelectedUser({ ...user, role });
      void fetchUsers();
    } else {
      toast.error(res.error || "Rolni o'zgartirib bo'lmadi");
    }
  };

  const handleCreateTeacher = async () => {
    setTeacherBusy(true);
    const res = await adminUsersApi.createTeacher(teacherForm);
    setTeacherBusy(false);
    if (res.success) {
      toast.success("O'qituvchi yaratildi. U teacher panelga shu email va parol bilan kiradi.");
      setTeacherOpen(false);
      setTeacherForm({ email: '', password: '', first_name: '', last_name: '' });
      void fetchUsers();
    } else {
      toast.error(res.error || "Yaratib bo'lmadi");
    }
  };

  return (
    <div className="users-page">
      <div className="page-title-section">
        <div className="page-title-content">
          <Users className="page-title-icon" />
          <div>
            <h1 className="page-title">Foydalanuvchilar</h1>
            <p className="page-subtitle">Barcha foydalanuvchilarni boshqarish</p>
          </div>
        </div>
        <Button onClick={() => setTeacherOpen(true)}>
          <Plus size={16} /> O&apos;qituvchi qo&apos;shish
        </Button>
      </div>

      <div className="users-layout">
        <div className="users-list-section">
          <div className="search-bar">
            <Search size={18} />
            <Input
              placeholder="Ism, username bo'yicha qidirish..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button variant="default" size="sm" onClick={handleSearch}>
              Qidirish
            </Button>
          </div>

          <Card>
            {loading ? (
              <div className="loading-state">
                <Loader2 className="animate-spin" size={32} />
                <p>Yuklanmoqda...</p>
              </div>
            ) : error ? (
              <div className="page-error-state">
                <AlertCircle size={40} />
                <h2>Yuklab bo&apos;lmadi</h2>
                <p>{error}</p>
                <button className="retry-btn" onClick={() => void fetchUsers()}>
                  <RefreshCw size={16} /> Qayta urinish
                </button>
              </div>
            ) : users.length === 0 ? (
              <div className="empty-state">
                <Users size={48} />
                <p>Foydalanuvchilar topilmadi</p>
              </div>
            ) : (
              <div className="users-table">
                <div className="users-header">
                  <span>Foydalanuvchi</span>
                  <span>Roli</span>
                  <span>Coinlar</span>
                  <span>Obuna</span>
                  <span>Sana</span>
                  <span>Amallar</span>
                </div>
                {users.map((user) => (
                  <div key={user.id} className="user-row" onClick={() => void handleUserClick(user)}>
                    <div className="user-info">
                      <div className="user-avatar">{getUserAvatar(user)}</div>
                      <div>
                        <strong>{getUserDisplayName(user)}</strong>
                        <span className="user-email">{user.username}</span>
                      </div>
                    </div>
                    <div>
                      <span className={`role-badge role-${user.role}`}>{roleLabel(user.role)}</span>
                    </div>
                    <div>
                      <span className="coin-balance">{user.user_coins?.balance || 0}</span>
                    </div>
                    <div>
                      {getActiveSubscription(user) ? (
                        <span className="sub-badge active">Aktiv</span>
                      ) : (
                        <span className="sub-badge inactive">Yo&apos;q</span>
                      )}
                    </div>
                    <div className="user-date">{formatShortDate(user.created_at, true)}</div>
                    <div className="user-actions" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenCoinModal(user)}
                        title="Coin boshqarish"
                      >
                        <Award size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          handleOpenSubModal(user, getActiveSubscription(user) ? 'cancel' : 'activate')
                        }
                        title={getActiveSubscription(user) ? 'Obunani bekor qilish' : 'Obuna yoqish'}
                      >
                        <Crown size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => void handleUserClick(user)}
                        title="Batafsil"
                      >
                        <Eye size={16} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {totalPages > 1 && (
            <div className="pagination">
              <Button variant="ghost" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                <ChevronLeft size={16} /> Oldingi
              </Button>
              <span>
                {page} / {totalPages}
              </span>
              <Button
                variant="ghost"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Keyingi <ChevronRight size={16} />
              </Button>
            </div>
          )}
        </div>

        <UserDetailPanel
          selectedUser={selectedUser}
          loading={userDetailLoading}
          onRoleChange={(user, role) => void handleRoleChange(user, role)}
          onOpenCoinModal={handleOpenCoinModal}
          onOpenSubModal={handleOpenSubModal}
        />
      </div>

      <UserModals
        teacherOpen={teacherOpen}
        teacherForm={teacherForm}
        teacherBusy={teacherBusy}
        onTeacherClose={() => setTeacherOpen(false)}
        onTeacherChange={setTeacherForm}
        onTeacherSubmit={() => void handleCreateTeacher()}
        coinModal={coinModal}
        coinAmount={coinAmount}
        coinDescription={coinDescription}
        coinProcessing={coinProcessing}
        onCoinClose={() => setCoinModal({ open: false, userId: '', userName: '' })}
        onCoinAmountChange={setCoinAmount}
        onCoinDescChange={setCoinDescription}
        onCoinSubmit={() => void handleCoinSubmit()}
        subModal={subModal}
        subAction={subAction}
        planType={planType}
        subProcessing={subProcessing}
        onSubClose={() => setSubModal({ open: false, userId: '', userName: '' })}
        onPlanTypeChange={setPlanType}
        onSubSubmit={() => void handleSubSubmit()}
      />
    </div>
  );
}
