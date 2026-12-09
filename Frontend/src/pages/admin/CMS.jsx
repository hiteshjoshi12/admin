import { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
  Save, Layout, Instagram, Image as ImageIcon, Plus, 
  Trash2, Star, Grid, Video, PlayCircle, GripVertical, Truck, Sparkles, BookOpen, Tag 
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { API_BASE_URL } from '../../util/config';
import { confirmAction } from '../../util/toastUtils';
import toast from 'react-hot-toast';

import { getOptimizedImage } from '../../util/imageUtils';
import { getOptimizedVideo } from '../../util/videoUtils';
import FileUpload from '../admin/FileUpload';
import FestiveCMS from './FestiveCMS';
import AboutCMS from './AboutCMS';
import SaleCMS from './SaleCMS';

export default function CMS() {
  const { userInfo } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('home'); 
  
  return (
    <div className="max-w-5xl mx-auto pb-12 px-4 md:px-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between sticky top-0 bg-[#F3F4F6] py-4 z-20 border-b border-gray-200 mb-6 gap-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Content Management</h1>
            <p className="text-sm text-gray-500">Manage your storefront content</p>
          </div>
      </div>

      <div className="flex gap-4 mb-8 border-b border-gray-200 overflow-x-auto scrollbar-hide pb-1">
        <TabButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={Layout} label="Home & Socials" />
        <TabButton active={activeTab === 'about'} onClick={() => setActiveTab('about')} icon={BookOpen} label="About Page" />
        <TabButton active={activeTab === 'festive'} onClick={() => setActiveTab('festive')} icon={Sparkles} label="Festive Collection" />
        <TabButton active={activeTab === 'sale'} onClick={() => setActiveTab('sale')} icon={Tag} label="Sale Page" />
        <TabButton active={activeTab === 'bestsellers'} onClick={() => setActiveTab('bestsellers')} icon={Star} label="Best Sellers" />
        <TabButton active={activeTab === 'collections'} onClick={() => setActiveTab('collections')} icon={Grid} label="Collections" />
        <TabButton active={activeTab === 'runway'} onClick={() => setActiveTab('runway')} icon={Video} label="Runway" />
        <TabButton active={activeTab === 'shipping'} onClick={() => setActiveTab('shipping')} icon={Truck} label="Shipping Rates" />
      </div>

      {activeTab === 'home' && <HomeCMS userInfo={userInfo} />}
      {activeTab === 'about' && <AboutCMS userInfo={userInfo} />}
      {activeTab === 'festive' && <FestiveCMS userInfo={userInfo} />}
      {activeTab === 'sale' && <SaleCMS userInfo={userInfo} />}
      {activeTab === 'bestsellers' && <BestSellersCMS userInfo={userInfo} />}
      {activeTab === 'collections' && <CollectionsCMS userInfo={userInfo} />}
      {activeTab === 'runway' && <RunwayCMS userInfo={userInfo} />}
      {activeTab === 'shipping' && <ShippingCMS userInfo={userInfo} />}
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
   <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
        active ? 'border-[#1C1917] text-[#1C1917]' : 'border-transparent text-gray-400 hover:text-gray-600'
      }`}
    >
      <Icon className="w-4 h-4" /> {label}
    </button>
  );
}

// ==========================================
// 1. HOME & SOCIALS COMPONENT
// ==========================================
function HomeCMS({ userInfo }) {
  const [heroLoading, setHeroLoading] = useState(false);
  const [instaLoading, setInstaLoading] = useState(false);
  
  const [data, setData] = useState({ 
    heroSlides: [], 
    instagram: { photo1: '', photo2: '', reel: '', handle: '', profileLink: '' } 
  });

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/content`).then(res => res.json()).then(content => {
      if (content) {
        const isVideoUrl = (url) => typeof url === 'string' && (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) || url.includes('/video/'));
        const sanitizedSlides = (content.heroSlides || []).map((slide, idx) => {
          const detectedType = slide.mediaType || (slide.video || isVideoUrl(slide.image) ? 'video' : 'image');
          return {
            ...slide,
            id: slide._id ? String(slide._id) : `init-${idx}`,
            mediaType: detectedType,
            video: slide.video || (isVideoUrl(slide.image) ? slide.image : ''),
            image: isVideoUrl(slide.image) ? (slide.video ? slide.image : '') : (slide.image || '')
          };
        });

        setData(prev => ({ 
          heroSlides: sanitizedSlides, 
          instagram: { ...prev.instagram, ...content.instagram } 
        }));
      }
    });
  }, []);

  const handleHeroChange = (index, field, value) => {
    const newSlides = [...data.heroSlides];
    newSlides[index][field] = value;
    setData({ ...data, heroSlides: newSlides });
  };

  const addSlide = () => {
    const newId = `new-${Date.now()}`;
    setData({ 
      ...data, 
      heroSlides: [...data.heroSlides, { 
        id: newId, 
        mediaType: 'image',
        image: '', 
        video: '',
        title: 'New', 
        subtitle: 'Handcrafted Luxury', 
        cta: 'Shop Now', 
        link: '/shop' 
      }] 
    });
  };
  
  const removeSlide = (index) => {
    confirmAction({
        title: "Remove Slide?",
        message: "This slide will be removed.",
        confirmText: "Remove",
        onConfirm: () => {
        setData((prev) => ({
            ...prev,
            heroSlides: prev.heroSlides.filter((_, i) => i !== index),
        }));
        },
    });
  };

  const saveHero = async () => {
    setHeroLoading(true);
    try {
        await fetch(`${API_BASE_URL}/api/content`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` },
            body: JSON.stringify({ heroSlides: data.heroSlides }), 
        });
        toast.success("Slider Updated Successfully!");
    } catch (e) {
        toast.error("Failed to update slider");
    } finally {
        setHeroLoading(false);
    }
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(data.heroSlides);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setData({ ...data, heroSlides: items });
  };

  const handleInstaChange = (field, value) => {
    setData(prev => ({
      ...prev,
      instagram: { ...prev.instagram, [field]: value }
    }));
  };

  const saveInstagram = async () => {
    setInstaLoading(true);
    try {
        await fetch(`${API_BASE_URL}/api/content`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` },
            body: JSON.stringify({ instagram: data.instagram }), 
        });
        toast.success("Instagram Feed Updated!");
    } catch (e) {
        toast.error("Failed to update Instagram");
    } finally {
        setInstaLoading(false);
    }
  };

  return (
    <div className="space-y-12 animate-fade-in">
      
      {/* --- HERO SLIDER SECTION --- */}
      <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
         <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 border-b pb-4 gap-4">
            <div className="flex items-center gap-2">
               <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Layout className="w-5 h-5" /></div>
               <div>
                  <h3 className="text-lg font-bold text-gray-800">Home Page Slider</h3>
                  <p className="text-xs text-gray-500">Supports both high-resolution Images & MP4/WebM Videos</p>
               </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
               <button onClick={addSlide} className="flex-1 md:flex-none justify-center text-[#FF2865] text-sm font-bold flex items-center gap-1 bg-pink-50 px-3 py-2 md:py-1.5 rounded hover:bg-pink-100 transition-colors">
                  <Plus className="w-4 h-4" /> Add Slide
               </button>
               <button onClick={saveHero} disabled={heroLoading} className="flex-1 md:flex-none justify-center bg-[#1C1917] text-white px-4 py-2 md:py-1.5 rounded text-sm font-bold flex items-center gap-2 hover:bg-[#333]">
                  <Save className="w-4 h-4" /> {heroLoading ? 'Saving...' : 'Save Order & Content'}
               </button>
            </div>
         </div>

         {data.heroSlides.length === 0 ? (
            <div className="text-center p-8 bg-gray-50 text-gray-400 text-sm italic">
               No slides added.
            </div>
         ) : (
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="hero-slides-list">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-6">
                    {data.heroSlides.map((slide, i) => (
                      <Draggable key={String(slide.id)} draggableId={String(slide.id)} index={i}>
                        {(provided, snapshot) => (
                          <div 
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex gap-4 p-4 md:p-6 border rounded-xl transition-all duration-200 ${
                              snapshot.isDragging 
                                ? 'bg-white shadow-2xl border-[#FD61A7] scale-[1.02] z-50' 
                                : 'bg-gray-50/30 border-gray-200'
                            }`}
                          >
                            {/* ANIMATED DRAG HANDLE */}
                            <div 
                              {...provided.dragHandleProps} 
                              className={`flex items-center justify-center px-1 transition-colors ${
                                snapshot.isDragging ? 'text-[#FD61A7]' : 'text-gray-400 hover:text-gray-600'
                              } cursor-grab active:cursor-grabbing`}
                            >
                              <GripVertical className="w-6 h-6" />
                            </div>

                            <div className="flex-1 relative">
                              <button onClick={() => removeSlide(i)} className="absolute -top-2 -right-2 text-gray-300 hover:text-red-500 transition-colors p-2" title="Remove slide">
                                  <Trash2 className="w-5 h-5"/>
                              </button>
                              
                              <div className="flex flex-wrap items-center gap-2 mb-4">
                                <span className="text-[10px] font-bold bg-gray-200 text-gray-600 px-2.5 py-1 rounded-full uppercase tracking-wider">
                                  Slide #{i + 1}
                                </span>

                                {/* Media Type Switcher */}
                                <div className="inline-flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => handleHeroChange(i, 'mediaType', 'image')}
                                    className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all ${
                                      slide.mediaType !== 'video'
                                        ? 'bg-white text-gray-900 shadow-xs font-semibold'
                                        : 'text-gray-500 hover:text-gray-800'
                                    }`}
                                  >
                                    <ImageIcon className="w-3.5 h-3.5 text-[#FD61A7]" /> Image
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleHeroChange(i, 'mediaType', 'video')}
                                    className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all ${
                                      slide.mediaType === 'video'
                                        ? 'bg-white text-gray-900 shadow-xs font-semibold'
                                        : 'text-gray-500 hover:text-gray-800'
                                    }`}
                                  >
                                    <Video className="w-3.5 h-3.5 text-blue-600" /> Video
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {slide.mediaType === 'video' ? (
                                  <div className="md:col-span-2 space-y-4 bg-blue-50/30 p-4 rounded-xl border border-blue-100">
                                    <div>
                                      <FileUpload 
                                         label="Slide Video (.mp4, .webm - Max 50MB)"
                                         value={slide.video}
                                         accept="video/*"
                                         placeholder="Upload or paste video URL..."
                                         folderName="hero-videos"
                                         maxSizeMB={50}
                                         onUpload={(url) => handleHeroChange(i, 'video', url)}
                                      />
                                      {slide.video && (
                                        <div className="mt-3 flex items-start gap-4">
                                          <video 
                                            src={getOptimizedVideo(slide.video, 400)} 
                                            controls 
                                            muted 
                                            className="w-48 h-28 rounded-lg object-cover border bg-black shadow-sm" 
                                          />
                                          <div className="text-xs text-gray-500 space-y-1">
                                            <p className="font-semibold text-emerald-600">✓ Video uploaded ready</p>
                                            <p>Will loop seamlessly in background on home page.</p>
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    <div>
                                      <FileUpload 
                                         label="Poster / Fallback Image (Optional - preview before video plays)"
                                         value={slide.image}
                                         accept="image/*"
                                         placeholder="Upload optional poster image..."
                                         folderName="hero-posters"
                                         maxSizeMB={15}
                                         onUpload={(url) => handleHeroChange(i, 'image', url)}
                                      />
                                      {slide.image && (
                                        <div className="mt-2">
                                          <img src={getOptimizedImage(slide.image, 200)} alt="Poster Preview" className="w-32 h-20 rounded-lg object-cover border shadow-sm" />
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="md:col-span-2 bg-pink-50/20 p-4 rounded-xl border border-pink-100">
                                     <FileUpload 
                                        label="Slide Image (High Resolution - Max 15MB)"
                                        value={slide.image}
                                        accept="image/*"
                                        placeholder="Upload hero banner image..."
                                        folderName="hero-images"
                                        maxSizeMB={15}
                                        onUpload={(url) => handleHeroChange(i, 'image', url)}
                                     />
                                     {slide.image && (
                                       <div className="mt-2.5">
                                          <img src={getOptimizedImage(slide.image, 300)} alt="Preview" className="w-40 h-24 rounded-lg object-cover border shadow-sm" />
                                       </div>
                                     )}
                                  </div>
                                )}

                                <div>
                                   <label className="text-xs font-bold text-gray-500 uppercase">Title</label>
                                   <input className="w-full border p-2 rounded mt-1 text-sm bg-white focus:ring-1 focus:ring-[#FD61A7] outline-none" placeholder="Main Headline" value={slide.title || ''} onChange={e=>handleHeroChange(i,'title',e.target.value)} />
                                </div>
                                <div>
                                   <label className="text-xs font-bold text-gray-500 uppercase">Subtitle</label>
                                   <input className="w-full border p-2 rounded mt-1 text-sm bg-white focus:ring-1 focus:ring-[#FD61A7] outline-none" placeholder="Top small text" value={slide.subtitle || ''} onChange={e=>handleHeroChange(i,'subtitle',e.target.value)} />
                                </div>
                                <div>
                                   <label className="text-xs font-bold text-gray-500 uppercase">Button Text</label>
                                   <input className="w-full border p-2 rounded mt-1 text-sm bg-white focus:ring-1 focus:ring-[#FD61A7] outline-none" placeholder="Shop Now" value={slide.cta || ''} onChange={e=>handleHeroChange(i,'cta',e.target.value)} />
                                </div>
                                <div>
                                   <label className="text-xs font-bold text-gray-500 uppercase">Link URL</label>
                                   <input className="w-full border p-2 rounded mt-1 text-sm bg-white focus:ring-1 focus:ring-[#FD61A7] outline-none" placeholder="/shop" value={slide.link || ''} onChange={e=>handleHeroChange(i,'link',e.target.value)} />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
         )}
      </div>

      {/* --- INSTAGRAM SECTION --- */}
      <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
         <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 border-b pb-4 gap-4">
            <div className="flex items-center gap-2">
               <div className="p-2 bg-pink-50 text-pink-600 rounded-lg"><Instagram className="w-5 h-5" /></div>
               <h3 className="text-lg font-bold text-gray-800">Instagram Feed</h3>
            </div>
            <button onClick={saveInstagram} disabled={instaLoading} className="w-full md:w-auto justify-center bg-[#1C1917] text-white px-4 py-2 md:py-1.5 rounded text-sm font-bold flex items-center gap-2 hover:bg-[#333]">
               <Save className="w-4 h-4" /> {instaLoading ? 'Saving...' : 'Save Instagram'}
            </button>
         </div>

         <div className="space-y-6">
            <div>
               <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wide">Instagram Handle</label>
               <input 
                 className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:border-[#FF2865] text-sm" 
                 placeholder="@your.handle" 
                 value={data.instagram.handle} 
                 onChange={e => handleInstaChange('handle', e.target.value)} 
               />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                  <FileUpload 
                    label="Photo 1 (Left)"
                    value={data.instagram.photo1}
                    onUpload={(url) => handleInstaChange('photo1', url)}
                  />
                  {data.instagram.photo1 && (
                    <img src={getOptimizedImage(data.instagram.photo1, 100)} alt="Preview" className="w-24 h-24 mt-2 rounded object-cover border shadow-sm" />
                  )}
               </div>

               <div>
                  <FileUpload 
                    label="Photo 2 (Right)"
                    value={data.instagram.photo2}
                    onUpload={(url) => handleInstaChange('photo2', url)}
                  />
                  {data.instagram.photo2 && (
                    <img src={getOptimizedImage(data.instagram.photo2, 100)} alt="Preview" className="w-24 h-24 mt-2 rounded object-cover border shadow-sm" />
                  )}
               </div>

               <div className="md:col-span-2">
                  <FileUpload 
                    label="Reel Video (.mp4)"
                    value={data.instagram.reel}
                    accept="video/*"
                    onUpload={(url) => handleInstaChange('reel', url)}
                  />
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

// ... BestSellersCMS, CollectionsCMS, RunwayCMS remain the same ...

// ==========================================
// 2. BEST SELLERS COMPONENT
// ==========================================
function BestSellersCMS({ userInfo }) {
  const [slots, setSlots] = useState([]);
  const [products, setProducts] = useState([]); 
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/cms/bestsellers`).then(res => res.json()).then(setSlots);
    fetch(`${API_BASE_URL}/api/products?pageSize=100`).then(res => res.json()).then(data => setProducts(data.products));
  }, []);

  const handleUpdateSlot = async (position, productId, tag) => {
    if(!productId) return toast.error("Please select a product");
    setLoading(true);
    try {
        const res = await fetch(`${API_BASE_URL}/api/cms/bestsellers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` },
            body: JSON.stringify({ position, productId, tag })
        });
        const updated = await res.json();
        setSlots(prev => {
            const filtered = prev.filter(p => p.position !== position);
            return [...filtered, updated].sort((a,b) => a.position - b.position);
        });
        toast.success(`Slot ${position} updated!`);
    } catch (e) {
        toast.error("Update failed");
    } finally {
        setLoading(false);
    }
  };

  const handleRemove = (position) => {
    confirmAction({
        title: "Clear this slot?",
        message: "This product will be removed from the Best Sellers.",
        confirmText: "Clear Slot",
        onConfirm: async () => {
        const toastId = toast.loading("Removing...");
        try {
            const res = await fetch(`${API_BASE_URL}/api/cms/bestsellers/${position}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${userInfo.token}` }
            });

            if (res.ok) {
            setSlots(prev => prev.filter(p => p.position !== position));
            toast.success("Slot cleared!", { id: toastId });
            } else {
            toast.error("Failed to clear", { id: toastId });
            }
        } catch (error) {
            toast.error("Server error", { id: toastId });
        }
        }
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
      {[1, 2, 3].map(pos => {
        const currentSlot = slots.find(s => s.position === pos);
        return (
          <div key={pos} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-4">
             <div className="flex justify-between">
                <span className="font-bold text-lg">Position #{pos}</span>
                {currentSlot && <button onClick={() => handleRemove(pos)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>}
             </div>
             
             {/* Current Content Preview (Optimized) */}
             {currentSlot ? (
               <div className="mb-2">
                 <img 
                    src={getOptimizedImage(currentSlot.product?.image, 300)} 
                    alt="" 
                    className="w-full h-48 object-cover rounded-lg mb-2" 
                 />
                 <p className="font-bold text-sm truncate">{currentSlot.product?.name}</p>
                 <span className="text-xs bg-gray-100 px-2 py-1 rounded">{currentSlot.tag}</span>
               </div>
             ) : (
               <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 text-sm mb-2">Empty Slot</div>
             )}

             <div className="mt-auto space-y-2 pt-4 border-t">
               <select id={`prod-${pos}`} className="w-full p-2 border rounded text-sm">
                 <option value="">Select Product...</option>
                 {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
               </select>
               <input id={`tag-${pos}`} className="w-full p-2 border rounded text-sm" placeholder="Tag (e.g. The Icon)" defaultValue={currentSlot?.tag || ''} />
               <button 
                 onClick={() => {
                   const pid = document.getElementById(`prod-${pos}`).value;
                   const tag = document.getElementById(`tag-${pos}`).value;
                   handleUpdateSlot(pos, pid, tag);
                 }}
                 disabled={loading}
                 className="w-full bg-[#1C1917] text-white py-2 rounded text-sm font-bold"
               >
                 Update Slot
               </button>
             </div>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// 3. COLLECTIONS COMPONENT
// ==========================================
function CollectionsCMS({ userInfo }) {
  const [collections, setCollections] = useState([]);
  const [newCol, setNewCol] = useState({ name: '', image: '' });

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/cms/collections`).then(res => res.json()).then(setCollections);
  }, []);

  const handleAdd = async () => {
    if(!newCol.name || !newCol.image) return toast.error("All fields required");
    
    try {
        const res = await fetch(`${API_BASE_URL}/api/cms/collections`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` },
            body: JSON.stringify(newCol)
        });
        const saved = await res.json();
        setCollections([...collections, saved]);
        setNewCol({ name: '', image: '' });
        toast.success("Collection added!");
    } catch(e) {
        toast.error("Error adding collection");
    }
  };

  const handleDelete = (id) => {
    confirmAction({
        title: "Delete Collection?",
        message: "Permanently remove this collection.",
        confirmText: "Delete",
        onConfirm: async () => {
        const toastId = toast.loading("Deleting...");
        try {
            const res = await fetch(`${API_BASE_URL}/api/cms/collections/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            if (res.ok) {
                setCollections(prev => prev.filter(c => c._id !== id));
                toast.success("Deleted", { id: toastId });
            } else {
                toast.error("Failed", { id: toastId });
            }
        } catch (error) {
            toast.error("Error", { id: toastId });
        }
        }
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
       {/* Add New Form */}
       <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col md:flex-row gap-4 md:items-end">
          <div className="flex-1">
            <label className="text-xs font-bold text-gray-500 block mb-1">Collection Name</label>
            <input className="w-full p-2 border rounded" value={newCol.name} onChange={e => setNewCol({...newCol, name: e.target.value})} placeholder="e.g. Wedding Edit" />
          </div>
          <div className="flex-1">
            {/* --- REPLACED: File Upload for Collection Image --- */}
            <FileUpload 
               label="Collection Image"
               value={newCol.image}
               onUpload={(url) => setNewCol({...newCol, image: url})}
            />
          </div>
          <button onClick={handleAdd} className="w-full md:w-auto bg-[#1C1917] text-white px-6 py-2.5 rounded font-bold hover:bg-[#FF2865] transition-colors">Add</button>
       </div>

       {/* List Grid */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {collections.map(c => (
            <div key={c._id} className="relative group rounded-xl overflow-hidden aspect-[4/5]">
               {/* OPTIMIZED IMAGE */}
               <img src={getOptimizedImage(c.image, 400)} alt={c.name} className="w-full h-full object-cover" />
               <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <h3 className="text-white font-serif text-lg md:text-xl text-center px-2">{c.name}</h3>
               </div>
               <button onClick={() => handleDelete(c._id)} className="absolute top-2 right-2 bg-white p-2 rounded-full text-red-500 md:opacity-0 group-hover:opacity-100 transition-opacity">
                 <Trash2 className="w-4 h-4" />
               </button>
            </div>
          ))}
       </div>
    </div>
  );
}


// ==========================================
// 4. RUNWAY CMS COMPONENT
// ==========================================
function RunwayCMS({ userInfo }) {
  const [videos, setVideos] = useState([]);
  const [newVideo, setNewVideo] = useState({ title: '', videoUrl: '', ctaText: 'Shop The Look', link: '/shop' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/cms/runway`)
      .then(res => res.json())
      .then(setVideos)
      .catch(err => console.error(err));
  }, []);

  const handleAdd = async () => {
    if(!newVideo.title || !newVideo.videoUrl) return toast.error("Title and Video URL required");
    setLoading(true);
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/cms/runway`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` },
        body: JSON.stringify(newVideo)
      });
      const saved = await res.json();
      setVideos([saved, ...videos]);
      setNewVideo({ title: '', videoUrl: '', ctaText: 'Shop The Look', link: '/shop' });
      toast.success("Video added!");
    } catch (error) {
      toast.error("Failed to add video");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    confirmAction({
        title: "Delete this Video?",
        message: "Permanently remove this video.",
        confirmText: "Delete",
        onConfirm: async () => {
        const toastId = toast.loading("Deleting...");
        try {
            const res = await fetch(`${API_BASE_URL}/api/cms/runway/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            if (res.ok) {
                setVideos(prev => prev.filter(v => v._id !== id));
                toast.success("Deleted", { id: toastId });
            } else {
                toast.error("Failed", { id: toastId });
            }
        } catch (error) {
            toast.error("Error", { id: toastId });
        }
        }
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
       {/* Add New Form */}
       <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#FF2865]" /> Add New Video
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Video Title</label>
              <input className="w-full p-2 border rounded mt-1" value={newVideo.title} onChange={e => setNewVideo({...newVideo, title: e.target.value})} placeholder="e.g. Bridal BTS" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">CTA Text</label>
              <input className="w-full p-2 border rounded mt-1" value={newVideo.ctaText} onChange={e => setNewVideo({...newVideo, ctaText: e.target.value})} placeholder="e.g. Shop Now" />
            </div>
            <div className="md:col-span-2">
              {/* --- REPLACED: File Upload for Runway Video --- */}
              <FileUpload 
                 label="Video File (.mp4)"
                 value={newVideo.videoUrl}
                 accept="video/*"
                 onUpload={(url) => setNewVideo({...newVideo, videoUrl: url})}
              />
            </div>
          </div>
          <button onClick={handleAdd} disabled={loading} className="mt-4 bg-[#1C1917] text-white px-6 py-2 rounded font-bold hover:bg-[#FF2865] transition-colors w-full md:w-auto">
            {loading ? 'Adding...' : 'Add Video'}
          </button>
       </div>

       {/* Video Grid */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {videos.map(v => (
            <div key={v._id} className="relative group rounded-xl overflow-hidden aspect-[9/16] bg-black">
               {/* OPTIMIZED VIDEO PREVIEW */}
               <video 
                 src={getOptimizedVideo(v.videoUrl)} 
                 className="w-full h-full object-cover opacity-80" 
                 muted 
                 loop 
                 onMouseOver={e => e.target.play()} 
                 onMouseOut={e => e.target.pause()} 
               />
               
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4">
                  <h3 className="text-white font-serif text-sm md:text-lg leading-tight">{v.title}</h3>
                  <p className="text-[#FF2865] text-[10px] md:text-xs font-bold uppercase mt-1">{v.ctaText}</p>
               </div>

               <button onClick={() => handleDelete(v._id)} className="absolute top-2 right-2 bg-white/20 hover:bg-white p-2 rounded-full text-white hover:text-red-500 transition-all z-20">
                 <Trash2 className="w-4 h-4" />
               </button>
               
               <div className="absolute top-2 left-2">
                 <PlayCircle className="w-5 h-5 text-white/50" />
               </div>
            </div>
          ))}
          
           {videos.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400 italic bg-gray-50 rounded-xl border border-dashed">
              No videos added yet.
            </div>
          )}
       </div>
    </div>
  );
}

// ==========================================
// 5. SHIPPING RATES CMS COMPONENT
// ==========================================
function ShippingCMS({ userInfo }) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    standardShipping: 150,
    ncrShipping: 100,
    freeShippingThreshold: 5000,
    ncrPincodePrefixes: "11,12,201"
  });

  // Simulator State
  const [simCartTotal, setSimCartTotal] = useState(3000);
  const [simPincode, setSimPincode] = useState("110001");

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE_URL}/api/content`)
      .then(res => res.json())
      .then(content => {
        if (content && content.shippingSettings) {
          setSettings({
            standardShipping: Number(content.shippingSettings.standardShipping) >= 0 ? content.shippingSettings.standardShipping : 150,
            ncrShipping: Number(content.shippingSettings.ncrShipping) >= 0 ? content.shippingSettings.ncrShipping : 100,
            freeShippingThreshold: Number(content.shippingSettings.freeShippingThreshold) >= 0 ? content.shippingSettings.freeShippingThreshold : 5000,
            ncrPincodePrefixes: content.shippingSettings.ncrPincodePrefixes || "11,12,201"
          });
        }
      })
      .catch(err => console.error("Failed to load shipping rates", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/content`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userInfo?.token}`
        },
        body: JSON.stringify({
          shippingSettings: settings
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to update shipping settings");
      }

      toast.success("Shipping rates updated successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to update shipping rates");
    } finally {
      setSaving(false);
    }
  };

  // Simulator Calculation
  const simNcrPrefixes = (settings.ncrPincodePrefixes || "").split(',').map(p => p.trim()).filter(Boolean);
  const isSimNCR = simNcrPrefixes.some(prefix => String(simPincode).startsWith(prefix));
  let calculatedSimShipping = Number(settings.standardShipping);
  let simReason = "Pan India Standard Delivery";

  if (Number(simCartTotal) > Number(settings.freeShippingThreshold)) {
    calculatedSimShipping = 0;
    simReason = `Free Shipping (Cart total > ₹${Number(settings.freeShippingThreshold).toLocaleString()})`;
  } else if (isSimNCR) {
    calculatedSimShipping = Number(settings.ncrShipping);
    simReason = `Delhi NCR Regional Delivery (Matched prefix in '${settings.ncrPincodePrefixes}')`;
  }

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center text-gray-400">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1C1917]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between pb-6 border-b border-gray-100 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-[#1C1917]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">Storefront Shipping Rates</h2>
              <p className="text-xs text-gray-500">Configure customer delivery charges and free shipping rules</p>
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-[#1C1917] text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-gray-800 transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Standard Shipping */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
              Pan India Standard Delivery Fee (₹)
            </label>
            <p className="text-[11px] text-gray-400">Base shipping charged across India for orders under the free threshold.</p>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-semibold">₹</span>
              <input
                type="number"
                min="0"
                value={settings.standardShipping}
                onChange={(e) => setSettings({ ...settings, standardShipping: Math.max(0, Number(e.target.value)) })}
                className="w-full bg-[#F9F8F6] border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm font-semibold text-[#1C1917] focus:bg-white focus:border-[#1C1917] outline-none transition-all"
              />
            </div>
          </div>

          {/* Delhi NCR Shipping */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
              Delhi NCR Regional Delivery Fee (₹)
            </label>
            <p className="text-[11px] text-gray-400">Discounted shipping for nearby Delhi NCR customers.</p>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-semibold">₹</span>
              <input
                type="number"
                min="0"
                value={settings.ncrShipping}
                onChange={(e) => setSettings({ ...settings, ncrShipping: Math.max(0, Number(e.target.value)) })}
                className="w-full bg-[#F9F8F6] border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm font-semibold text-[#1C1917] focus:bg-white focus:border-[#1C1917] outline-none transition-all"
              />
            </div>
          </div>

          {/* Free Shipping Minimum */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
              Free Shipping Order Threshold (₹)
            </label>
            <p className="text-[11px] text-gray-400">Orders with cart value strictly greater than this amount receive 100% Free Shipping.</p>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-semibold">₹</span>
              <input
                type="number"
                min="0"
                value={settings.freeShippingThreshold}
                onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Math.max(0, Number(e.target.value)) })}
                className="w-full bg-[#F9F8F6] border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm font-semibold text-[#1C1917] focus:bg-white focus:border-[#1C1917] outline-none transition-all"
              />
            </div>
          </div>

          {/* NCR Pincode Prefixes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
              Delhi NCR Pincode Prefixes
            </label>
            <p className="text-[11px] text-gray-400">Comma-separated starting digits (e.g. 11 for Delhi, 12 for Gurgaon/Faridabad, 201 for Noida/Ghaziabad).</p>
            <input
              type="text"
              value={settings.ncrPincodePrefixes}
              onChange={(e) => setSettings({ ...settings, ncrPincodePrefixes: e.target.value })}
              placeholder="11,12,201"
              className="w-full bg-[#F9F8F6] border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold font-mono text-[#1C1917] focus:bg-white focus:border-[#1C1917] outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {/* Live Rate Simulator */}
      <div className="bg-gradient-to-br from-gray-50 to-amber-50/30 p-6 rounded-2xl border border-gray-200">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Truck className="w-4 h-4 text-amber-700" /> Live Rate Calculator & Preview
        </h3>
        <p className="text-xs text-gray-500 mb-4">
          Test any customer scenario with your current values above to see how they calculate in the cart and checkout.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="text-[10px] uppercase font-bold text-gray-500 mb-1 block">Test Cart Total (₹)</label>
            <input
              type="number"
              value={simCartTotal}
              onChange={(e) => setSimCartTotal(Number(e.target.value))}
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-gray-500 mb-1 block">Test Pincode</label>
            <input
              type="text"
              maxLength={6}
              value={simPincode}
              onChange={(e) => setSimPincode(e.target.value)}
              placeholder="e.g. 110001 or 400001"
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-bold outline-none"
            />
          </div>

          <div className="bg-white p-3 rounded-xl border border-gray-200 flex flex-col justify-center">
            <span className="text-[10px] uppercase font-bold text-gray-400">Customer Shipping Cost</span>
            <span className="text-lg font-bold text-[#1C1917]">
              {calculatedSimShipping === 0 ? (
                <span className="text-green-600 font-bold">FREE</span>
              ) : (
                `₹${calculatedSimShipping.toLocaleString()}`
              )}
            </span>
            <span className="text-[10px] text-gray-500 mt-0.5 truncate">{simReason}</span>
          </div>
        </div>
      </div>
    </div>
  );
}