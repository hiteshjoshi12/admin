import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  Loader2,
  Sparkles,
  HeartHandshake,
  Ruler,
  Crown,
  Sun,
  Tag,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

// REDUX
import { useSelector } from "react-redux";
import { fetchProductsSafely } from "../util/productApi";
import SEO from "../components/seo/SEO";
import { getCollectionSchema, getBreadcrumbSchema } from "../components/seo/schemaUtils";
import FestiveCollection from "./FestiveCollection";
import LuxuryProductCard from "../components/ProductCard";
import seoCopy from "@shared/seoCopy.json";

const collectionConfig = {
  bridal: {
    title: "The Bridal Edit",
    subtitle: "Handcrafted royal zardozi, pearls & double-cushioned comfort for every wedding ceremony.",
    theme: "bg-[#FAF8F5]",
    headerBg: "bg-[#FBF6F1]",
    text: "text-[#1C1917]",
    accentText: "text-[#8B5E3C]",
    badgeIcon: Crown,
  },
  festive: {
    title: "The Festive Edit",
    subtitle: "Celebration & occasion mojris designed for weddings, sangeet nights, and festive galas.",
    theme: "bg-[#FAF8F5]",
    headerBg: "bg-[#FBF8F2]",
    text: "text-[#1C1917]",
    accentText: "text-[#8B5E3C]",
    badgeIcon: Sparkles,
  },
  casual: {
    title: "Everyday Chic",
    subtitle: "Effortless handcrafted flats with breathable leather soles for workdays and relaxed outings.",
    theme: "bg-[#FAF8F5]",
    headerBg: "bg-[#F9F7F3]",
    text: "text-[#1C1917]",
    accentText: "text-[#8B5E3C]",
    badgeIcon: Sun,
  },
  default: {
    title: "Curated Collection",
    subtitle: "Browse our handcrafted selection of artisanal footwear designed for all-day elegance.",
    theme: "bg-[#FAF8F5]",
    headerBg: "bg-[#FAF8F5]",
    text: "text-[#1C1917]",
    accentText: "text-[#8B5E3C]",
    badgeIcon: Sparkles,
  },
};

const collectionGuides = {
  bridal: {
    heading: "Bridal Footwear Craft & Styling Guide",
    subheading: "Designed for royal wedding ceremonies, pheras, and all-day celebrations.",
    cards: [
      {
        icon: Sparkles,
        title: "Heirloom Embroidery",
        desc: "Each bridal pair features intricate zardozi, dabka, cut-dana, and pearl beadwork hand-stitched by master artisans onto rich velvet and pure silk bases.",
      },
      {
        icon: HeartHandshake,
        title: "10+ Hour Bite-Free Comfort",
        desc: "Engineered with our signature double-cushioned memory foam footbed and soft genuine leather lining, eliminating shoe bites for all-day ceremony wear.",
      },
      {
        icon: Ruler,
        title: "Bridal Sizing & Concierge Advice",
        desc: "Handcrafted juttis mold gently to your feet. For broad feet or half-sizes, size up by 1 EU size. Explore our detailed size guide or connect with our bridal concierge.",
        link: "/size-chart",
        linkText: "View Size Guide",
      },
    ],
  },
  casual: {
    heading: "Everyday Chic & Office Wear Guide",
    subheading: "Effortless handcrafted comfort for daily rotations and modern ethnic styling.",
    cards: [
      {
        icon: Sparkles,
        title: "Subtle Handcrafted Accents",
        desc: "Features delicate threadwork, subtle bead details, and versatile neutral tones that blend seamlessly with both ethnic wear and western casuals.",
      },
      {
        icon: HeartHandshake,
        title: "Breathable Genuine Leather",
        desc: "Pure leather footbeds and soft textile linings that breathe naturally, keeping your feet comfortable and cool throughout long workdays.",
      },
      {
        icon: Ruler,
        title: "Day-to-Night Fit",
        desc: "True to size fit that contours to your foot shape after the first wear. Step out in style with kurtis, straight trousers, or relaxed denim.",
        link: "/size-chart",
        linkText: "Find Your Everyday Fit",
      },
    ],
  },
};

export default function Collection() {
  const { category } = useParams();

  if (category?.toLowerCase() === "sale") {
    return <Navigate to="/sale" replace />;
  }

  if (category?.toLowerCase() === "festive") {
    return <FestiveCollection />;
  }

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [sortOption, setSortOption] = useState("newest");

  const config = collectionConfig[category?.toLowerCase()] || collectionConfig.default;
  const BadgeIcon = config.badgeIcon || Sparkles;
  const { items: wishlistItems } = useSelector((state) => state.wishlist);

  useEffect(() => {
    let cancelled = false;
    const fetchProducts = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const data = await fetchProductsSafely({
          category,
          pageSize: 100,
          sort: sortOption,
        });
        if (!cancelled) {
          setProducts(data.products || []);
        }
      } catch (err) {
        console.error("Failed to fetch products", err);
        if (!cancelled) {
          setFetchError(err.message || "Failed to load products");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [category, sortOption, retryCount]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sortOption === "price-low") return a.price - b.price;
    if (sortOption === "price-high") return b.price - a.price;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const isBridal = category?.toLowerCase() === "bridal";
  const isCasual = category?.toLowerCase() === "casual";
  const routeKey = `/collection/${category?.toLowerCase()}`;
  const seoData = seoCopy.routes[routeKey] || {};

  const seoTitle =
    seoData.title ||
    (isBridal
      ? "Bridal Juttis for Wedding & Lehenga | Beads and Bloom"
      : isCasual
        ? "Casual Juttis for Women | Beads and Bloom"
        : `${config.title} — Handcrafted Juttis | Beads and Bloom`);

  const seoDescription =
    seoData.metaDescription ||
    (isBridal
      ? "Handcrafted bridal juttis with pearl, zardozi and floral embroidery for your wedding lehenga. Pure leather soles. COD in India, 2-4 day delivery."
      : isCasual
        ? "Handcrafted casual Punjabi juttis for everyday wear, with pure leather soles and double-padded comfort. COD in India, 2-4 day delivery."
        : config.subtitle);

  const h1Text = seoData.h1 || config.title;
  const badgeText = seoData.badge || config.title;

  const seoKeywords = isBridal
    ? "bridal juttis, wedding juttis online, bridal mojaris, punjabi bridal jutti, dulhan footwear, embroidered wedding juttis, bridal shoes india"
    : "casual juttis, everyday juttis, daily wear footwear women, ethnic flat juttis, soft leather punjabi juttis, comfortable work flats";

  const collectionSchema = {
    "@context": "https://schema.org",
    "@graph": [
      getCollectionSchema(config.title, config.subtitle, `/collection/${category}`),
      getBreadcrumbSchema([
        { name: "Home", url: "/" },
        { name: "Shop", url: "/shop" },
        { name: config.title, url: `/collection/${category}` },
      ]),
    ],
  };

  return (
    <div className="min-h-screen bg-white pt-24">
      <SEO
        title={seoTitle}
        description={seoDescription}
        canonical={`/collection/${category}`}
        keywords={seoKeywords}
        schema={collectionSchema}
      />

      {/* COMPACT EDITORIAL HEADER */}
      <header className={`${config.headerBg} border-b border-[#EAE0D0] py-6 sm:py-8 px-4 sm:px-6 lg:px-12`}>
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#8B5E3C] font-semibold mb-2"
            >
              <Link to="/" className="hover:text-[#1C1917] transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3 opacity-50" />
              <Link to="/shop" className="hover:text-[#1C1917] transition-colors">Shop</Link>
              <ChevronRight className="w-3 h-3 opacity-50" />
              <span className="text-[#1C1917] font-bold">{badgeText}</span>
            </nav>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EAE0D0] text-[#8B5E3C] text-[10px] font-bold uppercase tracking-[0.18em] mb-2.5">
              <BadgeIcon className="w-3 h-3 text-[#C5A059]" />
              <span>{badgeText}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#1C1917] leading-tight tracking-tight">
              {h1Text}
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1.5 max-w-xl">
              {config.subtitle}
            </p>
          </div>

          {/* Quick Edit Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white border border-[#EAE0D0] text-[#1C1917] hover:border-[#1C1917] transition-colors shadow-2xs"
            >
              All Juttis
            </Link>
            {!isBridal && (
              <Link
                to="/collection/bridal"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white border border-[#EAE0D0] text-[#1C1917] hover:border-[#8B5E3C] transition-colors shadow-2xs"
              >
                <Crown className="w-3 h-3 text-[#C5A059]" /> Bridal
              </Link>
            )}
            <Link
              to="/collection/festive"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white border border-[#EAE0D0] text-[#1C1917] hover:border-[#C5A059] transition-colors shadow-2xs"
            >
              <Sparkles className="w-3 h-3 text-[#C5A059]" /> Festive
            </Link>
            {!isCasual && (
              <Link
                to="/collection/casual"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-white border border-[#EAE0D0] text-[#1C1917] hover:border-[#1C1917] transition-colors shadow-2xs"
              >
                <Sun className="w-3 h-3 text-[#8B5E3C]" /> Everyday Chic
              </Link>
            )}
            <Link
              to="/sale"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-[#1C1917] text-white hover:bg-[#8B5E3C] transition-colors shadow-2xs"
            >
              <Tag className="w-3 h-3 text-[#C5A059]" /> Sale
            </Link>
          </div>
        </div>
      </header>

      {/* COLLECTION TOOLBAR */}
      <div className="border-b border-[#EAE0D0]/80 bg-white">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 py-3 flex justify-between items-center gap-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
            {loading ? "Loading..." : `${products.length} ${products.length === 1 ? "Design" : "Designs"}`}
          </span>

          <div className="flex items-center gap-2.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400 hidden sm:inline">Sort by</span>
            <div className="relative">
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="appearance-none bg-[#FAF8F5] border border-[#EAE0D0] hover:border-[#1C1917] rounded-full py-1.5 pl-3.5 pr-8 text-[10px] font-bold uppercase tracking-widest text-[#1C1917] cursor-pointer outline-none transition-colors"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none text-stone-500" />
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCT GRID */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#C5A059]" />
            <p className="text-xs uppercase tracking-widest text-stone-400 font-medium">Loading Designs...</p>
          </div>
        ) : fetchError ? (
          <div className="text-center py-20 bg-[#FAF8F5] rounded-3xl border border-[#EAE0D0] max-w-md mx-auto px-6">
            <h3 className="text-2xl font-serif text-[#1C1917] mb-2">Unable to load products</h3>
            <p className="text-xs text-stone-500 mb-6">Please check your connection and try again.</p>
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C1917] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#8B5E3C] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 bg-[#FAF8F5] rounded-3xl border border-[#EAE0D0]">
            <h3 className="text-2xl font-serif text-[#1C1917] mb-2">No designs found</h3>
            <p className="text-sm text-stone-500 mb-6 font-light">Check back soon for new handcrafted arrivals.</p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C1917] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#8B5E3C] transition-colors"
            >
              Browse All Juttis <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-12">
            {sortedProducts.map((product, idx) => (
              <LuxuryProductCard
                key={product._id}
                product={product}
                wishlist={wishlistItems}
                craftLabel={isBridal ? "Bridal Craft" : isCasual ? "Everyday Chic" : undefined}
                isLcp={idx < 4}
              />
            ))}
          </div>
        )}

        {/* END MARKER */}
        {!loading && products.length > 0 && (
          <div className="flex items-center justify-center gap-4 opacity-45 mt-16">
            <div className="h-[1px] w-14 bg-[#8B5E3C]" />
            <span className="text-[10px] uppercase tracking-[0.28em] font-serif italic text-stone-600">
              End of {badgeText}
            </span>
            <div className="h-[1px] w-14 bg-[#8B5E3C]" />
          </div>
        )}

        {/* CRAFTSMANSHIP & OCCASION GUIDE (BELOW PRODUCTS) */}
        {collectionGuides[category?.toLowerCase()] && (
          <section className="mt-20 pt-14 border-t border-[#EAE0D0]" aria-label="Craftsmanship & Occasion Guide">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C5A059] block mb-2">
                Buying &amp; Styling Considerations
              </span>
              <h2 className="text-2xl md:text-3xl font-serif text-[#1C1917] mb-2">
                {collectionGuides[category?.toLowerCase()].heading}
              </h2>
              <p className="text-sm text-stone-500 font-light">
                {collectionGuides[category?.toLowerCase()].subheading}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {collectionGuides[category?.toLowerCase()].cards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <div
                    key={idx}
                    className="bg-[#FAF8F5] p-6 rounded-2xl border border-[#EAE0D0] flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-full bg-white text-[#C5A059] flex items-center justify-center mb-4 border border-[#EAE0D0]">
                        <Icon className="w-4 h-4 stroke-[1.75]" />
                      </div>
                      <h3 className="font-serif text-lg text-[#1C1917] mb-2">{card.title}</h3>
                      <p className="text-xs text-stone-600 leading-relaxed font-light">{card.desc}</p>
                    </div>
                    {card.link && (
                      <div className="mt-4 pt-3 border-t border-[#EAE0D0]/70">
                        <Link
                          to={card.link}
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8B5E3C] hover:text-[#1C1917] transition-colors"
                        >
                          {card.linkText} <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* EXPLORE OTHER COLLECTIONS */}
        <section className="mt-20 pt-14 border-t border-[#EAE0D0]" aria-label="Other Collections">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C5A059] block mb-1.5">
              Curated Edits
            </span>
            <h2 className="text-2xl md:text-3xl font-serif text-[#1C1917]">
              Explore Other Collections
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {!isBridal && (
              <Link
                to="/collection/bridal"
                className="p-6 rounded-2xl bg-[#FAF8F5] border border-[#EAE0D0] hover:border-[#C5A059] transition-all text-center group"
              >
                <Crown className="w-4 h-4 text-[#C5A059] mx-auto mb-2" />
                <h3 className="font-serif text-lg text-[#1C1917] group-hover:text-[#8B5E3C] transition-colors mb-1">
                  The Bridal Edit
                </h3>
                <p className="text-xs text-stone-500">Royal Zardozi &amp; Wedding Mojris</p>
                <span className="inline-flex items-center gap-1 mt-3 text-[10px] font-bold uppercase tracking-widest text-[#8B5E3C]">
                  Explore Edit <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            )}
            <Link
              to="/collection/festive"
              className="p-6 rounded-2xl bg-[#FAF8F5] border border-[#EAE0D0] hover:border-[#C5A059] transition-all text-center group"
            >
              <Sparkles className="w-4 h-4 text-[#C5A059] mx-auto mb-2" />
              <h3 className="font-serif text-lg text-[#1C1917] group-hover:text-[#8B5E3C] transition-colors mb-1">
                The Festive Edit
              </h3>
              <p className="text-xs text-stone-500">Celebration &amp; Sangeet Footwear</p>
              <span className="inline-flex items-center gap-1 mt-3 text-[10px] font-bold uppercase tracking-widest text-[#8B5E3C]">
                Explore Edit <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
            {!isCasual && (
              <Link
                to="/collection/casual"
                className="p-6 rounded-2xl bg-[#FAF8F5] border border-[#EAE0D0] hover:border-[#C5A059] transition-all text-center group"
              >
                <Sun className="w-4 h-4 text-[#C5A059] mx-auto mb-2" />
                <h3 className="font-serif text-lg text-[#1C1917] group-hover:text-[#8B5E3C] transition-colors mb-1">
                  Everyday Chic
                </h3>
                <p className="text-xs text-stone-500">Casual &amp; Office Wear Juttis</p>
                <span className="inline-flex items-center gap-1 mt-3 text-[10px] font-bold uppercase tracking-widest text-[#8B5E3C]">
                  Explore Edit <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            )}
            <Link
              to="/shop"
              className="p-6 rounded-2xl bg-[#1C1917] text-white hover:bg-[#8B5E3C] transition-all text-center group flex flex-col justify-center"
            >
              <h3 className="font-serif text-lg text-white mb-1">Complete Catalog</h3>
              <p className="text-xs text-stone-300">Browse All Handcrafted Pairs</p>
              <span className="inline-flex items-center justify-center gap-1 mt-3 text-[10px] font-bold uppercase tracking-widest text-[#C5A059] group-hover:text-white">
                Shop All <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
