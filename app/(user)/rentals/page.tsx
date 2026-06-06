"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Rental = {
  id: number;
  startDate: string;
  endDate: string;
  status: "PENDING" | "ACTIVE" | "EXPIRED";
  application: {
    id: number;
    name: string;
    category: string;
    thumbnail: string;
    appLink: string;
    pricing: { id: number; duration: number; price: number }[];
  };
};

const STATUS_LABEL: Record<string, { label: string; class: string }> = {
  PENDING: {
    label: "Menunggu Verifikasi",
    class: "bg-yellow-500/10 text-yellow-400",
  },
  ACTIVE: { label: "Aktif", class: "bg-green-500/10 text-green-400" },
  EXPIRED: { label: "Expired", class: "bg-red-500/10 text-red-400" },
};

function daysLeft(endDate: string) {
  const diff = new Date(endDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function RentalsPage() {
  const router = useRouter();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"ACTIVE" | "PENDING" | "EXPIRED">("ACTIVE");
  const [renewModal, setRenewModal] = useState<Rental | null>(null);
  const [selectedPricingId, setSelectedPricingId] = useState<number | null>(
    null,
  );
  const [renewing, setRenewing] = useState(false);

  useEffect(() => {
    fetch("/api/rentals")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setRentals(d.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = rentals.filter((r) => r.status === tab);

  const handleRenew = async () => {
    if (!selectedPricingId || !renewModal) return;
    setRenewing(true);

    // Tambah ke cart lalu checkout langsung
    const cartRes = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationPricingId: selectedPricingId }),
    });
    const cartData = await cartRes.json();

    if (
      !cartData.success &&
      cartData.message !== "Aplikasi sudah ada di keranjang."
    ) {
      alert(cartData.message);
      setRenewing(false);
      return;
    }

    const checkoutRes = await fetch("/api/checkout", { method: "POST" });
    const checkoutData = await checkoutRes.json();
    setRenewing(false);

    if (checkoutData.success) {
      setRenewModal(null);
      router.push(`/orders/${checkoutData.data.id}/payment`);
    } else {
      alert(checkoutData.message || "Gagal melakukan perpanjangan.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Penyewaan Saya</h1>
        <p className="text-gray-400 text-sm mt-1">
          Kelola semua penyewaan aplikasi kamu
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(["ACTIVE", "PENDING", "EXPIRED"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === t
                ? "bg-blue-600 text-white"
                : "bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            {STATUS_LABEL[t].label}
            <span className="ml-2 text-xs opacity-70">
              ({rentals.filter((r) => r.status === t).length})
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 bg-gray-900 border border-gray-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-gray-900 border border-gray-800 rounded-xl">
          <p className="text-gray-500 text-sm">
            Tidak ada penyewaan dengan status ini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rental) => {
            const days = daysLeft(rental.endDate);
            const s = STATUS_LABEL[rental.status];
            return (
              <div
                key={rental.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={rental.application.thumbnail}
                    alt={rental.application.name}
                    className="w-12 h-12 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white font-medium">
                        {rental.application.name}
                      </p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${s.class}`}
                      >
                        {s.label}
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs">
                      {rental.application.category}
                    </p>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {new Date(rental.startDate).toLocaleDateString("id-ID")} —{" "}
                      {new Date(rental.endDate).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {rental.status === "ACTIVE" && (
                      <>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            days <= 3
                              ? "bg-red-500/10 text-red-400"
                              : "bg-gray-800 text-gray-400"
                          }`}
                        >
                          {days} hari lagi
                        </span>
                        <a
                          href={rental.application.appLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                            />
                          </svg>
                        </a>
                        <button
                          onClick={() => {
                            setRenewModal(rental);
                            setSelectedPricingId(null);
                          }}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition"
                        >
                          Perpanjang
                        </button>
                      </>
                    )}
                    {rental.status === "EXPIRED" && (
                      <button
                        onClick={() => {
                          setRenewModal(rental);
                          setSelectedPricingId(null);
                        }}
                        className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs font-medium rounded-lg transition"
                      >
                        Sewa Lagi
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Renew Modal */}
      {renewModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-sm p-6">
            <h2 className="text-white font-bold text-lg mb-1">
              Perpanjang Sewa
            </h2>
            <p className="text-gray-400 text-sm mb-4">
              {renewModal.application.name}
            </p>

            <p className="text-gray-300 text-sm mb-3">
              Pilih durasi perpanjangan:
            </p>
            <div className="space-y-2 mb-6">
              {renewModal.application.pricing.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPricingId(p.id)}
                  className={`w-full flex justify-between items-center px-4 py-3 rounded-lg border transition text-sm ${
                    selectedPricingId === p.id
                      ? "border-blue-500 bg-blue-500/10 text-white"
                      : "border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600"
                  }`}
                >
                  <span>{p.duration} hari</span>
                  <span className="font-semibold">
                    Rp {Number(p.price).toLocaleString("id-ID")}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setRenewModal(null)}
                className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded-lg transition"
              >
                Batal
              </button>
              <button
                onClick={handleRenew}
                disabled={!selectedPricingId || renewing}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition"
              >
                {renewing ? "Memproses..." : "Lanjut Bayar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
