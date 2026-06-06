"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

type Order = {
  id: number;
  totalAmount: number;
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
    status: "PENDING" | "SUCCESS" | "REJECTED";
    paymentProof: string;
    amount: number;
    createdAt: string;
  }[];
};

export default function PaymentPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!id) return;

    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setOrder(d.data);
      });
  }, [id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleUpload = async () => {
    if (!file || !order) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("orderId", String(order.id));
    formData.append("amount", String(order.totalAmount));

    const res = await fetch("/api/payments", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    setUploading(false);

    if (data.success) {
      router.push("/rentals?payment=pending");
    } else {
      alert(data.message || "Gagal mengupload bukti pembayaran.");
    }
  };

  const hasPaid = order?.payments.some(
    (payment) => payment.status === "SUCCESS",
  );

  if (!order) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Upload Bukti Pembayaran
        </h1>
        <p className="text-gray-400 text-sm mt-1">Order #{order.id}</p>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h2 className="text-white font-semibold mb-3">Ringkasan Pesanan</h2>
        <div className="space-y-2 mb-4">
          {order.orderItems.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-400">
                {item.applicationPricing.application.name} ({item.duration}{" "}
                hari)
              </span>
              <span className="text-gray-300">
                Rp {Number(item.price).toLocaleString("id-ID")}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-800 pt-3 flex justify-between">
          <span className="text-white font-semibold">Total Pembayaran</span>
          <span className="text-blue-400 font-bold text-lg">
            Rp {Number(order.totalAmount).toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* Upload */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
        <h2 className="text-white font-semibold">Bukti Pembayaran</h2>
        <p className="text-gray-400 text-sm">
          Upload screenshot/foto bukti transfer. Format: JPG, JPEG, PNG.
        </p>

        <label className="block cursor-pointer">
          <input
            type="file"
            accept=".jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="hidden"
          />
          {preview ? (
            <img
              src={preview}
              alt="Preview"
              className="w-full rounded-lg object-cover max-h-64"
            />
          ) : (
            <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center hover:border-blue-500 transition">
              <svg
                className="w-10 h-10 text-gray-600 mx-auto mb-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p className="text-gray-400 text-sm">Klik untuk pilih file</p>
            </div>
          )}
        </label>

        {preview && (
          <button
            onClick={() => {
              setFile(null);
              setPreview(null);
            }}
            className="text-xs text-red-400 hover:text-red-300 transition"
          >
            Ganti file
          </button>
        )}

        {hasPaid ? (
          <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-200">
            Pembayaran untuk order ini sudah diverifikasi. Terima kasih.
          </div>
        ) : (
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition"
          >
            {uploading ? "Mengupload..." : "Kirim Bukti Pembayaran"}
          </button>
        )}
      </div>
    </div>
  );
}
