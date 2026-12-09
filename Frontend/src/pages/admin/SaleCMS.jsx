import { useEffect, useState } from 'react';
import { Save, Tag, Ticket, ExternalLink, Sparkles, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../../util/config';
import { defaultSaleContent } from '../../data/defaultSaleContent';

export default function SaleCMS({ userInfo }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saleContent, setSaleContent] = useState(defaultSaleContent);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/content`)
      .then((res) => res.json())
      .then((content) => {
        if (content && content.saleContent) {
          setSaleContent({
            hero: { ...defaultSaleContent.hero, ...(content.saleContent.hero || {}) },
            promo: { ...defaultSaleContent.promo, ...(content.saleContent.promo || {}) },
            seo: { ...defaultSaleContent.seo, ...(content.saleContent.seo || {}) },
            emptyState: { ...defaultSaleContent.emptyState, ...(content.saleContent.emptyState || {}) },
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load Sale CMS', err);
        toast.error('Failed to load Sale page content');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (saleContent.promo.showCoupon && !saleContent.promo.couponCode.trim()) {
      toast.error('Please enter a coupon code or turn off the promo ticket.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...saleContent,
        promo: {
          ...saleContent.promo,
          couponCode: saleContent.promo.couponCode.trim().toUpperCase(),
        },
      };

      const res = await fetch(`${API_BASE_URL}/api/content`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
        body: JSON.stringify({ saleContent: payload }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to save Sale page content');
      }

      setSaleContent(payload);
      toast.success('Sale Page updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to update Sale page content');
    } finally {
      setSaving(false);
    }
  };

  const updateHero = (field, value) => {
    setSaleContent((prev) => ({
      ...prev,
      hero: { ...prev.hero, [field]: value },
    }));
  };

  const updatePromo = (field, value) => {
    setSaleContent((prev) => ({
      ...prev,
      promo: { ...prev.promo, [field]: value },
    }));
  };

  const updateSeo = (field, value) => {
    setSaleContent((prev) => ({
      ...prev,
      seo: { ...prev.seo, [field]: value },
    }));
  };

  const updateEmptyState = (field, value) => {
    setSaleContent((prev) => ({
      ...prev,
      emptyState: { ...prev.emptyState, [field]: value },
    }));
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center text-sm text-gray-500 border border-gray-100">
        Loading Sale Page settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#FF2865]" />
            Archive Sale Landing Page
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Control the hero copy, promotional coupon ticket, and SEO metadata shown on /sale.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/sale"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Preview /sale
          </a>
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C1917] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF2865] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
          <Sparkles className="w-4 h-4 text-[#FF2865]" />
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Hero Banner Content</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Eyebrow Badge</label>
            <input
              type="text"
              value={saleContent.hero.badge}
              onChange={(e) => updateHero('badge', e.target.value)}
              placeholder="e.g. Limited Time Event"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Main Headline (H1)</label>
            <input
              type="text"
              value={saleContent.hero.title}
              onChange={(e) => updateHero('title', e.target.value)}
              placeholder="e.g. The Archive Sale — Handcrafted Juttis"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Subtitle</label>
          <textarea
            rows={2}
            value={saleContent.hero.subtitle}
            onChange={(e) => updateHero('subtitle', e.target.value)}
            placeholder="Describe the sale event..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1C1917]"
          />
        </div>
      </div>

      {/* Promo / Coupon Ticket Section */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-[#FF2865]" />
            <div>
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Promo Code Ticket</h3>
              <p className="text-xs text-gray-500">Show or hide the copyable coupon ticket in the hero section.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => updatePromo('showCoupon', !saleContent.promo.showCoupon)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              saleContent.promo.showCoupon
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-gray-100 text-gray-600 border border-gray-200'
            }`}
          >
            {saleContent.promo.showCoupon ? (
              <>
                <Eye className="w-3.5 h-3.5" /> Visible on /sale
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" /> Hidden on /sale
              </>
            )}
          </button>
        </div>

        {saleContent.promo.showCoupon ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Offer Label</label>
              <input
                type="text"
                value={saleContent.promo.couponLabel}
                onChange={(e) => updatePromo('couponLabel', e.target.value)}
                placeholder="e.g. Extra 10% Off Code"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1C1917]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Coupon Code</label>
              <input
                type="text"
                value={saleContent.promo.couponCode}
                onChange={(e) => updatePromo('couponCode', e.target.value.toUpperCase())}
                placeholder="e.g. FESTIVE15"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-mono uppercase tracking-wider focus:outline-none focus:border-[#1C1917]"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-gray-50 border border-dashed border-gray-200 p-4 text-xs text-gray-500">
            The promo code ticket is currently hidden. Customers will see the Archive Sale headline and discounted items without any coupon banner.
          </div>
        )}
      </div>

      {/* Empty State & SEO */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider pb-3 border-b border-gray-100">
          SEO &amp; Empty State
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">SEO Meta Title</label>
            <input
              type="text"
              value={saleContent.seo.title}
              onChange={(e) => updateSeo('title', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Empty State Heading</label>
            <input
              type="text"
              value={saleContent.emptyState.title}
              onChange={(e) => updateEmptyState('title', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">SEO Meta Description</label>
            <textarea
              rows={2}
              value={saleContent.seo.description}
              onChange={(e) => updateSeo('description', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Empty State Subtitle</label>
            <textarea
              rows={2}
              value={saleContent.emptyState.subtitle}
              onChange={(e) => updateEmptyState('subtitle', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
