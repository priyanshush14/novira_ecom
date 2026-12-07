import { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2, Edit3 } from 'lucide-react';
import api from '../../api/client.js';

const EMPTY_FORM = {
  nameEn: '',
  nameHi: '',
  descriptionEn: '',
  descriptionHi: '',
  isVisible: true,
  isComingSoon: false,
};

export default function AdminCategoriesTab({ categories, onRefresh }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        name: { en: form.nameEn, hi: form.nameHi },
        description: { en: form.descriptionEn, hi: form.descriptionHi },
        isVisible: form.isVisible,
        isComingSoon: form.isComingSoon,
      };
      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
      } else {
        await api.post('/categories', payload);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      nameEn: cat.name?.en || '',
      nameHi: cat.name?.hi || '',
      descriptionEn: cat.description?.en || '',
      descriptionHi: cat.description?.hi || '',
      isVisible: cat.isVisible,
      isComingSoon: cat.isComingSoon,
    });
  };

  const toggleVisibility = async (cat) => {
    await api.put(`/categories/${cat._id}`, { isVisible: !cat.isVisible });
    await onRefresh();
  };

  const moveOrder = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const order = reordered.map((c, idx) => ({ id: c._id, displayOrder: idx }));
    await api.put('/categories/reorder', { order });
    await onRefresh();
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await api.delete(`/categories/${id}`);
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete category');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-ivory border border-sand rounded-card p-5 shadow-card h-fit">
        <h3 className="font-display text-lg font-semibold text-charcoal mb-4">
          {editingId ? 'Edit Category' : 'Add Dynamic Category'}
        </h3>
        {error && <p className="mb-3 text-xs text-red-700 bg-red-50 p-2.5 rounded-btn">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Category Name (English) *</label>
            <input
              type="text"
              required
              value={form.nameEn}
              onChange={(e) => setForm((f) => ({ ...f, nameEn: e.target.value }))}
              placeholder="e.g., Everyday Totes, Clothes, Phone Covers"
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm text-charcoal"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Category Name (Hindi)</label>
            <input
              type="text"
              value={form.nameHi}
              onChange={(e) => setForm((f) => ({ ...f, nameHi: e.target.value }))}
              placeholder="जैसे: एवरीडे टोट बैग्स"
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm text-charcoal"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Description (English)</label>
            <textarea
              rows={2}
              value={form.descriptionEn}
              onChange={(e) => setForm((f) => ({ ...f, descriptionEn: e.target.value }))}
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm text-charcoal"
            />
          </div>
          <div className="flex items-center gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={form.isVisible}
                onChange={(e) => setForm((f) => ({ ...f, isVisible: e.target.checked }))}
              />
              Visible on Storefront
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={form.isComingSoon}
                onChange={(e) => setForm((f) => ({ ...f, isComingSoon: e.target.checked }))}
              />
              Coming Soon Badge
            </label>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-espresso text-ivory text-sm font-medium hover:opacity-90 disabled:opacity-60"
            >
              <Plus className="w-4 h-4" /> {editingId ? 'Save Changes' : 'Create Category'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="px-3 py-2.5 rounded-btn border border-sand text-sm text-stone"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-2 bg-ivory border border-sand rounded-card p-5 shadow-card">
        <h3 className="font-display text-lg font-semibold text-charcoal mb-4">
          Category Order &amp; Visibility ({categories.length})
        </h3>
        <div className="space-y-2.5">
          {categories.map((cat, idx) => (
            <div
              key={cat._id}
              className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-btn border border-sand bg-alabaster"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-charcoal">{cat.name?.en}</span>
                  {cat.name?.hi && <span className="text-xs text-stone">({cat.name.hi})</span>}
                  {cat.isComingSoon && (
                    <span className="px-2 py-0.5 rounded-full bg-linen text-stone text-[11px] font-medium">
                      Coming Soon
                    </span>
                  )}
                  {!cat.isVisible && (
                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[11px] font-medium">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone mt-0.5">Slug: /{cat.slug}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveOrder(idx, -1)}
                  disabled={idx === 0}
                  title="Move Up"
                  className="p-2 rounded-btn border border-sand bg-ivory text-charcoal disabled:opacity-30"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveOrder(idx, 1)}
                  disabled={idx === categories.length - 1}
                  title="Move Down"
                  className="p-2 rounded-btn border border-sand bg-ivory text-charcoal disabled:opacity-30"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleVisibility(cat)}
                  title="Toggle Visibility"
                  className="p-2 rounded-btn border border-sand bg-ivory text-charcoal"
                >
                  {cat.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-stone" />}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  title="Edit"
                  className="p-2 rounded-btn border border-sand bg-ivory text-charcoal"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat._id)}
                  title="Delete"
                  className="p-2 rounded-btn border border-sand bg-ivory text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
