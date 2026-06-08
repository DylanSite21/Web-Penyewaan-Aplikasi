"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const CATEGORIES = [
  "Productivity",
  "Education",
  "Business",
  "Design",
  "Development",
  "Marketing",
  "Finance",
  "Entertainment",
];
const DURATIONS = [7, 30, 90];

type Pricing = { duration: number; price: string };
type App = {
  id: number;
  name: string;
  description: string;
  category: string;
  thumbnail: string;
  appLink: string;
  isActive: boolean;
  pricing: { id: number; duration: number; price: number }[];
};

const emptyForm = {
  name: "",
  description: "",
  category: CATEGORIES[0],
  thumbnail: "",
  appLink: "",
  isActive: true,
  pricing: DURATIONS.map((d) => ({ duration: d, price: "" })),
};

export default function AdminApplicationsPage() {
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editApp, setEditApp] = useState<App | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchApps = () => {
    setLoading(true);
    fetch("/api/admin/applications")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setApps(d.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const openCreate = () => {
    setEditApp(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (app: App) => {
    setEditApp(app);
    setForm({
      name: app.name,
      description: app.description,
      category: app.category,
      thumbnail: app.thumbnail,
      appLink: app.appLink,
      isActive: app.isActive,
      pricing: DURATIONS.map((d) => {
        const found = app.pricing.find((p) => p.duration === d);
        return { duration: d, price: found ? String(found.price) : "" };
      }),
    });
    setModalOpen(true);
  };

  const handlePricingChange = (duration: number, value: string) => {
    setForm((f) => ({
      ...f,
      pricing: f.pricing.map((p) =>
        p.duration === duration ? { ...p, price: value } : p,
      ),
    }));
  };

  const handleSave = async () => {
    const filledPricing = form.pricing.filter((p) => p.price !== "");
    const formData = new FormData();
    if (
      !form.name ||
      !form.description ||
      !form.appLink ||
      filledPricing.length === 0
    ) {
      alert("Lengkapi semua field dan minimal satu harga durasi.");
      return;
    }

    setSaving(true);

    formData.append("name", form.name);
    formData.append("description", form.description);
    formData.append("category", form.category);
    formData.append("appLink", form.appLink);
    formData.append("isActive", String(form.isActive));

    if (thumbnailFile) {
      formData.append("thumbnail", thumbnailFile);
    }

    formData.append(
      "pricing",
      JSON.stringify(
        filledPricing.map((p) => ({
          duration: p.duration,
          price: parseFloat(p.price),
        })),
      ),
    );

    const url = editApp
      ? `/api/admin/applications/${editApp.id}`
      : "/api/admin/applications";
    const method = editApp ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      body: formData,
    });

    const text = await res.text();

    console.log("Response:", text);

    const data = text ? JSON.parse(text) : null;
    setSaving(false);

    if (data.success) {
      setModalOpen(false);
      fetchApps();
    } else {
      alert(data.message || "Gagal menyimpan.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus aplikasi ini?")) return;
    setDeleteId(id);
    await fetch(`/api/admin/applications/${id}`, { method: "DELETE" });
    setDeleteId(null);
    fetchApps();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Manajemen Aplikasi</h1>
          <p className="text-gray-400 text-sm mt-1">
            Kelola aplikasi yang tersedia untuk disewa
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition"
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Tambah Aplikasi
        </button>
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-gray-400 font-medium">
                  Aplikasi
                </th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">
                  Kategori
                </th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">
                  Harga Mulai
                </th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">
                  Status
                </th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-800">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-800 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : apps.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-500">
                    Belum ada aplikasi. Tambahkan sekarang!
                  </td>
                </tr>
              ) : (
                apps.map((app) => {
                  const minPrice =
                    app.pricing.length > 0
                      ? Math.min(...app.pricing.map((p) => Number(p.price)))
                      : null;
                  return (
                    <tr
                      key={app.id}
                      className="border-b border-gray-800 hover:bg-gray-800/50 transition"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Image
                            src={app.thumbnail}
                            alt={app.name}
                            width={32}
                            height={32}
                            className="rounded-lg object-cover"
                          />
                          <div>
                            <p className="text-white font-medium">{app.name}</p>
                            <p className="text-gray-500 text-xs truncate max-w-45">
                              {app.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-full">
                          {app.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white">
                        {minPrice
                          ? `Rp ${minPrice.toLocaleString("id-ID")}`
                          : "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded-full ${
                            app.isActive
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {app.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(app)}
                            className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition"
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
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(app.id)}
                            disabled={deleteId === app.id}
                            className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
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
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <h2 className="text-white font-bold text-lg">
                {editApp ? "Edit Aplikasi" : "Tambah Aplikasi"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-white transition"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Nama */}
              <div>
                <label className="block text-sm text-gray-300 mb-1.5">
                  Nama Aplikasi
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                  placeholder="Nama aplikasi"
                />
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-sm text-gray-300 mb-1.5">
                  Deskripsi
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition resize-none"
                  placeholder="Deskripsi aplikasi"
                />
              </div>

              {/* Kategori */}
              <div>
                <label className="block text-sm text-gray-300 mb-1.5">
                  Kategori
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500 transition"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Thumbnail */}
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Thumbnail
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setThumbnailFile(e.target.files?.[0] || null)
                  }
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white file:bg-blue-600 file:border-0 file:px-3 file:py-1 file:rounded-md file:text-white"
                />

                {thumbnailFile && (
                  <img
                    src={URL.createObjectURL(thumbnailFile)}
                    alt="Preview"
                    className="mt-3 w-24 h-24 object-cover rounded-lg border border-gray-700"
                  />
                )}

                {!thumbnailFile && form.thumbnail && (
                  <img
                    src={form.thumbnail}
                    alt="Preview"
                    className="mt-3 w-24 h-24 object-cover rounded-lg border border-gray-700"
                  />
                )}
              </div>

              {/* App Link */}
              <div>
                <label className="block text-sm text-gray-300 mb-1.5">
                  Link Aplikasi
                </label>
                <input
                  value={form.appLink}
                  onChange={(e) =>
                    setForm({ ...form, appLink: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                  placeholder="https://..."
                />
              </div>

              {/* Pricing */}
              <div>
                <label className="block text-sm text-gray-300 mb-1.5">
                  Harga per Durasi
                </label>
                <div className="space-y-2">
                  {form.pricing.map((p) => (
                    <div key={p.duration} className="flex items-center gap-3">
                      <span className="text-gray-400 text-sm w-20 shrink-0">
                        {p.duration} hari
                      </span>
                      <input
                        type="number"
                        value={p.price}
                        onChange={(e) =>
                          handlePricingChange(p.duration, e.target.value)
                        }
                        className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                        placeholder="Harga (kosongkan jika tidak tersedia)"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="w-4 h-4 accent-blue-600"
                />
                <label htmlFor="isActive" className="text-sm text-gray-300">
                  Aktifkan aplikasi
                </label>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-gray-800">
              <button
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium rounded-lg transition"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white text-sm font-semibold rounded-lg transition"
              >
                {saving
                  ? "Menyimpan..."
                  : editApp
                    ? "Simpan Perubahan"
                    : "Tambah Aplikasi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
