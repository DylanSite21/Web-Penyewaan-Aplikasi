"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

type Rental = {
  id: number;
  endDate: string;
  application: {
    id: number;
    name: string;
    category: string;
    thumbnail: string;
    appLink: string;
  };
};

type DashboardData = {
  activeRentals: Rental[];
  expiredRentals: number;
  totalOrders: number;
  notifications: { id: number; title: string; message: string }[];
};

function daysLeft(endDate: string) {
  const diff = new Date(endDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function UserDashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/dashboard")
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setData(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Halo, {session?.user?.name} 👋
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Selamat datang di dashboard kamu
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Aplikasi Aktif",
            value: data?.activeRentals.length ?? 0,
            color: "text-green-400",
          },
          {
            label: "Aplikasi Expired",
            value: data?.expiredRentals ?? 0,
            color: "text-red-400",
          },
          {
            label: "Total Transaksi",
            value: data?.totalOrders ?? 0,
            color: "text-blue-400",
          },
        ].map((card, i) => (
          <div
            key={i}
            className="bg-gray-900 border border-gray-800 rounded-xl p-5"
          >
            <p className="text-gray-400 text-sm mb-2">{card.label}</p>
            {loading ? (
              <div className="h-8 bg-gray-800 rounded w-16 animate-pulse" />
            ) : (
              <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
            )}
          </div>
        ))}
      </div>

      {/* Notifikasi */}
      {!loading && data?.notifications && data.notifications.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-3">Notifikasi Terbaru</h2>
          <div className="space-y-2">
            {data.notifications.map((n) => (
              <div
                key={n.id}
                className="flex gap-3 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg"
              >
                <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                <div>
                  <p className="text-white text-sm font-medium">{n.title}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Aplikasi Aktif */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Aplikasi Aktif</h2>
          <Link
            href="/rentals"
            className="text-blue-400 text-sm hover:text-blue-300 transition"
          >
            Lihat semua
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="h-16 bg-gray-800 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : data?.activeRentals.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">Belum ada aplikasi aktif.</p>
            <Link
              href="/apps"
              className="text-blue-400 text-sm hover:text-blue-300 mt-2 inline-block transition"
            >
              Jelajahi aplikasi →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {data?.activeRentals.map((rental) => {
              const days = daysLeft(rental.endDate);
              return (
                <div
                  key={rental.id}
                  className="flex items-center gap-4 p-3 bg-gray-800 rounded-lg"
                >
                  <img
                    src={rental.application.thumbnail}
                    alt={rental.application.name}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {rental.application.name}
                    </p>
                    <p className="text-gray-400 text-xs">
                      {rental.application.category}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        days <= 3
                          ? "bg-red-500/10 text-red-400"
                          : "bg-green-500/10 text-green-400"
                      }`}
                    >
                      {days} hari lagi
                    </span>
                  </div>
                  <a
                    href={rental.application.appLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-blue-400 hover:text-blue-300 transition"
                  >
                    <svg
                      className="w-5 h-5"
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
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
