import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles, Award, Star, ShoppingBag, Check } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { toggleWishlistAPI, toggleWishlistLocal } from '../redux/wishlistSlice';
import { addToCart } from '../redux/cartSlice';
import { getOptimizedImage, getImageSrcSet } from '../util/imageUtils';

export default function LuxuryProductCard({
  product,
  wishlist = [],
  craftLabel,
  isLcp = false,
}) {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const [addedSize, setAddedSize] = useState(null);

  const isWishlisted = Array.isArray(wishlist) && wishlist.some((item) => item._id === product._id);
  const stockList = Array.isArray(product.stock) ? product.stock : [];
  const availableSizes = stockList.filter((s) => Number(s.quantity) > 0);
  const isOutOfStock = product.totalStock === 0 || (stockList.length > 0 && availableSizes.length === 0);

  const optimizedMain = getOptimizedImage(product.image, 600);
  const srcSetMain = getImageSrcSet(product.image, [360, 480, 600, 800]);
  const optimizedHover = product.images?.[1] ? getOptimizedImage(product.images[1], 600) : optimizedMain;

  const hasDiscount = Number(product.originalPrice) > Number(product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const primaryCategory = Array.isArray(product.category)
    ? product.category[0]
    : typeof product.category === 'string'
      ? product.category
      : '';

  const displayTag = craftLabel || primaryCategory || 'Handcrafted';

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (userInfo) {
      dispatch(toggleWishlistAPI(product))
        .unwrap()
        .then(() => toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist'));
    } else {
      dispatch(toggleWishlistLocal(product));
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
    }
  };

  const handleQuickAddSize = (e, sizeItem) => {
    e.preventDefault();
    e.stopPropagation();
    if (Number(sizeItem.quantity) <= 0) return;

    dispatch(
      addToCart({
        id: product._id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
        size: sizeItem.size,
        quantity: 1,
        maxStock: sizeItem.quantity,
      })
    );
    setAddedSize(sizeItem.size);
    toast.success(`Added EU ${sizeItem.size} to bag`);
    setTimeout(() => setAddedSize(null), 1400);
  };

  return (
    <article className="group relative flex flex-col animate-fade-in">
      {/* Image Card */}
      <Link to={`/product/${product.slug}`} className="block relative mb-3">
        <div className="relative aspect-[3/4] bg-[#F5F1EA] overflow-hidden rounded-2xl border border-[#EAE0D0]/80 shadow-[0_2px_14px_-6px_rgba(28,25,23,0.08)] group-hover:shadow-[0_14px_34px_-14px_rgba(28,25,23,0.18)] transition-all duration-500">
          <img
            src={optimizedMain}
            srcSet={srcSetMain}
            sizes="(max-width: 768px) 50vw, 25vw"
            width="300"
            height="400"
            loading={isLcp ? 'eager' : 'lazy'}
            fetchPriority={isLcp ? 'high' : 'auto'}
            alt={product.name}
            className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOutOfStock ? 'grayscale opacity-75' : 'group-hover:scale-105'
            } ${optimizedHover !== optimizedMain ? 'group-hover:opacity-0' : ''}`}
          />

          {optimizedHover !== optimizedMain && !isOutOfStock && (
            <img
              src={optimizedHover}
              loading="lazy"
              width="300"
              height="400"
              alt={`${product.name} alternate view`}
              className="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] opacity-0 group-hover:opacity-100 group-hover:scale-105"
            />
          )}

          {/* Top-Left Editorial Badge */}
          <div className="absolute top-2.5 left-2.5 z-20 flex flex-col gap-1.5">
            {hasDiscount ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#1C1917] text-white text-[9px] font-bold uppercase tracking-wider shadow-xs">
                -{discountPercent}%
              </span>
            ) : product.isNewArrival ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#8B5E3C] border border-[#EAE0D0] text-[9px] font-bold uppercase tracking-wider shadow-xs">
                <Sparkles className="w-2.5 h-2.5 text-[#C5A059]" /> New
              </span>
            ) : product.isBestSeller ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#1C1917] border border-[#EAE0D0] text-[9px] font-bold uppercase tracking-wider shadow-xs">
                <Award className="w-2.5 h-2.5 text-[#C5A059]" /> Bestseller
              </span>
            ) : craftLabel ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#1C1917] border border-[#EAE0D0] text-[9px] font-bold uppercase tracking-wider shadow-xs">
                {craftLabel}
              </span>
            ) : null}
          </div>

          {/* Top-Right Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md border border-[#EAE0D0]/80 flex items-center justify-center shadow-xs sm:opacity-0 sm:translate-y-1 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hover:bg-[#1C1917] group/btn cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                isWishlisted ? 'fill-[#8B5E3C] text-[#8B5E3C]' : 'text-[#1C1917] group-hover/btn:text-white'
              }`}
            />
          </button>

          {/* Quick-Add Size Bar on Desktop Hover */}
          {!isOutOfStock && availableSizes.length > 0 && (
            <div className="hidden sm:block absolute inset-x-2.5 bottom-2.5 z-20 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
              <div className="bg-white/95 backdrop-blur-md rounded-xl border border-[#EAE0D0] px-2.5 py-2 shadow-lg">
                <div className="flex items-center justify-center gap-1 text-[9px] font-bold uppercase tracking-widest text-stone-500 mb-1.5">
                  <ShoppingBag className="w-2.5 h-2.5 text-[#C5A059]" />
                  <span>Quick Add Size</span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1">
                  {availableSizes.slice(0, 6).map((sizeItem) => {
                    const isJustAdded = addedSize === sizeItem.size;
                    return (
                      <button
                        key={sizeItem.size}
                        type="button"
                        onClick={(e) => handleQuickAddSize(e, sizeItem)}
                        className={`min-w-[26px] h-6 px-1.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer flex items-center justify-center ${
                          isJustAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#FAF8F5] hover:bg-[#1C1917] text-[#1C1917] hover:text-white border border-[#EAE0D0]'
                        }`}
                      >
                        {isJustAdded ? <Check className="w-3 h-3" /> : sizeItem.size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Sold Out Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/55 backdrop-blur-[1px] flex items-center justify-center">
              <span className="bg-[#1C1917] text-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full">
                Sold Out
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Product Info */}
      <div className="px-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B5E3C] truncate">
            {displayTag}
          </span>
          {Number(product.rating) > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-stone-500 shrink-0">
              <Star className="w-2.5 h-2.5 fill-[#C5A059] text-[#C5A059]" />
              {Number(product.rating).toFixed(1)}
            </span>
          )}
        </div>

        <Link to={`/product/${product.slug}`} className="block">
          <h3 className="font-serif text-[15px] sm:text-base text-[#1C1917] leading-snug line-clamp-1 group-hover:text-[#8B5E3C] transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2 mt-1">
          <span className="font-semibold text-sm text-[#1C1917]">
            ₹{Number(product.price).toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-xs text-stone-400 line-through font-light">
              ₹{Number(product.originalPrice).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
