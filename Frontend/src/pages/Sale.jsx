import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Loader2, Copy, Tag, RotateCcw } from 'lucide-react';
import { toast } from 'react-hot-toast';

// REDUX & API
import { useSelector } from 'react-redux';
import { API_BASE_URL } from '../util/config';
import { fetchProductsSafely } from '../util/productApi';
import SEO from '../components/seo/SEO';
import { getCollectionSchema, getBreadcrumbSchema } from '../components/seo/schemaUtils';
import { defaultSaleContent } from '../data/defaultSaleContent';
import LuxuryProductCard from '../components/ProductCard';

export default function Sale() {
  const topRef = useRef(null);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);

  // --- STATE ---
  const [allProducts, setAllProducts] = useState([]);
  const [displayedProducts, setDisplayedProducts] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [cmsContent, setCmsContent] = useState(defaultSaleContent);

  // Filters
  const [filters, setFilters] = useState({
    size: null,
    priceRange: null, 
    category: null
  });

  // --- 0. FETCH CMS CONTENT ---
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/content`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.saleContent) {
          setCmsContent({
            hero: { ...defaultSaleContent.hero, ...(data.saleContent.hero || {}) },
            promo: { ...defaultSaleContent.promo, ...(data.saleContent.promo || {}) },
            seo: { ...defaultSaleContent.seo, ...(data.saleContent.seo || {}) },
            emptyState: { ...defaultSaleContent.emptyState, ...(data.saleContent.emptyState || {}) },
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load Sale CMS content, using defaults', err);
      });
  }, []);

  // --- 1. FETCH PRODUCTS ---
  useEffect(() => {
    let cancelled = false;
    const loadSaleProducts = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const data = await fetchProductsSafely({ pageNumber: 1, pageSize: 100 });
        if (cancelled) return;
        const productsList = data.products || [];
        const saleItems = productsList.filter((p) => Number(p.originalPrice) > Number(p.price));
        const baseList = saleItems.length > 0 ? saleItems : productsList;
        setAllProducts(baseList);
        setDisplayedProducts(applyFilters(baseList, filters));
      } catch (error) {
        console.error('Failed to fetch products', error);
        if (!cancelled) {
          setFetchError(error.message || 'Failed to load products');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    loadSaleProducts();
    window.scrollTo(0, 0);
    return () => { cancelled = true; };
  }, [retryCount]);

  // --- 2. FILTER LOGIC ---
  const applyFilters = (products, currentFilters) => {
      let result = [...products];

      if (currentFilters.size) {
        result = result.filter(p => 
          p.stock && p.stock.some(s => s.size === currentFilters.size && s.quantity > 0)
        );
      }
      if (currentFilters.category) {
        result = result.filter(p => p.category === currentFilters.category);
      }
      if (currentFilters.priceRange) {
        if (currentFilters.priceRange === 'under-2000') {
          result = result.filter(p => p.price < 2000);
        } else if (currentFilters.priceRange === '2000-3000') {
          result = result.filter(p => p.price >= 2000 && p.price <= 3000);
        } else if (currentFilters.priceRange === 'above-3000') {
          result = result.filter(p => p.price > 3000);
        }
      }
      return result;
  };

  useEffect(() => {
    setDisplayedProducts(applyFilters(allProducts, filters));
  }, [filters, allProducts]);


  // --- HANDLERS ---
  const toggleDropdown = (name) => setActiveDropdown(activeDropdown === name ? null : name);

  const setFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setActiveDropdown(null);
  };

  const clearAllFilters = () => {
    setFilters({ size: null, priceRange: null, category: null });
    setActiveDropdown(null);
  };

  const hero = cmsContent.hero || defaultSaleContent.hero;
  const promo = cmsContent.promo || defaultSaleContent.promo;
  const seo = cmsContent.seo || defaultSaleContent.seo;
  const emptyState = cmsContent.emptyState || defaultSaleContent.emptyState;
  const activeCouponCode = promo.couponCode ? promo.couponCode.trim() : '';

  const copyCoupon = () => {
    if (!activeCouponCode) return;
    navigator.clipboard.writeText(activeCouponCode);
    toast.success(`Code copied: ${activeCouponCode}`);
  };

  const hasActiveFilters = filters.size || filters.priceRange || filters.category;

  if (loading) {
     return (
        <div className="min-h-screen flex items-center justify-center bg-white">
           <Loader2 className="w-8 h-8 animate-spin text-[#1C1917]" />
        </div>
     );
  }

  const saleSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      getCollectionSchema(
        hero.title,
        hero.subtitle,
        '/sale'
      ),
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Archive Sale', url: '/sale' }
      ])
    ]
  };

  return (
    <div className="bg-white min-h-screen pt-24" ref={topRef}>
      <SEO
        title={seo.title}
        description={seo.description}
        canonical="/sale"
        keywords="juttis on sale, ethnic footwear discount, bridal jutti offers, clearance mojris, designer jutti sale"
        schema={saleSchema}
      />

      {/* COMPACT EDITORIAL HERO */}
      <header className="bg-[#FAF8F5] py-6 sm:py-8 px-4 sm:px-6 lg:px-12 border-b border-[#EAE0D0]">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#8B5E3C] font-semibold mb-2"
            >
              <Link to="/" className="hover:text-[#1C1917] transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3 opacity-50" />
              <span className="text-[#1C1917] font-bold">Archive Sale</span>
            </nav>

            {hero.badge && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EAE0D0] text-[#8B5E3C] text-[10px] font-bold uppercase tracking-[0.18em] mb-2.5">
                <Tag className="w-3 h-3 text-[#C5A059]" />
                <span>{hero.badge}</span>
              </div>
            )}

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif text-[#1C1917] tracking-tight leading-tight">
              {hero.title}
            </h1>
            {hero.subtitle && (
              <p className="text-stone-500 text-xs sm:text-sm font-light mt-1.5 max-w-xl">
                {hero.subtitle}
              </p>
            )}
          </div>

          {/* Coupon Ticket (CMS controlled) */}
          {promo.showCoupon && activeCouponCode && (
            <div
              onClick={copyCoupon}
              className="group cursor-pointer inline-flex items-center bg-white border border-[#1C1917] px-5 py-3.5 rounded-2xl shadow-xs hover:shadow-md transition-all relative overflow-hidden self-start lg:self-auto"
            >
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C5A059]" />
              <div className="text-left mr-6">
                <p className="text-[10px] text-stone-400 uppercase tracking-widest font-bold">
                  {promo.couponLabel || 'Special Offer Code'}
                </p>
                <p className="text-base sm:text-lg font-mono font-bold text-[#1C1917] tracking-widest group-hover:text-[#8B5E3C] transition-colors">
                  {activeCouponCode}
                </p>
              </div>
              <div className="h-8 w-[1px] bg-[#EAE0D0] mx-3" />
              <span className="text-xs font-bold uppercase tracking-widest text-stone-500 group-hover:text-[#1C1917] flex items-center gap-1.5">
                <Copy size={14} /> Copy
              </span>
            </div>
          )}
        </div>
      </header>

      {/* FILTER BAR - Clean Editorial Strip */}
      <div className="bg-white border-b border-stone-200/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap justify-between items-center gap-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">{displayedProducts.length} Treasures Found</p>
          
          <div className="flex flex-wrap items-center gap-2.5 relative">
            
            {/* Size Filter */}
            <div className="relative">
              <button onClick={() => toggleDropdown('size')} className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full border transition-all cursor-pointer ${filters.size ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-[#1C1917] border-stone-200 hover:border-[#1C1917]'}`}>
                Size {filters.size ? `(${filters.size})` : ''} <ChevronDown className="w-3 h-3" />
              </button>
              {activeDropdown === 'size' && (
                <div className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 w-48 bg-white shadow-2xl rounded-xl p-3 border border-stone-100 grid grid-cols-3 gap-2 z-40 animate-fade-in">
                  {[36, 37, 38, 39, 40, 41].map(size => (
                    <button key={size} onClick={() => setFilter('size', size)} className={`py-2 text-xs font-bold rounded-md transition-colors cursor-pointer ${filters.size === size ? 'bg-[#1C1917] text-white' : 'hover:bg-stone-50 text-stone-600'}`}>{size}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Price Filter */}
            <div className="relative">
              <button onClick={() => toggleDropdown('price')} className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full border transition-all cursor-pointer ${filters.priceRange ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-[#1C1917] border-stone-200 hover:border-[#1C1917]'}`}>
                Price <ChevronDown className="w-3 h-3" />
              </button>
              {activeDropdown === 'price' && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white shadow-2xl rounded-xl p-2 border border-stone-100 flex flex-col gap-1 z-40 animate-fade-in">
                  {[
                    { label: 'Under ₹2000', value: 'under-2000' },
                    { label: '₹2000 - ₹3000', value: '2000-3000' },
                    { label: 'Above ₹3000', value: 'above-3000' }
                  ].map(option => (
                    <button key={option.value} onClick={() => setFilter('priceRange', option.value)} className={`py-3 px-4 text-left text-xs font-bold uppercase tracking-wide rounded-lg transition-colors cursor-pointer ${filters.priceRange === option.value ? 'bg-stone-100 text-[#1C1917]' : 'text-stone-500 hover:bg-stone-50 hover:text-[#1C1917]'}`}>
                       {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Clear All */}
            {hasActiveFilters && (
              <button onClick={clearAllFilters} className="text-[10px] font-bold uppercase tracking-widest text-[#FF2865] hover:text-[#1C1917] ml-1 border-b border-[#FF2865] hover:border-[#1C1917] transition-all pb-0.5 cursor-pointer">
                 Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* --- PRODUCT GRID --- */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-12">
          {Array.isArray(displayedProducts) &&
            displayedProducts.map((product, idx) => (
              <LuxuryProductCard
                key={product._id}
                product={product}
                wishlist={wishlistItems}
                isLcp={idx < 4}
              />
            ))}
        </div>

        {/* --- END MARKER --- */}
        {displayedProducts.length > 0 && (
          <div className="text-center mt-20 mb-8">
            <div className="flex items-center justify-center gap-4 opacity-20">
              <div className="h-[1px] w-12 bg-black"></div>
              <span className="text-[9px] uppercase tracking-[0.3em] font-serif">End</span>
              <div className="h-[1px] w-12 bg-black"></div>
            </div>
          </div>
        )}

        {/* Error State */}
        {fetchError && !loading && (
          <div className="text-center py-20 bg-[#FAF8F5] rounded-3xl border border-[#EAE0D0] max-w-md mx-auto px-6">
            <h3 className="text-2xl font-serif text-[#1C1917] mb-2">Unable to load sale items.</h3>
            <p className="text-stone-500 text-xs mb-6">Please check your connection and try again.</p>
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C1917] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#8B5E3C] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!fetchError && (!displayedProducts || displayedProducts.length === 0) && !loading && (
          <div className="text-center py-32 opacity-0 animate-fade-in forwards" style={{animationDelay: '0.2s'}}>
            <h3 className="text-2xl font-serif text-[#1C1917] mb-2">{emptyState.title}</h3>
            <p className="text-gray-400 text-sm mb-6">{emptyState.subtitle}</p>
            {hasActiveFilters && (
              <button onClick={clearAllFilters} className="text-[#1C1917] border-b border-[#1C1917] pb-1 hover:text-[#FF2865] hover:border-[#FF2865] transition-all text-xs font-bold uppercase tracking-widest">
                  Clear Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}