import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ShoppingBag, Loader2, Copy, Plus, Ticket, X, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';

// REDUX & API
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import { API_BASE_URL } from '../util/config';
import { fetchProductsSafely } from '../util/productApi';
import { getOptimizedImage } from '../util/imageUtils';
import SEO from '../components/seo/SEO';
import { getCollectionSchema, getBreadcrumbSchema } from '../components/seo/schemaUtils';
import { defaultSaleContent } from '../data/defaultSaleContent';

export default function Sale() {
  const dispatch = useDispatch();
  const topRef = useRef(null);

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

  const handleQuickAdd = (e, product) => {
    e.preventDefault(); 
    e.stopPropagation();
    if (!product.stock || !Array.isArray(product.stock)) return toast.error("Stock info unavailable");
    const availableSize = product.stock.find(s => s.quantity > 0);
    
    if (availableSize) {
       dispatch(addToCart({
          id: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          size: availableSize.size,
          quantity: 1,
          maxStock: availableSize.quantity
       }));
       toast.success(`Added Size ${availableSize.size} to Bag`);
    } else {
       toast.error("Sold Out");
    }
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
    <div className="bg-white min-h-screen pt-20" ref={topRef}>
      <SEO
        title={seo.title}
        description={seo.description}
        canonical="/sale"
        keywords="juttis on sale, ethnic footwear discount, bridal jutti offers, clearance mojris, designer jutti sale"
        schema={saleSchema}
      />

      {/* HERO SECTION - Minimal & Classy */}
      <section className="bg-[#fcf8f5] py-20 px-6 text-center relative overflow-hidden border-b border-[#f0ebe0]">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#1C1917 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
        
        <div className="relative z-10 max-w-2xl mx-auto animate-fade-up">
          {hero.badge && (
            <span className="text-[#FF2865] text-[10px] font-bold uppercase tracking-[0.3em] mb-4 block">{hero.badge}</span>
          )}
          <h1 className="text-5xl md:text-7xl font-serif text-[#1C1917] mb-6 tracking-tight">{hero.title}</h1>
          {hero.subtitle && (
            <p className="text-gray-500 text-sm md:text-base font-light mb-10 max-w-md mx-auto">
              {hero.subtitle}
            </p>
          )}

          {/* Coupon Ticket (CMS controlled) */}
          {promo.showCoupon && activeCouponCode && (
            <div onClick={copyCoupon} className="group cursor-pointer inline-flex items-center bg-white border border-[#1C1917] px-6 py-4 rounded-xl shadow-sm hover:shadow-md transition-all relative overflow-hidden">
               <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#FF2865]"></div>
               <div className="text-left mr-8">
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">{promo.couponLabel || 'Special Offer Code'}</p>
                  <p className="text-lg font-mono font-bold text-[#1C1917] tracking-widest group-hover:text-[#FF2865] transition-colors">{activeCouponCode}</p>
               </div>
               <div className="h-8 w-[1px] bg-gray-200 mx-4"></div>
               <span className="text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-[#1C1917] flex items-center gap-2">
                  <Copy size={14} /> Copy
               </span>
            </div>
          )}
        </div>
      </section>

      {/* FILTER BAR - Sticky & Clean */}
      <div className="sticky top-20 z-30 bg-white/90 backdrop-blur-md border-b border-gray-50 shadow-sm transition-all">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{displayedProducts.length} Treasures Found</p>
          
          <div className="flex flex-wrap justify-center gap-3 relative">
            
            {/* Size Filter */}
            <div className="relative">
              <button onClick={() => toggleDropdown('size')} className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-5 py-2.5 rounded-full border transition-all ${filters.size ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-transparent text-[#1C1917] border-gray-200 hover:border-[#1C1917]'}`}>
                Size {filters.size ? `(${filters.size})` : ''} <ChevronDown className="w-3 h-3" />
              </button>
              {activeDropdown === 'size' && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-white shadow-2xl rounded-xl p-3 border border-gray-100 grid grid-cols-3 gap-2 z-40 animate-fade-in">
                  {[36, 37, 38, 39, 40, 41].map(size => (
                    <button key={size} onClick={() => setFilter('size', size)} className={`py-2 text-xs font-bold rounded-md transition-colors ${filters.size === size ? 'bg-[#1C1917] text-white' : 'hover:bg-gray-50 text-gray-600'}`}>{size}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Price Filter */}
            <div className="relative">
              <button onClick={() => toggleDropdown('price')} className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-5 py-2.5 rounded-full border transition-all ${filters.priceRange ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-transparent text-[#1C1917] border-gray-200 hover:border-[#1C1917]'}`}>
                Price <ChevronDown className="w-3 h-3" />
              </button>
              {activeDropdown === 'price' && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white shadow-2xl rounded-xl p-2 border border-gray-100 flex flex-col gap-1 z-40 animate-fade-in">
                  {[
                    { label: 'Under ₹2000', value: 'under-2000' },
                    { label: '₹2000 - ₹3000', value: '2000-3000' },
                    { label: 'Above ₹3000', value: 'above-3000' }
                  ].map(option => (
                    <button key={option.value} onClick={() => setFilter('priceRange', option.value)} className={`py-3 px-4 text-left text-xs font-bold uppercase tracking-wide rounded-lg transition-colors ${filters.priceRange === option.value ? 'bg-[#f8f8f8] text-[#1C1917]' : 'text-gray-500 hover:bg-gray-50 hover:text-[#1C1917]'}`}>
                       {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Clear All */}
            {hasActiveFilters && (
              <button onClick={clearAllFilters} className="text-[10px] font-bold uppercase tracking-widest text-[#FF2865] hover:text-[#1C1917] ml-2 border-b border-[#FF2865] hover:border-[#1C1917] transition-all pb-0.5">
                 Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* --- PRODUCT GRID --- */}
      <div className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-16">
          
          {Array.isArray(displayedProducts) && displayedProducts.map((product) => {
            
            const pPrice = Number(product.price);
            const pOriginal = Number(product.originalPrice);
            const isOnSale = pOriginal > 0 && pOriginal > pPrice;
            const discount = isOnSale ? Math.round(((pOriginal - pPrice) / pOriginal) * 100) : 0;
            
            return (
                <Link to={`/product/${product.slug}`} key={product._id} className="group relative block cursor-pointer">
                
                {/* 🔴 DISCOUNT BADGE */}
                {isOnSale && (
                    <div className="absolute top-3 left-3 z-20 bg-[#FF2865] text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm shadow-sm">
                        -{discount}% Sale
                    </div>
                )}

                {/* Product Image - Soft Corners & Physics Transition */}
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#f4f4f4] mb-5">
                    <img 
                       src={getOptimizedImage(product.image, 500)} 
                       alt={product.name} 
                       className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" 
                    />
                    
                    {/* Quick Add Overlay */}
                    <div className="absolute inset-x-4 bottom-4 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out translate-y-4 group-hover:translate-y-0">
                        <button 
                           onClick={(e) => handleQuickAdd(e, product)} 
                           className="w-full bg-white/95 backdrop-blur-sm text-[#1C1917] py-3 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-lg hover:bg-[#1C1917] hover:text-white transition-colors flex items-center justify-center gap-2"
                        >
                           <ShoppingBag className="w-3 h-3" /> Quick Add
                        </button>
                    </div>
                </div>

                {/* Product Info */}
                <div className="text-center">
                    <h3 className="font-serif text-base text-[#1C1917] mb-1 group-hover:text-[#8B5E3C] transition-colors">{product.name}</h3>
                    <div className="flex items-center justify-center gap-3">
                        <span className="font-bold text-sm text-[#FF2865]">₹{pPrice.toLocaleString()}</span>
                        {isOnSale && (
                            <span className="text-xs text-gray-400 line-through">₹{pOriginal.toLocaleString()}</span>
                        )}
                    </div>
                </div>

                </Link>
            );
          })}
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
          <div className="text-center py-24">
            <h3 className="text-2xl font-serif text-[#1C1917] mb-2">Unable to load sale items.</h3>
            <p className="text-gray-400 text-sm mb-6">Please check your connection and try again.</p>
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="px-6 py-2.5 rounded-full bg-[#1C1917] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#FF2865] transition-colors cursor-pointer"
            >
              Retry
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