const mongoose = require('mongoose');

const siteContentSchema = mongoose.Schema({
  // Changed from single 'hero' object to 'heroSlides' array
  heroSlides: [
    {
      mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
      image: { type: String, default: '' },
      video: { type: String, default: '' },
      title: { type: String, default: "Handcrafted Luxury" },
      subtitle: { type: String, default: "New Collection" },
      cta: { type: String, default: "Shop Now" },
      link: { type: String, default: "/shop" }
    }
  ],
  instagram: {
    photo1: { type: String },
    photo2: { type: String },
    reel: { type: String },
    handle: { type: String, default: "@beadsnbloom.india" }
  },
  shippingSettings: {
    standardShipping: { type: Number, default: 150 },
    ncrShipping: { type: Number, default: 100 },
    freeShippingThreshold: { type: Number, default: 5000 },
    ncrPincodePrefixes: { type: String, default: "11,12,201" }
  },
  festiveContent: {
    type: mongoose.Schema.Types.Mixed
  },
  aboutContent: {
    type: mongoose.Schema.Types.Mixed
  },
  saleContent: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
});

const SiteContent = mongoose.model('SiteContent', siteContentSchema);
module.exports = SiteContent;