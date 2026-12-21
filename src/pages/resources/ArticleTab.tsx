import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileText, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { SmartArticle } from '@/types';
import { toast } from 'sonner';

export default function ArticleTab() {
  const [articles, setArticles] = useState<SmartArticle[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    level: 'intermediate',
    featured_image: null as File | null,
  });

  useEffect(() => {
    const fetchArticles = async () => {
      setFetchLoading(true);
      try {
        const data = await apiClient.get<SmartArticle[]>('/smart-articles/');
        setArticles(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Articlelarni yuklashda xatolik yuz berdi');
      } finally {
        setFetchLoading(false);
      }
    };
    void fetchArticles();
  }, []);

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Sarlavha va matnni kiriting!');
      return;
    }
    setSubmitLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('content', form.content);
      formData.append('level', form.level);
      if (form.featured_image) formData.append('featured_image', form.featured_image);

      const created = await apiClient.uploadFile<SmartArticle>('/smart-articles/', formData);
      setArticles((prev) => [created, ...prev]);
      setForm({ title: '', content: '', level: 'intermediate', featured_image: null });
      setShowForm(false);
      toast.success("Article muvaffaqiyatli qo'shildi!");
    } catch {
      toast.error('Article yaratishda xatolik yuz berdi');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Rostdan ham o'chirmoqchimisiz?")) return;
    try {
      await apiClient.delete(`/smart-articles/${id}/`);
      setArticles((prev) => prev.filter((a) => a.id !== id));
      toast.success("Article o'chirildi");
    } catch {
      toast.error("O'chirishda xatolik yuz berdi");
    }
  };

  return (
    <div className="tab-content">
      <Card className="upload-section">
        <button className="collapse-button" onClick={() => setShowForm((v) => !v)}>
          <Plus className="collapse-icon" />
          <span>Yangi maqola (Smart Article uchun)</span>
        </button>

        {showForm && (
          <div className="upload-form">
            <div className="form-field">
              <label className="form-label">Sarlavha *</label>
              <Input
                placeholder="Masalan: Climate Change"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="form-input"
                disabled={submitLoading}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Matn *</label>
              <textarea
                className="form-textarea"
                placeholder="Article matnini kiriting..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={8}
                disabled={submitLoading}
              />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Daraja *</label>
                <select
                  className="form-select"
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                  disabled={submitLoading}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Rasm (ixtiyoriy)</label>
                <div className="file-upload-wrapper">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setForm({ ...form, featured_image: e.target.files?.[0] || null })}
                    className="hidden-file-input"
                    id="article-image"
                    disabled={submitLoading}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="article-image" className="file-upload-label">
                    <Upload size={18} className="mr-2" />
                    {form.featured_image ? form.featured_image.name : 'Rasm yuklash'}
                  </label>
                </div>
              </div>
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
        <h2 className="section-title">Mavjud maqolalar ({articles.length})</h2>
        {fetchLoading ? (
          <div className="empty-state">
            <Loader2 className="animate-spin empty-icon" />
            <p className="empty-text">Yuklanmoqda...</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="empty-state">
            <FileText className="empty-icon" />
            <p className="empty-text">Hali maqolalar yo&apos;q</p>
          </div>
        ) : (
          <div className="items-list">
            {articles.map((article) => (
              <div key={article.id} className="item-card">
                <div className="item-info">
                  <h3 className="item-title">{article.title}</h3>
                  <p className="item-subtitle">
                    {article.level} • {formatDate(article.created_at)}
                  </p>
                </div>
                <Button variant="destructive" size="icon" onClick={() => void handleDelete(article.id)}>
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
