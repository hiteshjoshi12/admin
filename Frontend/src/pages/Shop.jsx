import { useEffect, useState, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  X,
  ChevronDown,
  ChevronRight,
  SlidersHorizontal,
  Check,
  Sparkles,
  Crown,
  Sun,
  Tag,
  RotateCcw,
} from "lucide-react";

// REDUX IMPORTS
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../redux/productSlice";
import SEO from "../components/seo/SEO";
import seoCopy from "@shared/seoCopy.json";
import { getCollectionSchema, getBreadcrumbSchema } from "../components/seo/schemaUtils";
import LuxuryProductCard from "../components/ProductCard";

export default function Shop() {
  const dispatch = useDispatch();
  const topRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const isNewArrival = searchParams.get("isNewArrival") === "true";
  const keyword = searchParams.get("keyword") || "";
  const urlCategory = searchParams.get("category") || "";

  // Redux State
  const { items: reduxProducts, loading, error, total } = useSelector((state) => state.products);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);

  // Local State
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [sortOption, setSortOption] = useState("newest");
  const [retryCount, setRetryCount] = useState(0);
  const [filters, setFilters] = useState({
    category: [],
    size: [],
    priceRange: null,
  });

  useEffect(() => {
    const activeCategories =
      filters.category.length > 0
        ? filters.category
        : urlCategory
          ? urlCategory.split(",").filter(Boolean)
          : [];

    dispatch(
      fetchProducts({
        pageNumber: 1,
        pageSize: 100,
        keyword,
        category: activeCategories,
        size: filters.size,
        priceRange: filters.priceRange,
        sort: sortOption,
        isNewArrival,
      })
    );
  }, [dispatch, filters, sortOption, isNewArrival, keyword, urlCategory, retryCount]);

  const allProducts = reduxProducts || [];
  const activeFilterCount =
    filters.category.length + filters.size.length + (filters.priceRange ? 1 : 0);

  const toggleFilter = (type, value) => {
    setFilters((prev) => {
      const current = prev[type];
      if (Array.isArray(current)) {
        const isSelected = current.includes(value);
        return {
          ...prev,
          [type]: isSelected ? current.filter((i) => i !== value) : [...current, value],
        };
      }
      return { ...prev, [type]: current === value ? null : value };
    });
  };

  const clearFilters = () => {
    setFilters({ category: [], size: [], priceRange: null });
    if (isNewArrival || keyword || urlCategory) {
      setSearchParams({});
    }
  };

  const handleSortChange = (e) => {
    setSortOption(e.target.value);
  };

  if (error) {
    return (
      <div className="min-h-[75vh] bg-[#FAF8F5] flex flex-col items-center justify-center gap-4 px-6 text-center pt-24">
        <p className="text-lg font-serif text-[#1C1917]">Unable to load products right now.</p>
        <p className="text-xs text-stone-500 max-w-sm">Please check your connection and try again.</p>
        <button
          onClick={() => setRetryCount((c) => c + 1)}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C1917] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#8B5E3C] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  const shopSchema = {
    "@context": "https://schema.org",
    "@graph": [
      getCollectionSchema(
        "The Collection — Handcrafted Juttis",
        "Explore our handcrafted collection of premium footwear designed for elegance and all-day comfort.",
        "/shop"
      ),
      getBreadcrumbSchema([
        { name: "Home", url: "/" },
        { name: "Shop", url: "/shop" },
      ]),
    ],
  };

  return (
    <div className="bg-white min-h-screen pt-24" ref={topRef}>
      <SEO
        title={seoCopy.routes["/shop"].title}
        description={seoCopy.routes["/shop"].metaDescription}
        canonical="/shop"
        keywords="handcrafted juttis collection, designer juttis, bridal mojris, everyday ethnic flats, punjabi jutti shop, double cushioned flats"
        schema={shopSchema}
      />

      {/* COMPACT EDITORIAL HEADER */}
      <header className="bg-[#FAF8F5] border-b border-[#EAE0D0] py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#8B5E3C] font-semibold mb-2"
            >
              <Link to="/" className="hover:text-[#1C1917] transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3 opacity-50" />
              <span className="text-[#1C1917] font-bold">The Collection</span>
            </nav>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif text-[#1C1917] tracking-tight leading-tight">
              {keyword ? `Search: "${keyword}"` : seoCopy.routes["/shop"].h1}
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1.5 max-w-xl">
              Handcrafted Punjabi juttis with genuine leather soles and double-cushioned comfort.
            </p>
          </div>

          {/* Quick Collection Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/collection/bridal"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white border border-[#EAE0D0] text-[#1C1917] hover:border-[#8B5E3C] hover:text-[#8B5E3C] transition-colors shadow-2xs"
            >
              <Crown className="w-3 h-3 text-[#C5A059]" /> Bridal
            </Link>
            <Link
              to="/collection/festive"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white border border-[#EAE0D0] text-[#1C1917] hover:border-[#C5A059] hover:text-[#8B5E3C] transition-colors shadow-2xs"
            >
              <Sparkles className="w-3 h-3 text-[#C5A059]" /> Festive
            </Link>
            <Link
              to="/collection/casual"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white border border-[#EAE0D0] text-[#1C1917] hover:border-[#1C1917] transition-colors shadow-2xs"
            >
              <Sun className="w-3 h-3 text-[#8B5E3C]" /> Everyday Chic
            </Link>
            <Link
              to="/sale"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-[#1C1917] text-white hover:bg-[#8B5E3C] transition-colors shadow-2xs"
            >
              <Tag className="w-3 h-3 text-[#C5A059]" /> Archive Sale
            </Link>
          </div>
        </div>
      </header>

      {/* TOOLBAR */}
      <div className="border-b border-[#EAE0D0]/80 bg-white">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#EAE0D0] bg-[#FAF8F5] text-[10px] font-bold uppercase tracking-widest text-[#1C1917] hover:border-[#1C1917] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3 text-[#8B5E3C]" /> Filters
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#1C1917] text-white text-[9px] flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
              {loading && allProducts.length === 0 ? "Loading..." : `${total} Styles`}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400 hidden sm:inline">Sort by</span>
            <div className="relative">
              <select
                value={sortOption}
                onChange={handleSortChange}
                className="appearance-none bg-[#FAF8F5] border border-[#EAE0D0] hover:border-[#1C1917] rounded-full py-1.5 pl-3.5 pr-8 text-[10px] font-bold uppercase tracking-widest text-[#1C1917] cursor-pointer outline-none transition-colors"
              >
                <option value="newest">New Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none text-stone-500" />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN BODY: SIDEBAR + PRODUCT GRID */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex gap-8 xl:gap-12 items-start">
        {/* DESKTOP SIDEBAR FILTERS */}
        <aside className="hidden lg:block w-60 shrink-0 sticky top-24 bg-[#FAF8F5] border border-[#EAE0D0] rounded-2xl p-5 max-h-[calc(100vh-115px)] overflow-y-auto scrollbar-hide">
          <FilterContent filters={filters} toggleFilter={toggleFilter} clearFilters={clearFilters} />
        </aside>

        {/* PRODUCT GRID AREA */}
        <div className="flex-1 min-w-0 min-h-[60vh]">
          {/* Active Filter Pills */}
          {(activeFilterCount > 0 || isNewArrival || keyword || urlCategory) && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {filters.category.map((cat) => (
                <button
                  key={cat}
                  onClick={() => toggleFilter("category", cat)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#EAE0D0] text-[11px] font-medium text-[#1C1917] hover:border-[#1C1917] cursor-pointer"
                >
                  {cat} <X className="w-3 h-3 text-stone-400" />
                </button>
              ))}
              {filters.size.map((sz) => (
                <button
                  key={sz}
                  onClick={() => toggleFilter("size", sz)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#EAE0D0] text-[11px] font-medium text-[#1C1917] hover:border-[#1C1917] cursor-pointer"
                >
                  EU {sz} <X className="w-3 h-3 text-stone-400" />
                </button>
              ))}
              {filters.priceRange && (
                <button
                  onClick={() => toggleFilter("priceRange", filters.priceRange)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#EAE0D0] text-[11px] font-medium text-[#1C1917] hover:border-[#1C1917] cursor-pointer"
                >
                  {filters.priceRange} <X className="w-3 h-3 text-stone-400" />
                </button>
              )}
              <button
                onClick={clearFilters}
                className="text-[11px] font-bold uppercase tracking-wider text-[#8B5E3C] hover:text-[#1C1917] ml-1 cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {/* PRODUCT GRID */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-11">
            {allProducts.map((product, idx) => (
              <LuxuryProductCard
                key={product._id}
                product={product}
                wishlist={wishlistItems}
                isLcp={idx < 4}
              />
            ))}

            {loading && allProducts.length === 0 && [...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
          </div>

          {/* EMPTY STATE */}
          {!loading && allProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-[#FAF8F5] rounded-3xl border border-[#EAE0D0] mt-4">
              <h3 className="text-2xl font-serif text-[#1C1917] mb-2">No matches found</h3>
              <p className="text-stone-500 text-sm mb-6 font-light">Try adjusting or clearing your active filters.</p>
              <button
                onClick={clearFilters}
                className="px-6 py-2.5 rounded-full bg-[#1C1917] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#8B5E3C] transition-colors cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}

          {/* CATALOG FOOTER */}
          {!loading && allProducts.length > 0 && (
            <div className="text-center mt-16 mb-8">
              <div className="flex items-center justify-center gap-4 opacity-45">
                <div className="h-[1px] w-14 bg-[#8B5E3C]" />
                <span className="text-[10px] uppercase tracking-[0.28em] font-serif italic text-stone-600">
                  Showing All {allProducts.length} Handcrafted Styles
                </span>
                <div className="h-[1px] w-14 bg-[#8B5E3C]" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE FILTER DRAWER */}
      <div className={`fixed inset-0 z-50 flex lg:hidden ${isMobileFilterOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div
          className={`absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-500 ${
            isMobileFilterOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsMobileFilterOpen(false)}
        />
        <div
          className={`relative bg-[#FAF8F5] w-[88%] max-w-sm h-full shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isMobileFilterOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="px-6 py-5 border-b border-[#EAE0D0] bg-white flex justify-between items-center">
            <h2 className="font-serif text-xl text-[#1C1917]">Refine Selection</h2>
            <button
              onClick={() => setIsMobileFilterOpen(false)}
              className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
              aria-label="Close filters"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 h-[calc(100%-136px)]">
            <FilterContent filters={filters} toggleFilter={toggleFilter} clearFilters={clearFilters} />
          </div>
          <div className="absolute bottom-0 left-0 w-full p-4 bg-white border-t border-[#EAE0D0]">
            <button
              onClick={() => setIsMobileFilterOpen(false)}
              className="w-full bg-[#1C1917] text-white py-3.5 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-[#8B5E3C] transition-colors cursor-pointer"
            >
              View {total} Results
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterContent({ filters, toggleFilter, clearFilters }) {
  const categories = ["Bridal", "Festive", "Everyday", "Limited Edition", "Office", "Party", "Casual"];
  const prices = [
    { label: "Under ₹2,500", value: "under-2500" },
    { label: "₹2,500 – ₹5,000", value: "2500-5000" },
    { label: "Above ₹5,000", value: "above-5000" },
  ];
  const sizes = [36, 37, 38, 39, 40, 41];

  return (
    <div className="space-y-8">
      {/* Category */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B5E3C] mb-3.5">Category</h3>
        <div className="space-y-2.5">
          {categories.map((cat) => {
            const active = filters.category.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleFilter("category", cat)}
                className="flex items-center gap-2.5 w-full text-left group cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                    active
                      ? "bg-[#1C1917] border-[#1C1917] text-white"
                      : "bg-white border-[#D6CEC2] group-hover:border-[#1C1917]"
                  }`}
                >
                  {active && <Check className="w-2.5 h-2.5" />}
                </span>
                <span className={`text-xs sm:text-sm ${active ? "text-[#1C1917] font-semibold" : "text-stone-600 group-hover:text-[#1C1917]"}`}>
                  {cat}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price */}
      <div className="pt-6 border-t border-[#EAE0D0]">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B5E3C] mb-3.5">Price</h3>
        <div className="space-y-2.5">
          {prices.map((p) => {
            const active = filters.priceRange === p.value;
            return (
              <button
                key={p.value}
                onClick={() => toggleFilter("priceRange", p.value)}
                className="flex items-center gap-2.5 w-full text-left group cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                    active
                      ? "bg-[#1C1917] border-[#1C1917] text-white"
                      : "bg-white border-[#D6CEC2] group-hover:border-[#1C1917]"
                  }`}
                >
                  {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </span>
                <span className={`text-xs sm:text-sm ${active ? "text-[#1C1917] font-semibold" : "text-stone-600 group-hover:text-[#1C1917]"}`}>
                  {p.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div className="pt-6 border-t border-[#EAE0D0]">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B5E3C] mb-3.5">Size (EU)</h3>
        <div className="grid grid-cols-3 gap-2">
          {sizes.map((size) => {
            const active = filters.size.includes(size);
            return (
              <button
                key={size}
                onClick={() => toggleFilter("size", size)}
                className={`h-9 w-full flex items-center justify-center text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1C1917] text-white border-[#1C1917]"
                    : "bg-white text-stone-600 border-[#EAE0D0] hover:border-[#1C1917] hover:text-[#1C1917]"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {(filters.category.length > 0 || filters.size.length > 0 || filters.priceRange) && (
        <button
          onClick={clearFilters}
          className="w-full py-2.5 rounded-full border border-[#1C1917] text-[10px] font-bold text-[#1C1917] uppercase tracking-widest hover:bg-[#1C1917] hover:text-white transition-colors cursor-pointer"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] bg-[#F2ECE1] mb-3 rounded-2xl" />
      <div className="h-3 bg-[#F2ECE1] w-1/3 mb-2 rounded" />
      <div className="h-4 bg-[#F2ECE1] w-3/4 mb-1.5 rounded" />
      <div className="h-3 bg-[#F2ECE1] w-1/4 rounded" />
    </div>
  );
}
