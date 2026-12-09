import React, { Suspense, lazy } from "react";
import SEO from "../components/seo/SEO";
import { getOrganizationSchema, getWebSiteSchema, getStoreSchema, getFAQSchema } from "../components/seo/schemaUtils";

// --- 1. CRITICAL IMPORTS (Load Immediately Above the Fold) ---
import Hero from "../components/HomePage/HeroNew";
import EditorialBanner from "../components/HomePage/EditorialBanner";
import { FAQ_DATA } from "../data/faqData";
import seoCopy from "@shared/seoCopy.json";

// --- 2. LAZY IMPORTS (Loaded On Demand to Preserve Fast TBT and PageSpeed) ---
const CollectionTiles = lazy(() => import("../components/HomePage/CollectionTiles"));
const CraftAnatomy = lazy(() => import("../components/HomePage/CraftAnatomy"));
const BestSellers = lazy(() => import("../components/HomePage/BestSellers"));
const FeaturedOffers = lazy(() => import("../components/FeaturedOffers"));
const OccasionLookbook = lazy(() => import("../components/HomePage/OccasionLookbook"));
const VideoShowcase = lazy(() => import("../components/HomePage/VideoShowcase"));
const BrandStory = lazy(() => import("../components/HomePage/BrandStory"));
const StoreTrustFAQ = lazy(() => import("../components/HomePage/StoreTrustFAQ"));
const InstagramFeed = lazy(() => import("../components/HomePage/InstagramFeed"));

// --- 3. LOADING SKELETONS ---
import {
  GridSkeleton,
  BestSellerSkeleton,
  VideoScrollSkeleton,
  InstagramSkeleton
} from "../components/loaders/SectionLoader";

const SectionSpacer = () => <div className="h-96 w-full bg-[#FAF8F5] animate-pulse" />;

const HomePage = () => {
  const homeSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      getStoreSchema(),
      getOrganizationSchema(),
      getWebSiteSchema(),
      getFAQSchema(FAQ_DATA)
    ]
  };

  return (
    <div className="bg-white">
      <SEO
        title={seoCopy.routes["/"].title}
        description={seoCopy.routes["/"].metaDescription}
        canonical="/"
        keywords="handcrafted juttis, bridal juttis, punjabi juttis online, festive footwear, wedding mojris, casual juttis, beads and bloom, cash on delivery juttis, worldwide shipping juttis"
        schema={homeSchema}
      />

      {/* 1. Cinematic Hero Showcase */}
      <Hero />

      {/* 2. Brand Intro & Editorial Hallmarks */}
      <section className="bg-[#FAF8F5] border-y border-[#EAE0D0]/80 py-12 sm:py-16 md:py-20" aria-label="Brand Introduction and Atelier Standards">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center justify-center gap-3 mb-3">
            <span className="w-6 h-[1px] bg-[#C5A059]/70" aria-hidden="true" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#8B5E3C]">
              The Atelier Promise
            </span>
            <span className="w-6 h-[1px] bg-[#C5A059]/70" aria-hidden="true" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-serif text-[#1C1917] leading-[1.15] mb-4">
            Handcrafted Punjabi Juttis{" "}
            <span className="italic font-light text-[#8B5E3C]">&amp; Bridal Mojaris</span>
          </h2>

          <p className="text-sm sm:text-base text-stone-600 font-sans font-light leading-relaxed">
            Beads &amp; Bloom crafts luxury handcrafted Punjabi juttis and bridal mojaris, embroidered by master artisans with pure leather soles and double-padded cushioning. Designed for modern weddings, festive occasions, and everyday elegance. Enjoy Cash on Delivery (COD) across India and express worldwide shipping for trousseaus across the globe.
          </p>
        </div>

        <EditorialBanner />
      </section>

      {/* 3. Arch Category Portals */}
      <Suspense fallback={<div className="py-24 px-4"><GridSkeleton count={3} type="arch" /></div>}>
        <CollectionTiles />
      </Suspense>

      {/* 4. Artisanal Architecture: The Anatomy of a Handcrafted Jutti (Rich Images) */}
      <Suspense fallback={<SectionSpacer />}>
        <CraftAnatomy />
      </Suspense>

      {/* 5. Best Sellers Spotlight */}
      <Suspense fallback={<div className="py-24 px-4"><BestSellerSkeleton /></div>}>
        <BestSellers />
      </Suspense>

      {/* 6. Curated Occasion Lookbook (Rich Imagery for Wedding & Festive Styling) */}
      <Suspense fallback={<SectionSpacer />}>
        <OccasionLookbook />
      </Suspense>

      {/* 7. Limited Atelier Privileges & Offers */}
      <Suspense fallback={<div className="h-48 w-full bg-[#FAF8F5]" />}>
        <FeaturedOffers />
      </Suspense>

      {/* 8. Runway Motion Video Showcase */}
      <Suspense fallback={<VideoScrollSkeleton />}>
        <VideoShowcase />
      </Suspense>

      {/* 9. The Atelier Heritage Story (Editorial Dual-Photo Layout) */}
      <Suspense fallback={<SectionSpacer />}>
        <BrandStory />
      </Suspense>

      {/* 10. Frequently Asked Questions & Information */}
      <Suspense fallback={<SectionSpacer />}>
        <StoreTrustFAQ />
      </Suspense>

      {/* 11. Social Journal & Real Bride Community */}
      <Suspense fallback={<InstagramSkeleton />}>
        <InstagramFeed />
      </Suspense>
    </div>
  );
};

export default HomePage;