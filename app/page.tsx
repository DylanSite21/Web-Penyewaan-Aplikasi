import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-gray-800 bg-gray-950/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold">
            App<span className="text-blue-400">Rental</span>
          </h1>

          <div className="flex items-center gap-3">
            <Link
              href="/applications"
              className="text-gray-300 hover:text-white transition"
            >
              Aplikasi
            </Link>

            <Link
              href="/login"
              className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 transition"
            >
              Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 border border-blue-500/20 bg-blue-500/10 px-4 py-2 rounded-full text-blue-400 text-sm mb-6">
            🚀 Platform Penyewaan Aplikasi Premium
          </div>

          <h1 className="text-5xl md:text-6xl font-bold leading-tight max-w-4xl mx-auto">
            Sewa Aplikasi Premium
            <span className="text-blue-400"> Dengan Mudah</span>
          </h1>

          <p className="mt-6 text-gray-400 text-lg max-w-2xl mx-auto">
            Canva Pro, ChatGPT Plus, CapCut Pro, Microsoft 365 dan berbagai
            aplikasi premium lainnya dengan harga yang lebih terjangkau.
          </p>

          <div className="flex justify-center gap-4 mt-10">
            <Link
              href="/apps"
              className="px-6 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition"
            >
              Jelajahi Aplikasi
            </Link>

            <Link
              href="/register"
              className="px-6 py-3 rounded-xl border border-gray-700 hover:bg-gray-900 transition"
            >
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: "100+",
              subtitle: "Aplikasi Premium",
            },
            {
              title: "500+",
              subtitle: "Pengguna Aktif",
            },
            {
              title: "99%",
              subtitle: "Kepuasan Pelanggan",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-6"
            >
              <h3 className="text-3xl font-bold text-blue-400">{item.title}</h3>
              <p className="text-gray-400 mt-2">{item.subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-3xl font-bold text-center mb-12">
          Kenapa Memilih Kami?
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="font-semibold text-lg mb-2">Aktivasi Instan</h3>
            <p className="text-gray-400">
              Akun langsung aktif setelah pembayaran berhasil.
            </p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <div className="text-3xl mb-4">🔒</div>
            <h3 className="font-semibold text-lg mb-2">Aman & Terpercaya</h3>
            <p className="text-gray-400">
              Sistem transaksi dan pengelolaan akun yang aman.
            </p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <div className="text-3xl mb-4">💰</div>
            <h3 className="font-semibold text-lg mb-2">Harga Terjangkau</h3>
            <p className="text-gray-400">
              Bayar sesuai durasi sewa yang dibutuhkan.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="bg-gradient-to-r from-blue-500/10 to-blue-600/10 border border-blue-500/20 rounded-3xl p-12 text-center">
          <h2 className="text-4xl font-bold">Mulai Sewa Aplikasi Sekarang</h2>

          <p className="text-gray-400 mt-4">
            Dapatkan akses ke aplikasi premium favoritmu.
          </p>

          <Link
            href="/applications"
            className="inline-block mt-8 px-8 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition"
          >
            Lihat Katalog
          </Link>
        </div>
      </section>
    </div>
  );
}
