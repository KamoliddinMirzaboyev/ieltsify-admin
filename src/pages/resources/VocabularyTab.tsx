import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookMarked, Loader2, Plus, Trash2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

interface VocabularyItem {
  id: string;
  word: string;
  definition: string;
  example: string;
  level: string;
  uploadDate: string;
}

export default function VocabularyTab() {
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [form, setForm] = useState({
    word: '',
    definition: '',
    example: '',
    level: 'Intermediate',
  });

  useEffect(() => {
    const fetchVocab = async () => {
      setFetchLoading(true);
      try {
        const data = await apiClient.get<VocabularyItem[]>('/vocabulary/');
        setItems(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Vocabularyni yuklashda xatolik yuz berdi');
      } finally {
        setFetchLoading(false);
      }
    };
    void fetchVocab();
  }, []);

  const handleSubmit = async () => {
    if (!form.word.trim() || !form.definition.trim()) {
      toast.error("So'z va ta'rifni kiriting!");
      return;
    }
    setSubmitLoading(true);
    try {
      const created = await apiClient.post<VocabularyItem>('/vocabulary/', {
        ...form,
        added_date: new Date().toISOString(),
      });
      setItems((prev) => [created, ...prev]);
      setForm({ word: '', definition: '', example: '', level: 'Intermediate' });
      setShowForm(false);
      toast.success("So'z muvaffaqiyatli qo'shildi!");
    } catch {
      toast.error("So'z qo'shishda xatolik yuz berdi");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Rostdan ham o'chirmoqchimisiz?")) return;
    try {
      await apiClient.delete(`/vocabulary/${id}/`);
      setItems((prev) => prev.filter((v) => v.id !== id));
      toast.success("So'z o'chirildi");
    } catch {
      toast.error("O'chirishda xatolik yuz berdi");
    }
  };

  return (
    <div className="tab-content">
      <Card className="upload-section">
        <button className="collapse-button" onClick={() => setShowForm((v) => !v)}>
          <Plus className="collapse-icon" />
          <span>Yangi Vocabulary</span>
        </button>

        {showForm && (
          <div className="upload-form">
            <div className="form-row">
              <div className="form-field">
                <label className="form-label">So&apos;z *</label>
                <Input
                  placeholder="Masalan: Sustainable"
                  value={form.word}
                  onChange={(e) => setForm({ ...form, word: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Daraja *</label>
                <select
                  className="form-select"
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Ta&apos;rif *</label>
              <Input
                placeholder="So'zning ma'nosini kiriting"
                value={form.definition}
                onChange={(e) => setForm({ ...form, definition: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="form-field">
              <label className="form-label">Misol (ixtiyoriy)</label>
              <Input
                placeholder="So'zdan foydalanish misoli"
                value={form.example}
                onChange={(e) => setForm({ ...form, example: e.target.value })}
                className="form-input"
              />
            </div>

            <Button onClick={() => void handleSubmit()} className="submit-button" disabled={submitLoading}>
              {submitLoading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              Qo&apos;shish
            </Button>
          </div>
        )}
      </Card>

      <Card className="items-section">
        <h2 className="section-title">Mavjud So&apos;zlar ({items.length})</h2>
        {fetchLoading ? (
          <div className="empty-state">
            <Loader2 className="animate-spin empty-icon" />
            <p className="empty-text">Yuklanmoqda...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <BookMarked className="empty-icon" />
            <p className="empty-text">Hali so&apos;zlar yo&apos;q</p>
          </div>
        ) : (
          <div className="items-list">
            {items.map((item) => (
              <div key={item.id} className="item-card">
                <div className="item-info">
                  <h3 className="item-title">{item.word}</h3>
                  <p className="item-subtitle">
                    {item.level} • {item.uploadDate}
                  </p>
                  <p className="item-description">{item.definition}</p>
                </div>
                <Button variant="destructive" size="icon" onClick={() => void handleDelete(item.id)}>
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
