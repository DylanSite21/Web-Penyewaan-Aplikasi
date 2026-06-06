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
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {apps.map((app) => {
            const cheapest = app.pricing[0];
            return (
              <div
                key={app.id}
                className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col"
              >
                {/* Thumbnail */}
                <Image
                  src={app.thumbnail}
                  alt={app.name}
                  width={32}
                  height={32}
                  className="rounded-lg object-cover"
                />

                {/* Content */}
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-white font-semibold text-sm">
                      {app.name}
                    </h3>
                    <span className="shrink-0 text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
                      {app.category}
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs line-clamp-2 mb-3">
                    {app.description}
                  </p>

                  {/* Pricing options */}
                  <div className="space-y-1.5 mb-4 flex-1">
                    {app.pricing.map((p) => (
                      <button
                        key={p.id}
                        disabled={addingId === p.id}
                        onClick={() => addToCart(p.id, app.id)}
                        className="w-full flex items-center justify-between px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition group"
                      >
                        <span className="text-gray-300 text-xs">
                          {p.duration} hari
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-white text-xs font-semibold">
                            Rp {Number(p.price).toLocaleString("id-ID")}
                          </span>
                          <span className="text-blue-400 text-xs group-hover:text-blue-300">
                            {addingId === p.id ? "..." : "+ Keranjang"}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                  <Link
                    href={`/apps/${app.id}`}
                    className="px-4 py-2 bg-blue-600 rounded-lg"
                  >
                    Lihat Detail
                  </Link>

                  {/* Success feedback */}
                  {successId === app.id && (
                    <p className="text-green-400 text-xs text-center">
                      ✓ Ditambahkan ke keranjang
                    </p>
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
