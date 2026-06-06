"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function AppDetailPage() {
  const params = useParams();

  const [app, setApp] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/apps/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setApp(d.data);
        }
      });
  }, [params.id]);

  if (!app) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <img
        src={app.thumbnail}
        alt={app.name}
        className="w-full h-80 object-cover rounded-xl"
      />

      <div>
        <h1 className="text-3xl font-bold text-white">{app.name}</h1>

        <p className="text-gray-400 mt-2">{app.category}</p>
      </div>

      <div className="bg-gray-900 rounded-xl p-5">
        <h2 className="font-semibold text-white mb-3">Deskripsi</h2>

        <p className="text-gray-300">{app.description}</p>
      </div>

      <div className="bg-gray-900 rounded-xl p-5">
        <h2 className="font-semibold text-white mb-3">Paket Harga</h2>

        <div className="space-y-3">
          {app.pricing.map((item: any) => (
            <div key={item.id} className="flex justify-between">
              <span>{item.duration} Hari</span>

              <span>Rp {Number(item.price).toLocaleString("id-ID")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
