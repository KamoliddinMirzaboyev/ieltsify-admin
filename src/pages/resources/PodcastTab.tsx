import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Headphones, Loader2, Plus, Trash2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { PodcastMaterial } from '@/types';
import { toast } from 'sonner';

export default function PodcastTab() {
  const [materials, setMaterials] = useState<PodcastMaterial[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [form, setForm] = useState({ name: '', youtube_url: '', description: '' });

  useEffect(() => {
    const fetchPodcasts = async () => {
      setFetchLoading(true);
      try {
        const data = await apiClient.get<PodcastMaterial[]>('/listening-materials/');
        setMaterials(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Podcastlarni yuklashda xatolik yuz berdi');
      } finally {
        setFetchLoading(false);
      }
    };
    void fetchPodcasts();
  }, []);

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.youtube_url.trim()) {
      toast.error('Nom va YouTube URL kiriting!');
      return;
    }
    setSubmitLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('youtube_url', form.youtube_url);
      if (form.description) formData.append('description', form.description);

      const created = await apiClient.uploadFile<PodcastMaterial>('/listening-materials/', formData);
      setMaterials((prev) => [created, ...prev]);
      setForm({ name: '', youtube_url: '', description: '' });
      setShowForm(false);
      toast.success("Podcast muvaffaqiyatli qo'shildi!");
    } catch {
      toast.error('Podcast yaratishda xatolik yuz berdi');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Rostdan ham o'chirmoqchimisiz?")) return;
    try {
      await apiClient.delete(`/listening-materials/${id}/`);
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      toast.success("Podcast o'chirildi");
    } catch {
      toast.error("O'chirishda xatolik yuz berdi");
    }
  };

  return (
    <div className="tab-content">
      <Card className="upload-section">
        <button className="collapse-button" onClick={() => setShowForm((v) => !v)}>
          <Plus className="collapse-icon" />
          <span>Yangi Podcast</span>
        </button>

        {showForm && (
          <div className="upload-form">
            <div className="form-field">
              <label className="form-label">Nomi *</label>
              <Input
                placeholder="Masalan: IELTS Listening Practice"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="form-input"
                disabled={submitLoading}
              />
            </div>

            <div className="form-field">
              <label className="form-label">YouTube URL *</label>
              <Input
                placeholder="https://www.youtube.com/watch?v=..."
                value={form.youtube_url}
                onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
                className="form-input"
                disabled={submitLoading}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Tavsif (ixtiyoriy)</label>
              <textarea
                className="form-textarea"
                placeholder="Podcast haqida qisqacha..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
                disabled={submitLoading}
              />
            </div>

            <Button onClick={() => void handleSubmit()} className="submit-button" disabled={submitLoading}>
              {submitLoading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={18} />
                  Yuklanmoqda...
                </>
              ) : (
                "Qo'shish"
              )}
            </Button>
          </div>
        )}
      </Card>

      <Card className="items-section">
        <h2 className="section-title">Mavjud Podcastlar ({materials.length})</h2>
        {fetchLoading ? (
          <div className="empty-state">
            <Loader2 className="animate-spin empty-icon" />
            <p className="empty-text">Yuklanmoqda...</p>
          </div>
        ) : materials.length === 0 ? (
          <div className="empty-state">
            <Headphones className="empty-icon" />
            <p className="empty-text">Hali podcastlar yo&apos;q</p>
          </div>
        ) : (
          <div className="items-list">
            {materials.map((material) => (
              <div key={material.id} className="item-card">
                <div className="item-info">
                  <h3 className="item-title">{material.name}</h3>
                  <p className="item-subtitle">
                    {material.category} • {formatDate(material.created_at)}
                  </p>
                </div>
                <Button variant="destructive" size="icon" onClick={() => void handleDelete(material.id)}>
                  <Trash2 size={18} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
