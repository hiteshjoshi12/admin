import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  ArrowLeft,
  Tag,
  X,
  MapPin,
  ShieldCheck,
  Truck,
  RotateCcw,
  Lock,
  Sparkles,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fireConfetti } from '../util/confetti';
import { toast } from 'react-hot-toast';
import SEO from '../components/seo/SEO';
import { getOptimizedImage } from '../util/imageUtils';

// REDUX IMPORTS
import { useDispatch, useSelector } from 'react-redux';
import { updateQuantity, removeFromCart, applyDiscount, removeDiscount } from '../redux/cartSlice';
import { API_BASE_URL } from '../util/config';

export default function Cart() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Redux State
  const { items: cartItems, totalAmount, totalQuantity, coupon: appliedCoupon } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Dynamic Shipping & Pincode State
  const [shippingSettings, setShippingSettings] = useState({
    standardShipping: 150,
    ncrShipping: 100,
    freeShippingThreshold: 5000,
    ncrPincodePrefixes: '11,12,201',
  });

  const [pincode, setPincode] = useState(() => localStorage.getItem('checkedPincode') || '');
  const [shippingCost, setShippingCost] = useState(150);
  const [isPincodeChecked, setIsPincodeChecked] = useState(false);

  // Fetch dynamic shipping rules from API
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/content`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.shippingSettings) {
          setShippingSettings({
            standardShipping:
              Number(data.shippingSettings.standardShipping) >= 0 ? Number(data.shippingSettings.standardShipping) : 150,
            ncrShipping:
              Number(data.shippingSettings.ncrShipping) >= 0 ? Number(data.shippingSettings.ncrShipping) : 100,
            freeShippingThreshold:
              Number(data.shippingSettings.freeShippingThreshold) >= 0
                ? Number(data.shippingSettings.freeShippingThreshold)
                : 5000,
            ncrPincodePrefixes: data.shippingSettings.ncrPincodePrefixes || '11,12,201',
          });
        }
      })
      .catch((err) => console.error('Failed to load storefront shipping settings', err));
  }, []);

  const calculateShippingRate = (pin, cartTotal, settings) => {
    if (cartTotal >= settings.freeShippingThreshold) {
      return 0;
    }
    if (pin && pin.length >= 2) {
      const prefixes = (settings.ncrPincodePrefixes || '')
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      const isNCR = prefixes.some((prefix) => String(pin).startsWith(prefix));
      if (isNCR) return settings.ncrShipping;
    }
    return settings.standardShipping;
  };

  useEffect(() => {
    if (pincode && pincode.length === 6) {
      const cost = calculateShippingRate(pincode, totalAmount, shippingSettings);
      setShippingCost(cost);
      setIsPincodeChecked(true);
    } else {
      setIsPincodeChecked(false);
      setShippingCost(totalAmount >= shippingSettings.freeShippingThreshold ? 0 : shippingSettings.standardShipping);
    }
  }, [totalAmount, shippingSettings, pincode]);

  const handleCheckPincode = (e) => {
    e?.preventDefault();
    if (pincode.length !== 6) {
      toast.error('Please enter a valid 6-digit Pincode');
      return;
    }

    localStorage.setItem('checkedPincode', pincode);
    const cost = calculateShippingRate(pincode, totalAmount, shippingSettings);
    setShippingCost(cost);
    setIsPincodeChecked(true);

    if (totalAmount >= shippingSettings.freeShippingThreshold) {
      toast.success(`Complimentary shipping unlocked on orders ₹${shippingSettings.freeShippingThreshold.toLocaleString()}+`);
    } else if (cost === shippingSettings.ncrShipping) {
      toast.success(`Delhi NCR Pincode detected: Shipping ₹${cost}`);
    } else {
      toast.success(`Pan-India Pincode verified: Shipping ₹${cost}`);
    }
  };

  // Re-validate applied coupon when cart total changes
  useEffect(() => {
    if (appliedCoupon) {
      const validateCoupon = async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/coupons/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(userInfo?.token && { Authorization: `Bearer ${userInfo.token}` }),
            },
            body: JSON.stringify({ code: appliedCoupon.code, cartTotal: totalAmount }),
          });

          const data = await res.json();

          if (!res.ok) {
            dispatch(removeDiscount());
            toast.error(`Coupon ${appliedCoupon.code} is no longer valid.`);
          } else if (data.discountAmount !== appliedCoupon.discountAmount) {
            dispatch(
              applyDiscount({
                code: data.code,
                discountAmount: data.discountAmount,
              })
            );
          }
        } catch (err) {
          console.error('Coupon validation failed', err);
        }
      };
      validateCoupon();
    }
  }, [appliedCoupon?.code, totalAmount, userInfo, dispatch]);

  const checkoutHandler = () => {
    if (pincode && pincode.length === 6) {
      localStorage.setItem('checkedPincode', pincode);
    }
    navigate('/checkout', {
      state: {
        estimatedShipping: shippingCost,
        estimatedPincode: pincode,
      },
    });
  };

  const handleUpdateQty = (id, size, newQty, maxStock) => {
    if (newQty < 1) return;
    const limit = maxStock || 10;
    if (newQty > limit) {
      toast.error(`Sorry, only ${limit} pairs available in this size!`);
      return;
    }
    dispatch(updateQuantity({ id, size, quantity: newQty }));
  };

  const handleRemove = (id, size) => {
    dispatch(removeFromCart({ id, size }));
    if (cartItems.length <= 1) {
      dispatch(removeDiscount());
    }
    toast.success('Removed from bag');
  };

  const handleApplyCoupon = async (e) => {
    e?.preventDefault();
    if (!couponCode.trim()) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE_URL}/api/coupons/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userInfo?.token && { Authorization: `Bearer ${userInfo.token}` }),
        },
        body: JSON.stringify({ code: couponCode.trim().toUpperCase(), cartTotal: totalAmount }),
      });

      const data = await res.json();

      if (res.ok) {
        dispatch(
          applyDiscount({
            code: data.code,
            discountAmount: data.discountAmount,
            type: data.type,
            value: data.value,
          })
        );
        setCouponCode('');
        toast.success(`Coupon "${data.code}" applied!`);
        fireConfetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#C5A059', '#1C1917', '#8B5E3C'],
        });
      } else {
        setError(data.message || 'Invalid coupon code');
        toast.error(data.message || 'Invalid coupon code');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeDiscount());
    setError('');
    toast('Coupon removed');
  };

  const discountVal = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const effectiveShipping = totalAmount >= shippingSettings.freeShippingThreshold ? 0 : shippingCost;
  const finalTotal = Math.max(0, totalAmount - discountVal + effectiveShipping);

  const freeThreshold = shippingSettings.freeShippingThreshold || 5000;
  const amountRemainingForFreeShipping = Math.max(0, freeThreshold - totalAmount);
  const freeShippingProgress = Math.min(100, Math.round((totalAmount / freeThreshold) * 100));
  const itemCount = totalQuantity || cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0);

  // --- EMPTY BAG VIEW ---
  if (cartItems.length === 0) {
    return (
      <div className="min-h-[82vh] bg-[#FAF8F5] pt-28 pb-20 px-4 flex flex-col items-center justify-center text-center">
        <SEO
          title="Shopping Bag | Beads and Bloom"
          description="Review your handcrafted jutti selections and proceed to secure checkout."
          canonical="/cart"
          robots="noindex, nofollow"
        />

        <div className="max-w-md w-full bg-white rounded-3xl border border-[#EAE0D0] p-8 sm:p-12 shadow-[0_12px_40px_-20px_rgba(28,25,23,0.12)]">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#FAF8F5] border border-[#EAE0D0] flex items-center justify-center text-[#C5A059]">
            <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
          </div>

          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8B5E3C] block mb-2">
            Your Atelier Bag
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif text-[#1C1917] mb-3">Your Bag is Empty</h1>
          <p className="text-sm text-stone-500 font-light leading-relaxed mb-8">
            Discover handcrafted Punjabi juttis with genuine leather soles and double-cushioned comfort.
          </p>

          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 w-full bg-[#1C1917] text-white px-8 py-4 rounded-full font-bold uppercase tracking-[0.2em] text-xs hover:bg-[#8B5E3C] transition-colors shadow-sm"
          >
            Explore The Collection <ArrowRight className="w-4 h-4" />
          </Link>

          <div className="mt-6 pt-6 border-t border-[#F2ECE1] flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            <Link to="/collection/bridal" className="hover:text-[#8B5E3C] transition-colors">
              Bridal Edit
            </Link>
            <span className="text-[#EAE0D0]">•</span>
            <Link to="/collection/festive" className="hover:text-[#8B5E3C] transition-colors">
              Festive Edit
            </Link>
            <span className="text-[#EAE0D0]">•</span>
            <Link to="/collection/casual" className="hover:text-[#8B5E3C] transition-colors">
              Everyday Chic
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F5] min-h-screen pt-24 sm:pt-28 pb-32 lg:pb-24">
      <SEO
        title="Shopping Bag | Beads and Bloom"
        description="Review your handcrafted jutti selections and proceed to secure checkout."
        canonical="/cart"
        robots="noindex, nofollow"
      />

      {/* PAGE HEADER */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#EAE0D0]">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#8B5E3C] font-semibold mb-2">
              <Link to="/" className="hover:text-[#1C1917] transition-colors">Home</Link>
              <span className="opacity-40">/</span>
              <Link to="/shop" className="hover:text-[#1C1917] transition-colors">Shop</Link>
              <span className="opacity-40">/</span>
              <span className="text-[#1C1917]">Shopping Bag</span>
            </nav>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#1C1917] tracking-tight">
              Your Shopping Bag
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EAE0D0] font-semibold text-[#1C1917]">
              <ShoppingBag className="w-3.5 h-3.5 text-[#C5A059]" />
              {itemCount} {itemCount === 1 ? 'Pair' : 'Pairs'}
            </span>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#8B5E3C] hover:text-[#1C1917] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">

          {/* LEFT COLUMN: SHIPPING PROGRESS + BAG ITEMS */}
          <div className="w-full lg:w-[63%] space-y-5">

            {/* Complimentary Shipping Progress Banner */}
            <div className="bg-white rounded-2xl border border-[#EAE0D0] p-4 sm:p-5 shadow-[0_2px_16px_-6px_rgba(28,25,23,0.06)]">
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#1C1917]">
                  {amountRemainingForFreeShipping === 0 ? (
                    <>
                      <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      <span className="font-medium">
                        You&apos;ve unlocked <strong className="font-semibold text-emerald-700">Complimentary Express Shipping</strong>
                      </span>
                    </>
                  ) : (
                    <>
                      <Truck className="w-4 h-4 text-[#C5A059] shrink-0" />
                      <span className="font-light text-stone-700">
                        Add <strong className="font-semibold text-[#1C1917]">₹{amountRemainingForFreeShipping.toLocaleString()}</strong> more for complimentary shipping
                      </span>
                    </>
                  )}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#8B5E3C] shrink-0">
                  {freeShippingProgress}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#F3EDE2] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    amountRemainingForFreeShipping === 0 ? 'bg-emerald-600' : 'bg-[#C5A059]'
                  }`}
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="space-y-4">
              <AnimatePresence>
                {cartItems.map((item) => {
                  const productLink = `/product/${item.slug || item.id}`;
                  return (
                    <motion.div
                      key={`${item.id}-${item.size}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      layout
                      className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EAE0D0] shadow-[0_2px_16px_-6px_rgba(28,25,23,0.06)] flex gap-4 sm:gap-6 items-start group"
                    >
                      {/* Product Thumbnail */}
                      <Link
                        to={productLink}
                        className="w-24 h-28 sm:w-28 sm:h-32 flex-shrink-0 bg-[#FAF8F5] rounded-xl overflow-hidden border border-[#EAE0D0]/70 relative block"
                      >
                        <img
                          src={getOptimizedImage(item.image, 400)}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>

                      {/* Details */}
                      <div className="flex-grow min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <div className="min-w-0">
                            <Link
                              to={productLink}
                              className="font-serif text-base sm:text-xl text-[#1C1917] hover:text-[#8B5E3C] transition-colors line-clamp-2 leading-snug"
                            >
                              {item.name}
                            </Link>
                            <div className="flex flex-wrap items-center gap-2 mt-1.5">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FAF8F5] border border-[#EAE0D0] text-[10px] font-bold uppercase tracking-wider text-[#1C1917]">
                                Size EU {item.size}
                              </span>
                              <span className="text-[10px] uppercase tracking-widest text-emerald-700 font-semibold">
                                Ready to Dispatch
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleRemove(item.id, item.size)}
                            aria-label={`Remove ${item.name}`}
                            className="text-stone-400 hover:text-red-600 transition-colors p-1.5 hover:bg-red-50 rounded-full shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Bottom Controls Row */}
                        <div className="flex flex-wrap items-end justify-between gap-3 mt-4 pt-3 border-t border-[#F5EFE6]">
                          {/* Quantity Stepper */}
                          <div className="inline-flex items-center border border-[#EAE0D0] rounded-full bg-[#FAF8F5] p-0.5">
                            <button
                              onClick={() => handleUpdateQty(item.id, item.size, item.quantity - 1, item.maxStock)}
                              disabled={item.quantity <= 1}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white text-[#1C1917] disabled:opacity-30 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-semibold text-xs sm:text-sm w-7 text-center text-[#1C1917]">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleUpdateQty(item.id, item.size, item.quantity + 1, item.maxStock)}
                              disabled={item.maxStock && item.quantity >= item.maxStock}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white text-[#1C1917] disabled:opacity-30 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Line Total */}
                          <div className="text-right">
                            <p className="font-bold text-base sm:text-lg text-[#1C1917]">
                              ₹{(item.price * item.quantity).toLocaleString()}
                            </p>
                            {item.quantity > 1 && (
                              <p className="text-[10px] text-stone-400">₹{item.price.toLocaleString()} / pair</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY */}
          <div className="w-full lg:w-[37%] lg:sticky lg:top-24">
            <div className="bg-white p-5 sm:p-7 rounded-3xl border border-[#EAE0D0] shadow-[0_8px_30px_-12px_rgba(28,25,23,0.1)]">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#F2ECE1]">
                <h2 className="font-serif text-2xl text-[#1C1917]">Order Summary</h2>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#8B5E3C]">
                  <Lock className="w-3 h-3" /> SSL Secured
                </span>
              </div>

              {/* Shipping Estimator */}
              <form onSubmit={handleCheckPincode} className="mb-5">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500 mb-2 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#C5A059]" /> Estimate Delivery &amp; Shipping
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="6-digit Pincode"
                    className="flex-grow bg-[#FAF8F5] border border-[#EAE0D0] rounded-xl px-3.5 py-2.5 text-xs text-[#1C1917] placeholder:text-stone-400 outline-none focus:bg-white focus:border-[#1C1917] transition-colors"
                  />
                  <button
                    type="submit"
                    className="bg-[#1C1917] text-white text-[11px] px-4 py-2.5 rounded-xl font-bold uppercase tracking-wider hover:bg-[#8B5E3C] transition-colors cursor-pointer shrink-0"
                  >
                    Check
                  </button>
                </div>
              </form>

              {/* Promo Code */}
              {!appliedCoupon ? (
                <form onSubmit={handleApplyCoupon} className="mb-6 pb-5 border-b border-[#F2ECE1]">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500 mb-2 flex items-center gap-1.5">
                    <Tag className="w-3 h-3 text-[#C5A059]" /> Promo Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter promo code"
                      className="flex-grow bg-[#FAF8F5] border border-[#EAE0D0] rounded-xl px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1C1917] placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-stone-400 outline-none focus:bg-white focus:border-[#1C1917] transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={loading || !couponCode.trim()}
                      className="bg-white border border-[#1C1917] text-[#1C1917] px-4 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider hover:bg-[#1C1917] hover:text-white disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                    >
                      {loading ? '...' : 'Apply'}
                    </button>
                  </div>
                  {error && <p className="text-red-600 text-[11px] mt-2">{error}</p>}
                </form>
              ) : (
                <div className="mb-6 pb-5 border-b border-[#F2ECE1]">
                  <div className="bg-emerald-50/70 border border-emerald-200 px-3.5 py-3 rounded-xl flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div>
                        <p className="text-emerald-800 font-bold tracking-wider uppercase">{appliedCoupon.code}</p>
                        <p className="text-emerald-700 text-[11px]">You saved ₹{discountVal.toLocaleString()}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      aria-label="Remove coupon"
                      className="text-emerald-600 hover:text-emerald-900 p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Totals Breakdown */}
              <div className="space-y-3 mb-5 pb-5 border-b border-[#F2ECE1] text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal ({itemCount} {itemCount === 1 ? 'pair' : 'pairs'})</span>
                  <span className="font-medium text-[#1C1917]">₹{totalAmount.toLocaleString()}</span>
                </div>

                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  {effectiveShipping === 0 ? (
                    <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider">Complimentary</span>
                  ) : (
                    <div className="text-right">
                      <span className="font-medium text-[#1C1917]">₹{effectiveShipping.toLocaleString()}</span>
                      {!isPincodeChecked && <span className="text-[10px] text-stone-400 ml-1">(Est.)</span>}
                    </div>
                  )}
                </div>

                <AnimatePresence>
                  {appliedCoupon && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex justify-between text-emerald-700 font-medium"
                    >
                      <span>Discount ({appliedCoupon.code})</span>
                      <span>- ₹{discountVal.toLocaleString()}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Final Total */}
              <div className="flex justify-between items-baseline mb-6">
                <div>
                  <span className="font-serif text-xl text-[#1C1917]">Total</span>
                  <p className="text-[10px] text-stone-400">Inclusive of all taxes</p>
                </div>
                <motion.span
                  key={finalTotal}
                  initial={{ scale: 1.06, color: '#8B5E3C' }}
                  animate={{ scale: 1, color: '#1C1917' }}
                  className="text-2xl font-bold text-[#1C1917]"
                >
                  ₹{finalTotal.toLocaleString()}
                </motion.span>
              </div>

              {/* Primary CTA */}
              <button
                onClick={checkoutHandler}
                className="w-full bg-[#1C1917] text-white py-4 rounded-full font-bold uppercase tracking-[0.2em] hover:bg-[#8B5E3C] transition-colors flex items-center justify-center gap-2.5 shadow-sm text-xs cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" /> Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>

              {/* Trust Highlights */}
              <div className="mt-6 pt-5 border-t border-[#F2ECE1] grid grid-cols-3 gap-2 text-center">
                <div className="flex flex-col items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#C5A059] stroke-[1.5]" />
                  <span className="text-[9px] text-stone-600 font-semibold uppercase tracking-wider">100% Secure</span>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#C5A059] stroke-[1.5]" />
                  <span className="text-[9px] text-stone-600 font-semibold uppercase tracking-wider">2-4 Day Dispatch</span>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <RotateCcw className="w-4 h-4 text-[#C5A059] stroke-[1.5]" />
                  <span className="text-[9px] text-stone-600 font-semibold uppercase tracking-wider">Easy Exchange</span>
                </div>
              </div>

              {/* Clean Payment Method Pills */}
              <div className="mt-4 pt-4 border-t border-[#F7F3EC] flex flex-wrap items-center justify-center gap-1.5">
                {['UPI', 'Cards', 'NetBanking', 'COD (India)'].map((method) => (
                  <span
                    key={method}
                    className="px-2.5 py-1 rounded-md bg-[#FAF8F5] border border-[#EAE0D0]/80 text-[9px] font-bold uppercase tracking-wider text-stone-500"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE STICKY CHECKOUT BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE0D0] px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(28,25,23,0.15)]">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Total</p>
            <p className="text-lg font-bold text-[#1C1917] leading-tight">₹{finalTotal.toLocaleString()}</p>
          </div>
          <button
            onClick={checkoutHandler}
            className="flex-1 max-w-[230px] bg-[#1C1917] text-white py-3.5 px-5 rounded-full font-bold uppercase tracking-[0.18em] text-[11px] hover:bg-[#8B5E3C] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            Checkout <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
