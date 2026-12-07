import { useEffect, useState } from 'react';
import { Plus, Save, Tag, Trash2 } from 'lucide-react';
import api from '../../api/client.js';

export default function AdminStorefrontTab({ settings, products, coupons, onRefresh }) {
  const [form, setForm] = useState({
    brandName: 'NOVIRA',
    whatsappBusinessNumber: '',
    instagramHandle: '',
    supportEmail: '',
    heroProduct: '',
    bannerEnabled: true,
    bannerTextEn: '',
    bannerTextHi: '',
    bannerCouponHint: '',
    defaultVideoCallSlots: '11:00 AM, 2:30 PM, 5:00 PM, 7:30 PM',
    gstNumber: '',
    businessAddress: '',
    privacyNoticeEnabled: true,
  });

  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 999,
    usageLimit: '',
    expiresAt: '',
    campaignName: '',
  });

  const [savingSettings, setSavingSettings] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    if (!settings) return;
    setForm({
      brandName: settings.brandName || 'NOVIRA',
      whatsappBusinessNumber: settings.whatsappBusinessNumber || '',
      instagramHandle: settings.instagramHandle || '',
      supportEmail: settings.supportEmail || '',
      heroProduct: settings.heroProduct?._id || settings.heroProduct || '',
      bannerEnabled: settings.announcementBanner?.enabled ?? true,
      bannerTextEn: settings.announcementBanner?.text?.en || '',
      bannerTextHi: settings.announcementBanner?.text?.hi || '',
      bannerCouponHint: settings.announcementBanner?.couponHint || '',
      defaultVideoCallSlots: (settings.defaultVideoCallSlots || []).join(', '),
      gstNumber: settings.gstNumber || '',
      businessAddress: settings.businessAddress || '',
      privacyNoticeEnabled: settings.privacyNoticeEnabled ?? true,
    });
  }, [settings]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    setSavedNotice('');
    try {
      await api.put('/settings', {
        brandName: form.brandName,
        whatsappBusinessNumber: form.whatsappBusinessNumber,
        instagramHandle: form.instagramHandle,
        supportEmail: form.supportEmail,
        heroProduct: form.heroProduct || null,
        announcementBanner: {
          enabled: form.bannerEnabled,
          text: { en: form.bannerTextEn, hi: form.bannerTextHi },
          couponHint: form.bannerCouponHint,
        },
        defaultVideoCallSlots: form.defaultVideoCallSlots
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        gstNumber: form.gstNumber,
        businessAddress: form.businessAddress,
        privacyNoticeEnabled: form.privacyNoticeEnabled,
      });
      setSavedNotice('Storefront controls updated live!');
      await onRefresh();
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    try {
      await api.post('/coupons', {
        ...couponForm,
        discountValue: Number(couponForm.discountValue),
        minOrderAmount: Number(couponForm.minOrderAmount) || 0,
        usageLimit: couponForm.usageLimit ? Number(couponForm.usageLimit) : null,
        expiresAt: couponForm.expiresAt || null,
      });
      setCouponForm({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 999,
        usageLimit: '',
        expiresAt: '',
        campaignName: '',
      });
      await onRefresh();
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Failed to create coupon');
    }
  };

  const toggleCoupon = async (c) => {
    await api.put(`/coupons/${c._id}`, { isActive: !c.isActive });
    await onRefresh();
  };

  const deleteCoupon = async (id) => {
    await api.delete(`/coupons/${id}`);
    await onRefresh();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Storefront Controls */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-ivory border border-sand rounded-card p-6 shadow-card space-y-4"
      >
        <div className="flex items-center justify-between border-b border-sand pb-3">
          <h3 className="font-display text-lg font-semibold text-charcoal">
            Storefront &amp; Hero Controls
          </h3>
          {savedNotice && <span className="text-xs font-medium text-sage-emerald">{savedNotice}</span>}
        </div>

        <div>
          <label className="block text-xs font-medium text-stone mb-1">
            Featured Homepage 3D Hero Product
          </label>
          <select
            value={form.heroProduct}
            onChange={(e) => setForm((f) => ({ ...f, heroProduct: e.target.value }))}
            className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
          >
            <option value="">Auto-select First Active Product</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title?.en}
              </option>
            ))}
          </select>
        </div>

        <div className="p-3.5 rounded-btn bg-alabaster border border-sand space-y-3">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-charcoal">
            <input
              type="checkbox"
              checked={form.bannerEnabled}
              onChange={(e) => setForm((f) => ({ ...f, bannerEnabled: e.target.checked }))}
            />
            Show Top Announcement Banner
          </label>
          <input
            value={form.bannerTextEn}
            onChange={(e) => setForm((f) => ({ ...f, bannerTextEn: e.target.value }))}
            placeholder="Announcement Banner (English)"
            className="w-full px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
          />
          <input
            value={form.bannerTextHi}
            onChange={(e) => setForm((f) => ({ ...f, bannerTextHi: e.target.value }))}
            placeholder="Announcement Banner (Hindi)"
            className="w-full px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
          />
          <input
            value={form.bannerCouponHint}
            onChange={(e) => setForm((f) => ({ ...f, bannerCouponHint: e.target.value }))}
            placeholder="Coupon badge hint (e.g., FIRST10)"
            className="w-full px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-stone mb-1">WhatsApp Business Number</label>
            <input
              value={form.whatsappBusinessNumber}
              onChange={(e) => setForm((f) => ({ ...f, whatsappBusinessNumber: e.target.value }))}
              placeholder="919876543210"
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Instagram Handle</label>
            <input
              value={form.instagramHandle}
              onChange={(e) => setForm((f) => ({ ...f, instagramHandle: e.target.value }))}
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone mb-1">
            Default Daily Video Call Slots (comma-separated)
          </label>
          <input
            value={form.defaultVideoCallSlots}
            onChange={(e) => setForm((f) => ({ ...f, defaultVideoCallSlots: e.target.value }))}
            className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-stone mb-1">GSTIN (for PDF Invoices)</label>
            <input
              value={form.gstNumber}
              onChange={(e) => setForm((f) => ({ ...f, gstNumber: e.target.value }))}
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Studio Address</label>
            <input
              value={form.businessAddress}
              onChange={(e) => setForm((f) => ({ ...f, businessAddress: e.target.value }))}
              className="w-full px-3 py-2 rounded-btn bg-linen border border-sand text-sm"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={form.privacyNoticeEnabled}
            onChange={(e) => setForm((f) => ({ ...f, privacyNoticeEnabled: e.target.checked }))}
          />
          Display Lightweight Privacy Notice Banner
        </label>

        <button
          type="submit"
          disabled={savingSettings}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-btn bg-espresso text-ivory text-sm font-medium hover:opacity-90"
        >
          <Save className="w-4 h-4" /> {savingSettings ? 'Saving...' : 'Save Storefront Settings'}
        </button>
      </form>

      {/* Coupon Manager */}
      <div className="bg-ivory border border-sand rounded-card p-6 shadow-card space-y-5 h-fit">
        <h3 className="font-display text-lg font-semibold text-charcoal border-b border-sand pb-3">
          Discount Coupons &amp; Campaigns
        </h3>
        {couponError && <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-btn">{couponError}</p>}

        <form onSubmit={handleCreateCoupon} className="grid grid-cols-2 gap-3 bg-alabaster p-4 rounded-btn border border-sand">
          <input
            required
            placeholder="Code (e.g. FIRST10)"
            value={couponForm.code}
            onChange={(e) => setCouponForm((c) => ({ ...c, code: e.target.value.toUpperCase() }))}
            className="px-3 py-2 rounded-btn bg-ivory border border-sand text-xs uppercase"
          />
          <select
            value={couponForm.discountType}
            onChange={(e) => setCouponForm((c) => ({ ...c, discountType: e.target.value }))}
            className="px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat Amount (₹)</option>
          </select>
          <input
            type="number"
            required
            min="1"
            placeholder="Discount Value"
            value={couponForm.discountValue}
            onChange={(e) => setCouponForm((c) => ({ ...c, discountValue: e.target.value }))}
            className="px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Min Order (₹)"
            value={couponForm.minOrderAmount}
            onChange={(e) => setCouponForm((c) => ({ ...c, minOrderAmount: e.target.value }))}
            className="px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
          />
          <input
            placeholder="Campaign Name"
            value={couponForm.campaignName}
            onChange={(e) => setCouponForm((c) => ({ ...c, campaignName: e.target.value }))}
            className="col-span-2 px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
          />
          <button
            type="submit"
            className="col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-btn bg-espresso text-ivory text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> Create Coupon Code
          </button>
        </form>

        <div className="space-y-2.5">
          {coupons.map((c) => (
            <div
              key={c._id}
              className="flex items-center justify-between p-3 rounded-btn border border-sand bg-alabaster"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-espresso" />
                  <span className="font-mono font-semibold text-sm text-charcoal">{c.code}</span>
                  <span className="text-xs text-stone">
                    {c.discountType === 'percentage' ? `${c.discountValue}% off` : `₹${c.discountValue} off`}
                  </span>
                </div>
                <p className="text-xs text-stone mt-0.5">
                  Min ₹{c.minOrderAmount} • Used {c.usedCount} times
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCoupon(c)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    c.isActive ? 'bg-emerald-50 text-sage-emerald' : 'bg-linen text-stone'
                  }`}
                >
                  {c.isActive ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCoupon(c._id)}
                  className="p-1.5 text-red-700"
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
