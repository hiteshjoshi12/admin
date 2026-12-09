import { ShieldCheck, Layers, HeartHandshake, Sparkles, Globe, Banknote } from "lucide-react";

export default function EditorialBanner() {
  const hallmarks = [
    { label: "Pure Leather Soles", icon: ShieldCheck },
    { label: "Dual Memory Cushioning", icon: Layers },
    { label: "Bite-Free Guarantee", icon: HeartHandshake },
    { label: "Generational Karigar Craft", icon: Sparkles },
    { label: "Worldwide Express Delivery", icon: Globe },
    { label: "Cash on Delivery in India", icon: Banknote },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-white/85 backdrop-blur-xs rounded-2xl border border-[#EAE0D0] shadow-[0_4px_24px_-12px_rgba(28,25,23,0.08)] overflow-hidden">
        {hallmarks.map(({ label, icon: Icon }, idx) => (
          <div
            key={label}
            className={`flex flex-col items-center justify-center text-center px-3 py-4 sm:py-5 gap-2 border-[#EAE0D0]/70 ${
              idx % 2 === 0 ? "border-r" : ""
            } ${
              idx < 4 ? "border-b" : ""
            } sm:border-b-0 ${
              idx < 3 ? "sm:border-b" : ""
            } ${
              idx % 3 !== 2 ? "sm:border-r" : "sm:border-r-0"
            } lg:border-b-0 ${
              idx < 5 ? "lg:border-r" : "lg:border-r-0"
            }`}
          >
            <Icon className="w-4 h-4 text-[#C5A059] stroke-[1.5] shrink-0" aria-hidden="true" />
            <span className="text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-[#1C1917] leading-snug">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
