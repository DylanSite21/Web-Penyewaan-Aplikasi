"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = {
  id: number;
  applicationPricing: {
    id: number;
    duration: number;
    price: number;
    application: {
      id: number;
      name: string;
      category: string;
      thumbnail: string;
    };
  };
};

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const fetchCart = () => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setCart(d.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleDelete = async (cartId: number) => {
    setDeletingId(cartId);
    await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cartId }),
    });
    setDeletingId(null);
    fetchCart();
  };

  const handleCheckout = async () => {
    setCheckingOut(true);
    const res = await fetch("/api/checkout", { method: "POST" });
    const data = await res.json();
    setCheckingOut(false);

    if (data.success) {
      router.push(`/orders/${data.data.id}/payment`);
    } else {
      alert(data.message || "Gagal melakukan checkout.");
    }
  };

  const total = cart.reduce(
    (sum, item) => sum + Number(item.applicationPricing.price),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Keranjang</h1>
        <p className="text-gray-400 text-sm mt-1">
          Review aplikasi sebelum checkout
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-20 bg-gray-900 border border-gray-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : cart.length === 0 ? (
        <div className="text-center py-16 bg-gray-900 border border-gray-800 rounded-xl">
          <svg
            className="w-12 h-12 text-gray-700 mx-auto mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <p className="text-gray-500 mb-3">Keranjang kamu kosong.</p>
          <a
            href="/apps"
            className="text-blue-400 hover:text-blue-300 text-sm transition"
          >
            Jelajahi aplikasi →
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Item List */}
          <div className="lg:col-span-2 space-y-3">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4"
              >
                <img
                  src={item.applicationPricing.application.thumbnail}
                  alt={item.applicationPricing.application.name}
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium">
                    {item.applicationPricing.application.name}
                  </p>
                  <p className="text-gray-400 text-xs">
                    {item.applicationPricing.application.category}
                  </p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    {item.applicationPricing.duration} hari
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-white font-semibold">
                    Rp{" "}
                    {Number(item.applicationPricing.price).toLocaleString(
                      "id-ID",
                    )}
                  </p>
                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    className="text-red-400 hover:text-red-300 text-xs mt-1 transition"
                  >
                    {deletingId === item.id ? "Menghapus..." : "Hapus"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 h-fit">
            <h2 className="text-white font-semibold mb-4">Ringkasan Order</h2>
            <div className="space-y-2 mb-4">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-400 truncate mr-2">
                    {item.applicationPricing.application.name}
                  </span>
                  <span className="text-gray-300 shrink-0">
                    Rp{" "}
                    {Number(item.applicationPricing.price).toLocaleString(
                      "id-ID",
                    )}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-800 pt-4 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-300 font-medium">Total</span>
                <span className="text-white font-bold">
                  Rp {total.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold rounded-lg transition"
            >
              {checkingOut ? "Memproses..." : "Checkout Sekarang"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
