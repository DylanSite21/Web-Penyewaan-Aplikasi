"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const CATEGORIES = [
  "Semua",
  "Productivity",
  "Education",
  "Business",
  "Design",
  "Development",
  "Marketing",
  "Finance",
  "Entertainment",
];

type Pricing = { id: number; duration: number; price: number };
type App = {
  id: number;
  name: string;
  description: string;
  category: string;
  thumbnail: string;
  pricing: Pricing[];
};

export default function AppsPage() {
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [addingId, setAddingId] = useState<number | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category !== "Semua") params.set("category", category);

    fetch(`/api/apps?${params}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setApps(data.data);
      })
      .finally(() => setLoading(false));
  }, [search, category]);

  const addToCart = async (applicationPricingId: number, appId: number) => {
    setAddingId(applicationPricingId);
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationPricingId }),
    });
    const data = await res.json();
    setAddingId(null);
    if (data.success) {
      setSuccessId(appId);
      setTimeout(() => setSuccessId(null), 2000);
    } else {
      alert(data.message || "Gagal menambahkan ke keranjang.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Daftar Aplikasi</h1>
        <p className="text-gray-400 text-sm mt-1">
          Pilih aplikasi yang ingin kamu sewa
        </p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Cari aplikasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-900 border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
              category === cat
                ? "bg-blue-600 text-white"
                : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-600"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* App Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 animate-pulse"
            >
              <div className="h-36 bg-gray-800 rounded-lg mb-4" />
              <div className="h-4 bg-gray-800 rounded w-2/3 mb-2" />
              <div className="h-3 bg-gray-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : apps.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500">Tidak ada aplikasi ditemukan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {apps.map((app) => {
            const cheapest = app.pricing[0];
            return (
              <div
                key={app.id}
                className="group relative bg-linear-to-b from-[#12161F] to-[#0F111A] border border-[#2F3646] rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-[#00A0FF]/50"
              >
                {/* Thumbnail Section - Epic Games Style */}
                <div className="relative aspect-video overflow-hidden bg-[#0A0C12]">
                  <Image
                    src={app.thumbnail}
                    alt={app.name}
                    width={400}
                    height={225}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Overlay gradient seperti Epic Games */}
                  <div className="absolute inset-0 bg-linear-to-t from-[#0F111A] via-transparent to-transparent opacity-60" />

                  {/* Category Badge - Top Left */}
                  <span className="absolute top-3 left-3 z-10 text-[10px] font-semibold uppercase tracking-wider bg-black/60 backdrop-blur-sm text-gray-300 px-2.5 py-1 rounded-full border border-white/10">
                    {app.category}
                  </span>

                  {/* Pricing Badge - Top Right (harga termurah) */}
                  {cheapest && (
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-full px-2.5 py-1 border border-white/15">
                      <span className="text-[10px] text-gray-300 font-medium">
                        Start from
                      </span>
                      <span className="text-white text-xs font-bold">
                        Rp {cheapest.price.toLocaleString("id-ID")}
                      </span>
                    </div>
                  )}
                </div>

                {/* Content Section */}
                <div className="p-4 flex flex-col gap-3">
                  {/* Title & Platform Icons */}
                  <div className="flex items-start justify-between">
                    <h3 className="text-white font-bold text-base tracking-tight group-hover:text-blue-400 transition-colors line-clamp-1">
                      {app.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                      <i className="fab fa-windows" />
                      <i className="fab fa-apple" />
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-gray-400 text-xs leading-relaxed line-clamp-2">
                    {app.description}
                  </p>

                  {/* Pricing Options - seperti pilihan edisi di Epic */}
                  <div className="mt-1 space-y-2">
                    {app.pricing.map((p, idx) => (
                      <button
                        key={p.id}
                        disabled={addingId === p.id}
                        onClick={() => addToCart(p.id, app.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-150 bg-blue-200/10 border border-blue-500/30 hover:bg-blue-600/20"
                           
                            ${addingId === p.id ? "cursor-not-allowed opacity-70" : "hover:border-blue-500/50"}
                          `}
                      >
                        <div className="flex flex-col items-start">
                          <span className="text-gray-200 text-xs font-medium">
                            {p.duration} {p.duration === 1 ? "Hari" : "Hari"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-white text-sm font-bold">
                            Rp {p.price.toLocaleString("id-ID")}
                          </span>
                          <span className="text-blue-400 text-xs transition-all group-hover:text-blue-300">
                            {addingId === p.id ? (
                              <i className="fas fa-spinner fa-spin" />
                            ) : (
                              <i className="fas fa-shopping-cart" />
                            )}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Detail Button - Epic Style */}
                  <Link
                    href={`/apps/${app.id}`}
                    className="mt-2 w-full py-2.5 bg-[#0078F2] hover:bg-[#0080FF] text-white text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 group"
                  >
                    <span>Lihat Detail</span>
                    <i className="fas fa-arrow-right text-xs transition-transform group-hover:translate-x-1" />
                  </Link>

                  {/* Success Feedback - Toast Style */}
                  {successId === app.id && (
                    <div className="absolute bottom-20 left-4 right-4 success-toast bg-green-500/90 backdrop-blur-sm text-white text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-2 animate-in slide-in-from-bottom-2">
                      <i className="fas fa-check-circle" />
                      <span>✓ Ditambahkan ke keranjang</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
