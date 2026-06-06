"use client";

import { useEffect, useState } from "react";

type OrderRow = {
  id: number;
  totalAmount: number;
  createdAt: string;
  user: { name: string; email: string };
  orderItems: {
    id: number;
    duration: number;
    price: number;
    applicationPricing: {
      application: { name: string };
    };
  }[];
  payments: {
    id: number;
    amount: number;
    paymentProof: string;
    status: "PENDING" | "SUCCESS" | "REJECTED";
    createdAt: string;
  }[];
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);

  const fetchOrders = () => {
    setLoading(true);
    fetch("/api/admin/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setOrders(data.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleAction = async (
    paymentId: number,
    action: "approve" | "reject",
  ) => {
    setProcessing(paymentId);
    const res = await fetch(`/api/admin/payments/${paymentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    setProcessing(null);

    if (data.success) {
      fetchOrders();
    } else {
      alert(data.message || "Gagal memproses pembayaran.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Manajemen Transaksi</h1>
        <p className="text-gray-400 text-sm mt-1">
          Verifikasi pembayaran dan kelola order user
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-40 bg-gray-900 border border-gray-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-gray-900 border border-gray-800 rounded-xl">
          <p className="text-gray-500 text-sm">Belum ada transaksi.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <p className="text-white font-semibold">Order #{order.id}</p>
                  <p className="text-gray-400 text-sm">
                    {order.user.name} — {order.user.email}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-sm">Tanggal</p>
                  <p className="text-white text-sm">
                    {new Date(order.createdAt).toLocaleDateString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <p className="text-gray-400 text-sm mb-3">Detail Order</p>
                  <div className="space-y-3">
                    {order.orderItems.map((item) => (
                      <div key={item.id} className="text-sm text-gray-200">
                        <p>{item.applicationPricing.application.name}</p>
                        <p className="text-gray-500 text-xs">
                          {item.duration} hari • Rp{" "}
                          {Number(item.price).toLocaleString("id-ID")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <p className="text-gray-400 text-sm mb-3">Total Pembayaran</p>
                  <p className="text-white text-lg font-semibold">
                    Rp {Number(order.totalAmount).toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-4">
                {order.payments.length === 0 ? (
                  <div className="text-gray-400 text-sm">
                    Belum ada bukti pembayaran.
                  </div>
                ) : (
                  order.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="bg-gray-950 border border-gray-800 rounded-xl p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-white font-medium">
                            Pembayaran #{payment.id}
                          </p>
                          <p className="text-gray-500 text-xs">
                            Rp {Number(payment.amount).toLocaleString("id-ID")}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            payment.status === "SUCCESS"
                              ? "bg-green-500/10 text-green-300"
                              : payment.status === "REJECTED"
                                ? "bg-red-500/10 text-red-300"
                                : "bg-yellow-500/10 text-yellow-300"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </div>

                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="text-gray-300 text-sm">
                          Bukti pembayaran:
                          <div className="mt-2">
                            <a
                              href={payment.paymentProof}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-400 hover:text-blue-300 text-sm"
                            >
                              Lihat bukti
                            </a>
                          </div>
                        </div>
                        {payment.status === "PENDING" && (
                          <div className="flex gap-2">
                            <button
                              disabled={processing === payment.id}
                              onClick={() =>
                                handleAction(payment.id, "approve")
                              }
                              className="flex-1 px-3 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm disabled:opacity-50"
                            >
                              Setujui
                            </button>
                            <button
                              disabled={processing === payment.id}
                              onClick={() => handleAction(payment.id, "reject")}
                              className="flex-1 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm disabled:opacity-50"
                            >
                              Tolak
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
