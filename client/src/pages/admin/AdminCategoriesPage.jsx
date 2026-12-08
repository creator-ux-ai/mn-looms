import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest } from '../../utils/api';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadCategories() {
    setLoading(true);
    try {
      const data = await apiRequest('/api/categories');
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/api/categories/${editingId}`, {
          method: 'PUT',
          body: { name, description },
          auth: true,
        });
      } else {
        await apiRequest('/api/categories', {
          method: 'POST',
          body: { name, description },
          auth: true,
        });
      }
      setName('');
      setDescription('');
      setEditingId(null);
      await loadCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(cat) {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || '');
    setError('');
  }

  async function handleDelete(id, catName) {
    if (!window.confirm(`Delete category "${catName}"?`)) return;
    try {
      await apiRequest(`/api/categories/${id}`, { method: 'DELETE', auth: true });
      await loadCategories();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-loom-navy">Manage Categories</h1>
        <p className="mt-1 text-sm text-slate-600">
          Organize your woven fabric catalog into clear textile categories.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="font-serif text-xl font-bold text-loom-navy">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Oxford Shirting"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700">
                Description
              </label>
              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description of this fabric group"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
              />
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-loom-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-loom-copper disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {saving ? 'Saving...' : editingId ? 'Update' : 'Add Category'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName('');
                    setDescription('');
                  }}
                  className="rounded-full border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>

        {/* List */}
        <div className="lg:col-span-2">
          {loading ? (
            <LoadingSpinner label="Loading categories..." />
          ) : (
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
              {categories.map((cat) => (
                <div key={cat._id || cat.slug} className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-loom-navy">{cat.name}</h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {cat.description || 'No description'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-loom-navy"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat._id, cat.name)}
                      className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
