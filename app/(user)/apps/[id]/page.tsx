"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Pricing = { id: number; duration: number; price: number };
type App = {
  id: number;
  name: string;
  description: string;
  category: string;
  thumbnail: string;
  pricing: Pricing[];
};

export default function AppDetailPage() {
  const params = useParams();
  const [app, setApp] = useState<App | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/apps/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setApp(d.data);
        }
        setLoading(false);
      });
  }, [params.id]);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400">Aplikasi tidak ditemukan.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative group overflow-hidden rounded-2xl">
        <img
          src={app.thumbnail}
          alt={app.name}
          className="w-full h-80 object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#0B0E14] via-transparent to-transparent opacity-60 rounded-2xl" />
      </div>

      <div>
        <div className="inline-block bg-blue-600/20 backdrop-blur-sm text-blue-400 text-xs font-semibold px-3 py-1 rounded-full mb-3 border border-blue-500/30">
          {app.category}
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">{app.name}</h1>
      </div>

      <div className="bg-linear-to-br from-[#12161F] to-[#0F111A] rounded-2xl border border-[#2F3646] p-6 hover:border-[#00A0FF]/30 transition-all">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-5 bg-blue-500 rounded-full" />
          <h2 className="font-semibold text-white">Deskripsi</h2>
        </div>
        <p className="text-gray-300 leading-relaxed">{app.description}</p>
      </div>

      <div className="bg-linear-to-br from-[#12161F] to-[#0F111A] rounded-2xl border border-[#2F3646] p-6">
        <div className="flex items-center gap-2 mb-4">
          <i className="fas fa-tag text-blue-400" />
          <h2 className="font-semibold text-white">Paket Harga</h2>
        </div>

        <div className="space-y-3">
          {app.pricing.map((item, idx) => (
            <button
              key={item.id}
              disabled={addingId === item.id}
              onClick={() => addToCart(item.id, app.id)}
              className={`w-full flex justify-between items-center p-3 rounded-xl transition-all cursor-pointer ${
                idx === 0
                  ? "bg-blue-600/10 border border-blue-500/30 hover:bg-blue-600/20"
                  : "bg-[#1A1E2A] border border-[#2A3040] hover:border-[#3A4055] hover:bg-[#222838]"
              } ${addingId === item.id ? "opacity-70 cursor-not-allowed" : ""}`}
            >
              <div className="flex flex-col text-left">
                <span className="text-white font-medium text-sm">
                  {item.duration} {item.duration === 1 ? "Hari" : "Hari"}
                </span>
                {idx === 0 && (
                  <span className="text-[10px] text-blue-400">Best Deal</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white font-bold">
                  Rp {Number(item.price).toLocaleString("id-ID")}
                </span>
                <span className="text-blue-400 text-xs transition-all">
                  {addingId === item.id ? (
                    <i className="fas fa-spinner fa-spin" />
                  ) : (
                    <i className="fas fa-shopping-cart" />
                  )}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Success Feedback */}
      {successId === app.id && (
        <div className="fixed top-4 right-4 z-50 bg-green-500/90 backdrop-blur-sm text-white text-sm py-3 px-5 rounded-xl flex items-center gap-2 shadow-lg animate-in slide-in-from-bottom-2">
          <i className="fas fa-check-circle" />
          <span>✓ Ditambahkan ke keranjang</span>
        </div>
      )}
    </div>
  );
}
