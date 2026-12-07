import { useState } from 'react';
import {
  AlertTriangle,
  Box,
  Edit3,
  ImagePlus,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import api from '../../api/client.js';
import { formatINR } from '../../utils/whatsapp.js';

const createEmptyProduct = (defaultCategoryId = '') => ({
  titleEn: '',
  titleHi: '',
  subtitleEn: '',
  subtitleHi: '',
  descriptionEn: '',
  descriptionHi: '',
  highlightsEn: '',
  highlightsHi: '',
  category: defaultCategoryId,
  sku: '',
  price: '',
  discountPrice: '',
  dimensions: '',
  material: '',
  badge: '',
  status: 'active',
  isFeaturedHero: false,
  isFeaturedBestSeller: true,
  lowStockThreshold: 5,
  totalStock: 10,
  images: [],
  model3dUrl: '',
  model3dPublicId: '',
  model3dSizeBytes: 0,
  model3dFormat: '',
  proceduralShape: 'tote',
  colorVariants: [{ nameEn: 'Warm Sand', nameHi: 'वॉर्म सैंड', hex: '#C8B8A2', stock: 10, imageIndex: 0 }],
  sizeVariants: [],
});

export default function AdminProductsTab({ products, categories, lowStockProducts, onRefresh }) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => createEmptyProduct(categories[0]?._id || ''));
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [modelWarning, setModelWarning] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyProduct(categories[0]?._id || ''));
    setError('');
    setModelWarning('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      titleEn: p.title?.en || '',
      titleHi: p.title?.hi || '',
      subtitleEn: p.subtitle?.en || '',
      subtitleHi: p.subtitle?.hi || '',
      descriptionEn: p.description?.en || '',
      descriptionHi: p.description?.hi || '',
      highlightsEn: (p.highlights || []).map((h) => h.en).filter(Boolean).join('\n'),
      highlightsHi: (p.highlights || []).map((h) => h.hi).filter(Boolean).join('\n'),
      category: p.category?._id || p.category || categories[0]?._id || '',
      sku: p.sku || '',
      price: p.price ?? '',
      discountPrice: p.discountPrice ?? '',
      dimensions: p.dimensions || '',
      material: p.material || '',
      badge: p.badge || '',
      status: p.status || 'active',
      isFeaturedHero: Boolean(p.isFeaturedHero),
      isFeaturedBestSeller: Boolean(p.isFeaturedBestSeller),
      lowStockThreshold: p.lowStockThreshold ?? 5,
      totalStock: p.totalStock ?? 0,
      images: p.images || [],
      model3dUrl: p.model3d?.url || '',
      model3dPublicId: p.model3d?.publicId || '',
      model3dSizeBytes: p.model3d?.fileSizeBytes || 0,
      model3dFormat: p.model3d?.format || '',
      proceduralShape: p.model3d?.proceduralShape || 'tote',
      colorVariants: (p.colorVariants || []).map((c) => ({
        nameEn: c.name?.en || '',
        nameHi: c.name?.hi || '',
        hex: c.hex || '#2C2520',
        stock: c.stock ?? 0,
        imageIndex: c.imageIndex ?? 0,
      })),
      sizeVariants: (p.sizeVariants || []).map((s) => ({
        label: s.label || '',
        stock: s.stock ?? 0,
        priceDelta: s.priceDelta ?? 0,
      })),
    });
    setError('');
    setModelWarning('');
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (form.images.length + files.length > 4) {
      setError('Maximum 4 product images allowed.');
      return;
    }

    setUploadingMedia(true);
    setError('');
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      const res = await api.post('/upload/images', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...res.data.images].slice(0, 4),
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed (you can also paste image URLs below).');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleModelUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    setError('');
    setModelWarning('');
    try {
      const fd = new FormData();
      fd.append('model', file);
      const res = await api.post('/upload/model3d', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const m = res.data.model3d;
      setForm((prev) => ({
        ...prev,
        model3dUrl: m.url,
        model3dPublicId: m.publicId,
        model3dSizeBytes: m.fileSizeBytes,
        model3dFormat: m.format,
      }));
      if (m.overRecommendedBudget) {
        setModelWarning('Uploaded .glb exceeds the 1.5 MB Draco mobile target. Consider Draco compression for 3G speed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || '3D model upload failed.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const addImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    if (form.images.length >= 4) {
      setError('Maximum 4 images allowed');
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: imageUrlInput.trim(), alt: prev.titleEn || 'Product image' }],
    }));
    setImageUrlInput('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const enLines = form.highlightsEn.split('\n').map((s) => s.trim()).filter(Boolean);
      const hiLines = form.highlightsHi.split('\n').map((s) => s.trim());
      const highlights = enLines.map((en, idx) => ({ en, hi: hiLines[idx] || '' }));

      const payload = {
        title: { en: form.titleEn, hi: form.titleHi },
        subtitle: { en: form.subtitleEn, hi: form.subtitleHi },
        description: { en: form.descriptionEn, hi: form.descriptionHi },
        highlights,
        category: form.category,
        sku: form.sku,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        dimensions: form.dimensions,
        material: form.material,
        badge: form.badge,
        status: form.status,
        isFeaturedHero: form.isFeaturedHero,
        isFeaturedBestSeller: form.isFeaturedBestSeller,
        lowStockThreshold: Number(form.lowStockThreshold) || 5,
        totalStock: Number(form.totalStock) || 0,
        images: form.images,
        model3d: {
          url: form.model3dUrl,
          publicId: form.model3dPublicId,
          fileSizeBytes: form.model3dSizeBytes,
          format: form.model3dFormat,
          proceduralShape: form.proceduralShape,
        },
        colorVariants: form.colorVariants
          .filter((c) => c.nameEn.trim())
          .map((c) => ({
            name: { en: c.nameEn.trim(), hi: c.nameHi.trim() },
            hex: c.hex,
            stock: Number(c.stock) || 0,
            imageIndex: Number(c.imageIndex) || 0,
          })),
        sizeVariants: form.sizeVariants
          .filter((s) => s.label.trim())
          .map((s) => ({
            label: s.label.trim(),
            stock: Number(s.stock) || 0,
            priceDelta: Number(s.priceDelta) || 0,
          })),
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const quickStatusChange = async (product, status) => {
    await api.put(`/products/${product._id}`, { status });
    await onRefresh();
  };

  const toggleHero = async (product) => {
    await api.put(`/products/${product._id}`, { isFeaturedHero: !product.isFeaturedHero });
    await onRefresh();
  };

  const handleDelete = async (id) => {
    await api.delete(`/products/${id}`);
    await onRefresh();
  };

  const filtered = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.title?.en?.toLowerCase().includes(q) ||
      p.sku?.toLowerCase().includes(q) ||
      p.category?.name?.en?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {lowStockProducts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Low-Stock Alert ({lowStockProducts.length} product{lowStockProducts.length > 1 ? 's' : ''})
              </p>
              <p className="text-xs text-amber-800">
                {lowStockProducts.map((p) => `${p.title?.en} (${p.totalStock} left)`).join(' • ')}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by title, SKU, or category..."
          className="w-full sm:w-80 px-4 py-2.5 rounded-btn bg-ivory border border-sand text-sm text-charcoal"
        />
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-btn bg-espresso text-ivory text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      <div className="bg-ivory border border-sand rounded-card shadow-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-linen text-stone text-xs uppercase tracking-wider border-b border-sand">
            <tr>
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Stock</th>
              <th className="py-3 px-4">3D / Media</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {filtered.map((p) => (
              <tr key={p._id} className="hover:bg-alabaster">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images?.[0]?.url || 'https://placehold.co/80x80/F2EFE9/2C2520?text=Novira'}
                      alt={p.title?.en}
                      className="w-11 h-11 rounded-btn object-cover bg-linen border border-sand"
                    />
                    <div>
                      <p className="font-medium text-charcoal">{p.title?.en}</p>
                      <p className="text-xs text-stone">{p.sku || p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-stone">{p.category?.name?.en || '—'}</td>
                <td className="py-3 px-4">
                  <span className="font-medium text-charcoal">
                    {formatINR(p.discountPrice > 0 ? p.discountPrice : p.price)}
                  </span>
                  {p.discountPrice > 0 && (
                    <span className="block text-xs text-stone line-through">{formatINR(p.price)}</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      p.totalStock <= (p.lowStockThreshold ?? 5)
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-linen text-charcoal'
                    }`}
                  >
                    {p.totalStock} units
                  </span>
                </td>
                <td className="py-3 px-4 text-xs text-stone">
                  <div>{p.images?.length || 0}/4 Photos</div>
                  <div className="text-charcoal font-medium">
                    {p.model3d?.url ? `.${p.model3d.format || 'glb'} 3D` : `3D (${p.model3d?.proceduralShape || 'tote'})`}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <select
                    value={p.status}
                    onChange={(e) => quickStatusChange(p, e.target.value)}
                    className="px-2.5 py-1 rounded-btn border border-sand bg-ivory text-xs font-medium text-charcoal"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleHero(p)}
                      title="Feature in Homepage 3D Hero"
                      className={`p-2 rounded-btn border border-sand ${
                        p.isFeaturedHero ? 'bg-espresso text-ivory' : 'bg-ivory text-stone'
                      }`}
                    >
                      <Star className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-2 rounded-btn border border-sand bg-ivory text-charcoal"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p._id)}
                      className="p-2 rounded-btn border border-sand bg-ivory text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 novira-modal-backdrop flex items-center justify-center p-4">
          <div className="bg-ivory border border-sand rounded-card max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-studio">
            <div className="flex items-center justify-between border-b border-sand pb-4 mb-5">
              <h3 className="font-display text-xl font-semibold text-charcoal">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-btn hover:bg-linen text-stone"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && <p className="mb-4 p-3 rounded-btn bg-red-50 text-red-700 text-sm">{error}</p>}
            {modelWarning && (
              <p className="mb-4 p-3 rounded-btn bg-amber-50 text-amber-800 text-sm">{modelWarning}</p>
            )}

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Title (English) *</label>
                  <input
                    required
                    value={form.titleEn}
                    onChange={(e) => setForm((f) => ({ ...f, titleEn: e.target.value }))}
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Title (Hindi)</label>
                  <input
                    value={form.titleHi}
                    onChange={(e) => setForm((f) => ({ ...f, titleHi: e.target.value }))}
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name?.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone mb-1">MRP (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                      className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone mb-1">Sale Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.discountPrice}
                      onChange={(e) => setForm((f) => ({ ...f, discountPrice: e.target.value }))}
                      className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Description (English)</label>
                  <textarea
                    rows={3}
                    value={form.descriptionEn}
                    onChange={(e) => setForm((f) => ({ ...f, descriptionEn: e.target.value }))}
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Description (Hindi)</label>
                  <textarea
                    rows={3}
                    value={form.descriptionHi}
                    onChange={(e) => setForm((f) => ({ ...f, descriptionHi: e.target.value }))}
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">
                    Key Highlights EN (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.highlightsEn}
                    onChange={(e) => setForm((f) => ({ ...f, highlightsEn: e.target.value }))}
                    placeholder="Fits up to a 14-inch laptop&#10;Water-resistant matte finish"
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">
                    Key Highlights HI (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.highlightsHi}
                    onChange={(e) => setForm((f) => ({ ...f, highlightsHi: e.target.value }))}
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
                  />
                </div>
              </div>

              {/* Media Upload: Up to 4 images + Optional .glb/.gltf */}
              <div className="p-4 rounded-card bg-alabaster border border-sand space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-semibold text-charcoal">
                    Product Images (Max 4) &amp; 3D Model (.glb / .gltf)
                  </h4>
                  {uploadingMedia && <span className="text-xs text-stone">Uploading to Cloudinary...</span>}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-btn bg-espresso text-ivory text-xs font-medium cursor-pointer">
                    <ImagePlus className="w-4 h-4" /> Upload Photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <div className="flex flex-1 min-w-[220px] gap-2">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL (https://...)"
                      className="flex-1 px-3 py-1.5 rounded-btn bg-ivory border border-sand text-xs"
                    />
                    <button
                      type="button"
                      onClick={addImageUrl}
                      className="px-3 py-1.5 rounded-btn border border-sand bg-ivory text-xs font-medium"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {form.images.map((img, idx) => (
                      <div key={idx} className="relative rounded-btn overflow-hidden border border-sand bg-ivory">
                        <img src={img.url} alt={img.alt} className="w-full h-24 object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }))
                          }
                          className="absolute top-1 right-1 p-1 rounded-full bg-charcoal/80 text-ivory"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-sand">
                  <div>
                    <label className="block text-xs font-medium text-stone mb-1.5">
                      Optional 3D Model (.glb / .gltf) — auto-falls back to 2D gallery if empty
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-btn border border-sand bg-ivory text-xs font-medium cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Upload .GLB/.GLTF
                        <input
                          type="file"
                          accept=".glb,.gltf"
                          onChange={handleModelUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="url"
                        value={form.model3dUrl}
                        onChange={(e) => setForm((f) => ({ ...f, model3dUrl: e.target.value }))}
                        placeholder="Or paste .glb URL"
                        className="flex-1 px-3 py-1.5 rounded-btn bg-ivory border border-sand text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone mb-1.5">
                      Interactive 3D Studio Fallback Shape
                    </label>
                    <div className="flex items-center gap-2">
                      <Box className="w-4 h-4 text-stone" />
                      <select
                        value={form.proceduralShape}
                        onChange={(e) => setForm((f) => ({ ...f, proceduralShape: e.target.value }))}
                        className="flex-1 px-3 py-1.5 rounded-btn bg-ivory border border-sand text-xs"
                      >
                        <option value="tote">Structured Tote</option>
                        <option value="crossbody">Crossbody Bag</option>
                        <option value="backpack">Commuter Backpack</option>
                        <option value="clutch">Mini Bucket / Clutch</option>
                        <option value="apparel">Apparel Silhouette</option>
                        <option value="custom">Custom Accessory</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Color Variants */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-semibold text-charcoal">Color Variants</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        colorVariants: [
                          ...f.colorVariants,
                          { nameEn: '', nameHi: '', hex: '#2C2520', stock: 5, imageIndex: 0 },
                        ],
                      }))
                    }
                    className="text-xs font-medium text-espresso underline"
                  >
                    + Add Color
                  </button>
                </div>
                <div className="space-y-2">
                  {form.colorVariants.map((cv, idx) => (
                    <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                      <input
                        placeholder="Color EN"
                        value={cv.nameEn}
                        onChange={(e) => {
                          const next = [...form.colorVariants];
                          next[idx].nameEn = e.target.value;
                          setForm((f) => ({ ...f, colorVariants: next }));
                        }}
                        className="px-2.5 py-1.5 rounded-btn bg-linen border border-sand text-xs"
                      />
                      <input
                        placeholder="Color HI"
                        value={cv.nameHi}
                        onChange={(e) => {
                          const next = [...form.colorVariants];
                          next[idx].nameHi = e.target.value;
                          setForm((f) => ({ ...f, colorVariants: next }));
                        }}
                        className="px-2.5 py-1.5 rounded-btn bg-linen border border-sand text-xs"
                      />
                      <input
                        type="color"
                        value={cv.hex}
                        onChange={(e) => {
                          const next = [...form.colorVariants];
                          next[idx].hex = e.target.value;
                          setForm((f) => ({ ...f, colorVariants: next }));
                        }}
                        className="h-8 w-full rounded-btn border border-sand bg-ivory cursor-pointer"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Stock"
                        value={cv.stock}
                        onChange={(e) => {
                          const next = [...form.colorVariants];
                          next[idx].stock = e.target.value;
                          setForm((f) => ({ ...f, colorVariants: next }));
                        }}
                        className="px-2.5 py-1.5 rounded-btn bg-linen border border-sand text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        max="3"
                        placeholder="Img #"
                        value={cv.imageIndex}
                        onChange={(e) => {
                          const next = [...form.colorVariants];
                          next[idx].imageIndex = e.target.value;
                          setForm((f) => ({ ...f, colorVariants: next }));
                        }}
                        className="px-2.5 py-1.5 rounded-btn bg-linen border border-sand text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            colorVariants: f.colorVariants.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-xs text-red-700 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Dimensions</label>
                  <input
                    value={form.dimensions}
                    onChange={(e) => setForm((f) => ({ ...f, dimensions: e.target.value }))}
                    placeholder="34 × 12 × 26 cm"
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Material</label>
                  <input
                    value={form.material}
                    onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))}
                    placeholder="Vegan Leather"
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Badge</label>
                  <input
                    value={form.badge}
                    onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
                    placeholder="Bestseller"
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Low-Stock Threshold</label>
                  <input
                    type="number"
                    min="0"
                    value={form.lowStockThreshold}
                    onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: e.target.value }))}
                    className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-charcoal">
                  <input
                    type="checkbox"
                    checked={form.isFeaturedHero}
                    onChange={(e) => setForm((f) => ({ ...f, isFeaturedHero: e.target.checked }))}
                  />
                  Feature in Homepage 3D Hero
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-charcoal">
                  <input
                    type="checkbox"
                    checked={form.isFeaturedBestSeller}
                    onChange={(e) => setForm((f) => ({ ...f, isFeaturedBestSeller: e.target.checked }))}
                  />
                  Show in Everyday Favorites
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-sand">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-btn border border-sand text-sm text-stone"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-btn bg-espresso text-ivory text-sm font-medium hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
