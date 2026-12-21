import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

interface UserModalsProps {
  teacherOpen: boolean;
  teacherForm: { email: string; password: string; first_name: string; last_name: string };
  teacherBusy: boolean;
  onTeacherClose: () => void;
  onTeacherChange: (next: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) => void;
  onTeacherSubmit: () => void;

  coinModal: { open: boolean; userId: string; userName: string };
  coinAmount: number;
  coinDescription: string;
  coinProcessing: boolean;
  onCoinClose: () => void;
  onCoinAmountChange: (v: number) => void;
  onCoinDescChange: (v: string) => void;
  onCoinSubmit: () => void;

  subModal: { open: boolean; userId: string; userName: string };
  subAction: 'activate' | 'cancel';
  planType: string;
  subProcessing: boolean;
  onSubClose: () => void;
  onPlanTypeChange: (v: string) => void;
  onSubSubmit: () => void;
}

export default function UserModals({
  teacherOpen,
  teacherForm,
  teacherBusy,
  onTeacherClose,
  onTeacherChange,
  onTeacherSubmit,
  coinModal,
  coinAmount,
  coinDescription,
  coinProcessing,
  onCoinClose,
  onCoinAmountChange,
  onCoinDescChange,
  onCoinSubmit,
  subModal,
  subAction,
  planType,
  subProcessing,
  onSubClose,
  onPlanTypeChange,
  onSubSubmit,
}: UserModalsProps) {
  return (
    <>
      {teacherOpen && (
        <div className="modal-overlay" onClick={onTeacherClose}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Yangi o&apos;qituvchi</h3>
            <div className="form-field">
              <label>Email</label>
              <Input
                type="email"
                value={teacherForm.email}
                onChange={(e) => onTeacherChange({ ...teacherForm, email: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Parol (kamida 8 belgi)</label>
              <Input
                type="password"
                value={teacherForm.password}
                onChange={(e) => onTeacherChange({ ...teacherForm, password: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Ism</label>
              <Input
                value={teacherForm.first_name}
                onChange={(e) => onTeacherChange({ ...teacherForm, first_name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Familiya</label>
              <Input
                value={teacherForm.last_name}
                onChange={(e) => onTeacherChange({ ...teacherForm, last_name: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <Button variant="ghost" onClick={onTeacherClose}>
                Bekor qilish
              </Button>
              <Button
                onClick={onTeacherSubmit}
                disabled={teacherBusy || !teacherForm.email || teacherForm.password.length < 8}
              >
                {teacherBusy ? <Loader2 className="animate-spin" size={16} /> : null} Yaratish
              </Button>
            </div>
          </div>
        </div>
      )}

      {coinModal.open && (
        <div className="modal-overlay" onClick={onCoinClose}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Coin boshqarish</h3>
            <p>
              Foydalanuvchi: <strong>{coinModal.userName}</strong>
            </p>
            <div className="form-field">
              <label>Miqdor (+ qo&apos;shish, - ayirish)</label>
              <Input
                type="number"
                value={coinAmount}
                onChange={(e) => onCoinAmountChange(parseInt(e.target.value, 10) || 0)}
                placeholder="Masalan: 100 yoki -50"
              />
            </div>
            <div className="form-field">
              <label>Izoh (ixtiyoriy)</label>
              <textarea
                className="modal-textarea"
                value={coinDescription}
                onChange={(e) => onCoinDescChange(e.target.value)}
                placeholder="Nima sababdan..."
                rows={2}
              />
            </div>
            <div className="modal-actions">
              <Button variant="ghost" onClick={onCoinClose}>
                Bekor qilish
              </Button>
              <Button onClick={onCoinSubmit} disabled={coinProcessing}>
                {coinProcessing ? <Loader2 className="animate-spin" size={16} /> : null}
                {coinAmount > 0 ? "Qo'shish" : 'Ayirish'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {subModal.open && (
        <div className="modal-overlay" onClick={onSubClose}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{subAction === 'activate' ? 'Obuna faollashtirish' : 'Obunani bekor qilish'}</h3>
            <p>
              Foydalanuvchi: <strong>{subModal.userName}</strong>
            </p>
            {subAction === 'activate' && (
              <div className="form-field">
                <label>Plan turi</label>
                <select
                  className="modal-select"
                  value={planType}
                  onChange={(e) => onPlanTypeChange(e.target.value)}
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                  <option value="lifetime">Lifetime</option>
                  <option value="trial">Trial</option>
                </select>
              </div>
            )}
            {subAction === 'cancel' && (
              <p className="warning-text">Bu amalni qaytarib bo&apos;lmaydi. Obuna bekor qilinadi.</p>
            )}
            <div className="modal-actions">
              <Button variant="ghost" onClick={onSubClose}>
                Bekor qilish
              </Button>
              <Button
                variant={subAction === 'cancel' ? 'destructive' : 'default'}
                onClick={onSubSubmit}
                disabled={subProcessing}
              >
                {subProcessing ? <Loader2 className="animate-spin" size={16} /> : null}
                {subAction === 'activate' ? 'Faollashtirish' : 'Bekor qilish'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
