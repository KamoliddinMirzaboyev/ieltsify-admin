import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Mail, Lock, Save, ShieldCheck, CalendarDays, Clock, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContextBase';
import { apiClient } from '@/lib/api';
import { formatDate, formatDateTime } from '@/lib/format';
import './ProfilePage.css';

interface ProfileInfo {
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  date_joined?: string;
  last_login?: string;
}

type Notice = { type: 'success' | 'error'; text: string } | null;

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrator',
  super_admin: 'Super administrator',
  teacher: "O'qituvchi",
  user: 'Foydalanuvchi',
};

export default function ProfilePage() {
  const { user } = useAuth();
  const [info, setInfo] = useState<ProfileInfo | null>(null);
  const [names, setNames] = useState({ first_name: '', last_name: '' });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [profileNotice, setProfileNotice] = useState<Notice>(null);
  const [pwNotice, setPwNotice] = useState<Notice>(null);

  useEffect(() => {
    apiClient
      .get<{ data?: { user_info?: ProfileInfo } }>('/accounts/profile/')
      .then((res) => {
        const u = res?.data?.user_info ?? {};
        setInfo(u);
        setNames({ first_name: u.first_name ?? '', last_name: u.last_name ?? '' });
      })
      .catch(() => setInfo({ email: user?.email, username: user?.username, role: user?.role }));
  }, [user]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      await apiClient.patch('/accounts/profile/', names);
      setInfo((prev) => ({ ...prev, ...names }));
      setProfileNotice({ type: 'success', text: "Ma'lumotlar saqlandi" });
    } catch (err) {
      setProfileNotice({ type: 'error', text: err instanceof Error ? err.message : 'Saqlab bo\'lmadi' });
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwNotice(null);
    if (pw.next.length < 8) {
      setPwNotice({ type: 'error', text: "Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak" });
      return;
    }
    if (pw.next !== pw.confirm) {
      setPwNotice({ type: 'error', text: 'Yangi parollar bir xil emas' });
      return;
    }
    setSavingPw(true);
    try {
      await apiClient.post('/accounts/change-password/', {
        current_password: pw.current,
        new_password: pw.next,
        new_password_confirm: pw.confirm,
      });
      setPw({ current: '', next: '', confirm: '' });
      setPwNotice({ type: 'success', text: "Parol o'zgartirildi" });
    } catch (err) {
      setPwNotice({ type: 'error', text: err instanceof Error ? err.message : "Parolni o'zgartirib bo'lmadi" });
    } finally {
      setSavingPw(false);
    }
  };

  const fullName = [info?.first_name, info?.last_name].filter(Boolean).join(' ') || user?.name || 'Admin';

  return (
    <div className="profile-page">
      <div className="profile-hero card">
        <div className="profile-avatar">{fullName.charAt(0).toUpperCase()}</div>
        <div className="profile-hero-text">
          <h1>{fullName}</h1>
          <p>{info?.email ?? user?.email}</p>
        </div>
        <span className="pill pill-success profile-role">{ROLE_LABELS[info?.role ?? user?.role ?? ''] ?? 'Administrator'}</span>
      </div>

      <div className="profile-grid">
        <Card className="profile-card">
          <CardHeader>
            <CardTitle>Shaxsiy ma'lumotlar</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="profile-form">
              <div className="form-row">
                <div className="form-field">
                  <Label htmlFor="first_name">Ism</Label>
                  <Input id="first_name" value={names.first_name}
                    onChange={(e) => setNames({ ...names, first_name: e.target.value })} />
                </div>
                <div className="form-field">
                  <Label htmlFor="last_name">Familiya</Label>
                  <Input id="last_name" value={names.last_name}
                    onChange={(e) => setNames({ ...names, last_name: e.target.value })} />
                </div>
              </div>
              <div className="form-field">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={info?.email ?? user?.email ?? ''} disabled />
                <span className="field-hint">Emailni o'zgartirib bo'lmaydi</span>
              </div>
              {profileNotice && <div className={`notice ${profileNotice.type}`}>{profileNotice.text}</div>}
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? <Loader2 className="spin" /> : <Save />}
                Saqlash
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="profile-card">
          <CardHeader>
            <CardTitle>Parolni o'zgartirish</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={changePassword} className="profile-form">
              <div className="form-field">
                <Label htmlFor="current">Joriy parol</Label>
                <Input id="current" type="password" autoComplete="current-password" value={pw.current}
                  onChange={(e) => setPw({ ...pw, current: e.target.value })} required />
              </div>
              <div className="form-field">
                <Label htmlFor="next">Yangi parol</Label>
                <Input id="next" type="password" autoComplete="new-password" value={pw.next}
                  onChange={(e) => setPw({ ...pw, next: e.target.value })} required />
              </div>
              <div className="form-field">
                <Label htmlFor="confirm">Yangi parolni takrorlang</Label>
                <Input id="confirm" type="password" autoComplete="new-password" value={pw.confirm}
                  onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
              </div>
              {pwNotice && <div className={`notice ${pwNotice.type}`}>{pwNotice.text}</div>}
              <Button type="submit" disabled={savingPw}>
                {savingPw ? <Loader2 className="spin" /> : <Lock />}
                Parolni yangilash
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="profile-card profile-info-card">
          <CardHeader>
            <CardTitle>Hisob ma'lumotlari</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="info-list">
              <div className="info-item">
                <User className="info-icon" />
                <div>
                  <div className="info-label">Foydalanuvchi nomi</div>
                  <div className="info-value">{info?.username ?? user?.username ?? '—'}</div>
                </div>
              </div>
              <div className="info-item">
                <Mail className="info-icon" />
                <div>
                  <div className="info-label">Email</div>
                  <div className="info-value">{info?.email ?? user?.email ?? '—'}</div>
                </div>
              </div>
              <div className="info-item">
                <ShieldCheck className="info-icon" />
                <div>
                  <div className="info-label">Rol</div>
                  <div className="info-value">{ROLE_LABELS[info?.role ?? user?.role ?? ''] ?? '—'}</div>
                </div>
              </div>
              <div className="info-item">
                <CalendarDays className="info-icon" />
                <div>
                  <div className="info-label">Ro'yxatdan o'tgan</div>
                  <div className="info-value">{formatDate(info?.date_joined)}</div>
                </div>
              </div>
              <div className="info-item">
                <Clock className="info-icon" />
                <div>
                  <div className="info-label">Oxirgi kirish</div>
                  <div className="info-value">{formatDateTime(info?.last_login)}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
