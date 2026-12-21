import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, PenTool, Plus, Trash2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { WritingTask } from '@/types';
import { toast } from 'sonner';

export default function WritingTab() {
  const [tasks, setTasks] = useState<WritingTask[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    task1Question: '',
    task1Image: null as File | null,
    task2Question: '',
  });

  useEffect(() => {
    const fetchTasks = async () => {
      setFetchLoading(true);
      try {
        const data = await apiClient.get<WritingTask[]>('/writing-tasks/');
        setTasks(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Writing tasklarni yuklashda xatolik yuz berdi');
      } finally {
        setFetchLoading(false);
      }
    };
    void fetchTasks();
  }, []);

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.task1Question.trim() || !form.task2Question.trim()) {
      toast.error("Sarlavha va savollarni to'ldiring!");
      return;
    }
    setSubmitLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('task1_question', form.task1Question);
      formData.append('task2_question', form.task2Question);
      formData.append('is_active', 'true');
      if (form.task1Image) formData.append('task1_image', form.task1Image);

      const created = await apiClient.uploadFile<WritingTask>('/writing-tasks/', formData);
      setTasks((prev) => [created, ...prev]);
      setForm({ title: '', task1Question: '', task1Image: null, task2Question: '' });
      setShowForm(false);
      toast.success("Writing task muvaffaqiyatli qo'shildi!");
    } catch {
      toast.error('Writing task yaratishda xatolik yuz berdi');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Rostdan ham o'chirmoqchimisiz?")) return;
    try {
      await apiClient.delete(`/writing-tasks/${id}/`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast.success("Writing task o'chirildi");
    } catch {
      toast.error("O'chirishda xatolik yuz berdi");
    }
  };

  return (
    <div className="tab-content">
      <Card className="upload-section">
        <button className="collapse-button" onClick={() => setShowForm((v) => !v)}>
          <Plus className="collapse-icon" />
          <span>Yangi Writing Task</span>
        </button>

        {showForm && (
          <div className="upload-form">
            <div className="form-field">
              <label className="form-label">Sarlavha *</label>
              <Input
                placeholder="Masalan: Environment & Technology"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="task-section">
              <div className="task-header">
                <span className="task-badge">Task 1 (20 min, 150+ so&apos;z)</span>
              </div>
              <div className="form-field">
                <label className="form-label">Task 1 Savol *</label>
                <textarea
                  className="form-textarea"
                  placeholder="Masalan: The chart below shows..."
                  value={form.task1Question}
                  onChange={(e) => setForm({ ...form, task1Question: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Task 1 Rasm/Diagram (ixtiyoriy)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setForm({ ...form, task1Image: e.target.files?.[0] || null })}
                  className="form-file-input"
                />
              </div>
            </div>

            <div className="task-section">
              <div className="task-header">
                <span className="task-badge">Task 2 (40 min, 250+ so&apos;z)</span>
              </div>
              <div className="form-field">
                <label className="form-label">Task 2 Savol *</label>
                <textarea
                  className="form-textarea"
                  placeholder="Masalan: Some people believe that technology..."
                  value={form.task2Question}
                  onChange={(e) => setForm({ ...form, task2Question: e.target.value })}
                  rows={4}
                />
              </div>
            </div>

            <Button onClick={() => void handleSubmit()} className="submit-button" disabled={submitLoading}>
              {submitLoading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              Qo&apos;shish
            </Button>
          </div>
        )}
      </Card>

      <Card className="items-section">
        <h2 className="section-title">Mavjud Tasklar ({tasks.length})</h2>
        {fetchLoading ? (
          <div className="empty-state">
            <Loader2 className="animate-spin empty-icon" />
            <p className="empty-text">Yuklanmoqda...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <PenTool className="empty-icon" />
            <p className="empty-text">Hali tasklar yo&apos;q</p>
          </div>
        ) : (
          <div className="items-list">
            {tasks.map((task) => (
              <div key={task.id} className="item-card">
                <div className="item-info">
                  <h3 className="item-title">{task.title}</h3>
                  <p className="item-subtitle">{task.created_at ? formatDate(task.created_at) : ''}</p>
                </div>
                <Button variant="destructive" size="icon" onClick={() => void handleDelete(task.id)}>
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
