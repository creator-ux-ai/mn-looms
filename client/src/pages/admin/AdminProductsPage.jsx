import { useEffect, useState } from 'react';
import { ImagePlus, Pencil, Plus, Trash2, UploadCloud, X } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest, resolveImageUrl } from '../../utils/api';
import { formatCurrency } from '../../utils/formatCurrency';

const SAREE_CATEGORIES = [
  { value: 'Pure Cotton Sarees', label: 'Pure Cotton Sarees (100% Cotton)' },
  { value: 'Polyester Sarees', label: 'Polyester Sarees (100% Polyester)' },
  {
    value: 'Cotton-Polyester Blend Sarees',
    label: 'Cotton-Polyester Blend Sarees (Polycotton)',
  },
];

const emptyForm = {
  name: '',
  category: SAREE_CATEGORIES[0].value,
  price: '',
  unit: 'For 1 saree',
  stock: '',
  width: '',
  composition: '',
  minOrderQty: '1',
  description: '',
  imageUrl: '',
  featured: false,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // 1 Main image + 4 additional view slots
  const [imageFile, setImageFile] = useState(null);
  const [mainPreview, setMainPreview] = useState('');
  const [extraFiles, setExtraFiles] = useState([null, null, null, null]);
  const [extraUrls, setExtraUrls] = useState(['', '', '', '']);
  const [extraPreviews, setExtraPreviews] = useState(['', '', '', '']);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadData() {
    setLoading(true);
    try {
      const prodData = await apiRequest('/api/products');
      setProducts(prodData.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAddModal() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      category: SAREE_CATEGORIES[0].value,
    });
    setImageFile(null);
    setMainPreview('');
    setExtraFiles([null, null, null, null]);
    setExtraUrls(['', '', '', '']);
    setExtraPreviews(['', '', '', '']);
    setError('');
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingId(product._id);
    const matchedCategory = SAREE_CATEGORIES.some((c) => c.value === product.category)
      ? product.category
      : SAREE_CATEGORIES[0].value;

    setForm({
      name: product.name || '',
      category: matchedCategory,
      price: String(product.price ?? ''),
      unit: product.unit || 'For 1 saree',
      stock: String(product.stock ?? ''),
      width: product.width || '',
      composition: product.composition || '',
      minOrderQty: String(product.minOrderQty ?? 1),
      description: product.description || '',
      imageUrl: product.image || '',
      featured: Boolean(product.featured),
    });

    setImageFile(null);
    setMainPreview(product.image || '');

    const existingGallery = Array.isArray(product.galleryImages) ? product.galleryImages : [];
    const paddedUrls = [0, 1, 2, 3].map((idx) => existingGallery[idx] || '');
    setExtraFiles([null, null, null, null]);
    setExtraUrls(paddedUrls);
    setExtraPreviews(paddedUrls);

    setError('');
    setModalOpen(true);
  }

  function handleMainFileChange(e) {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      setMainPreview(URL.createObjectURL(file));
    }
  }

  function handleExtraFileChange(index, e) {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    setExtraFiles((prev) => {
      const next = [...prev];
      next[index] = file;
      return next;
    });
    setExtraPreviews((prev) => {
      const next = [...prev];
      next[index] = URL.createObjectURL(file);
      return next;
    });
  }

  function handleExtraUrlChange(index, value) {
    setExtraUrls((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    if (!extraFiles[index]) {
      setExtraPreviews((prev) => {
        const next = [...prev];
        next[index] = value;
        return next;
      });
    }
  }

  function clearExtraSlot(index) {
    setExtraFiles((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
    setExtraUrls((prev) => {
      const next = [...prev];
      next[index] = '';
      return next;
    });
    setExtraPreviews((prev) => {
      const next = [...prev];
      next[index] = '';
      return next;
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (imageFile) {
        formData.append('imageFile', imageFile);
      }

      for (let i = 0; i < 4; i++) {
        if (extraFiles[i]) {
          formData.append(`extraImage${i + 1}`, extraFiles[i]);
        }
        formData.append(`extraImageUrl${i + 1}`, extraUrls[i] || '');
      }

      if (editingId) {
        await apiRequest(`/api/products/${editingId}`, {
          method: 'PUT',
          body: formData,
          auth: true,
          isFormData: true,
        });
      } else {
        await apiRequest('/api/products', {
          method: 'POST',
          body: formData,
          auth: true,
          isFormData: true,
        });
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}" from your catalog?`)) return;
    try {
      await apiRequest(`/api/products/${id}`, { method: 'DELETE', auth: true });
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-loom-navy">Manage Sarees & Products</h1>
          <p className="mt-1 text-sm text-slate-600">
            Add sarees with 1 main photo and up to 4 extra view photos, and manage prices or stock.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-full bg-loom-copper px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-loom-copper-dark"
        >
          <Plus className="h-4 w-4" />
          Add New Saree
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Saree / Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Featured</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => {
                  const extraCount = Array.isArray(product.galleryImages)
                    ? product.galleryImages.length
                    : 0;
                  return (
                    <tr key={product._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveImageUrl(product.image)}
                            alt={product.name}
                            className="h-16 w-14 rounded-lg border border-slate-200 bg-loom-ivory object-contain p-0.5"
                          />
                          <div>
                            <p className="font-semibold text-loom-navy">{product.name}</p>
                            <p className="text-xs text-slate-500">
                              {[
                                product.width,
                                extraCount > 0 ? `${extraCount + 1} photos` : '1 photo',
                              ]
                                .filter(Boolean)
                                .join(' • ')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{product.category}</td>
                      <td className="px-5 py-3.5 font-semibold text-loom-navy">
                        {formatCurrency(product.price)}{' '}
                        <span className="text-xs font-normal text-slate-500">{product.unit}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.stock <= 0
                              ? 'bg-red-100 text-red-700'
                              : product.stock <= 25
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {product.featured ? (
                          <span className="rounded-full bg-loom-sand px-2.5 py-0.5 text-xs font-semibold text-loom-navy">
                            Featured
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-loom-navy hover:text-loom-navy"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product._id, product.name)}
                            className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="font-serif text-2xl font-bold text-loom-navy">
                {editingId ? 'Edit Saree Product' : 'Add New Saree Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-700">
                    Saree / Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Red & Navy Checkered Cotton Saree with Striped Pallu"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700">
                    Category *
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
                  >
                    {SAREE_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="e.g. 549"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700">Unit</label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="For 1 saree"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    placeholder="e.g. 25"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700">
                    Saree Length
                  </label>
                  <input
                    type="text"
                    value={form.width}
                    onChange={(e) => setForm({ ...form, width: e.target.value })}
                    placeholder="e.g. 6.75 meter"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700">
                    Fabric Composition
                  </label>
                  <input
                    type="text"
                    value={form.composition}
                    onChange={(e) => setForm({ ...form, composition: e.target.value })}
                    placeholder="e.g. 100% Pure Cotton"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
                  />
                </div>
              </div>

              {/* 1 Main Image */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <label className="block text-xs font-bold uppercase text-loom-navy">
                  1. Main Product View Image * (Shown on Shop Cards)
                </label>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  {mainPreview && (
                    <img
                      src={resolveImageUrl(mainPreview)}
                      alt="Main saree preview"
                      className="h-24 w-20 rounded-xl border border-slate-300 bg-white object-contain p-1"
                    />
                  )}
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-loom-navy bg-white px-4 py-2 text-xs font-semibold text-loom-navy hover:bg-loom-ivory">
                      <UploadCloud className="h-4 w-4 text-loom-copper" />
                      <span>{imageFile ? imageFile.name : 'Upload Main Saree Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleMainFileChange}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) => {
                        setForm({ ...form, imageUrl: e.target.value });
                        if (!imageFile) setMainPreview(e.target.value);
                      }}
                      placeholder="Or paste main image URL"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-loom-copper"
                    />
                  </div>
                </div>
              </div>

              {/* 4 Additional View Images */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold uppercase text-loom-navy">
                      2. Additional Saree Views (Up to 4 More Photos)
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Add pallu view, border close-up, full drape, or folded view like Flipkart.
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-loom-ivory">
                        {extraPreviews[idx] ? (
                          <img
                            src={resolveImageUrl(extraPreviews[idx])}
                            alt={`Extra view ${idx + 1}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <ImagePlus className="h-5 w-5 text-slate-300" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700">
                            Extra View {idx + 1}
                          </span>
                          {(extraPreviews[idx] || extraUrls[idx]) && (
                            <button
                              type="button"
                              onClick={() => clearExtraSlot(idx)}
                              className="text-[11px] font-semibold text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">
                          <UploadCloud className="h-3.5 w-3.5 text-loom-copper" />
                          <span className="truncate max-w-[130px]">
                            {extraFiles[idx] ? extraFiles[idx].name : 'Choose Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleExtraFileChange(idx, e)}
                            className="hidden"
                          />
                        </label>

                        <input
                          type="text"
                          value={extraUrls[idx]}
                          onChange={(e) => handleExtraUrlChange(idx, e.target.value)}
                          placeholder="Or image URL"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] outline-none focus:border-loom-copper"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700">
                  Description *
                </label>
                <textarea
                  rows="3"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the saree color, pallu design, comfort, and blouse piece details..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-loom-copper"
                />
              </div>

              <div>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-loom-copper"
                  />
                  Show in Featured Sarees on Home Page
                </label>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-loom-navy px-6 py-2 text-sm font-semibold text-white hover:bg-loom-copper disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
