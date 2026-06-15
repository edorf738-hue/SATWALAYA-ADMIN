import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase";

function Pets() {
  const [pets, setPets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "pets"), (snap) => {
      setPets(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const filtered = pets.filter((p) => {
    const keyword = searchTerm.toLowerCase();
    return (
      p.name?.toLowerCase().includes(keyword) ||
      p.type?.toLowerCase().includes(keyword) ||
      p.breed?.toLowerCase().includes(keyword)
    );
  });

  const petIcon = (type) => {
    if (type === "Kucing") return "🐱";
    if (type === "Anjing") return "🐶";
    if (type === "Kelinci") return "🐰";
    return "🐾";
  };

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-base font-semibold text-slate-800">Data Hewan</h1>
          <p className="text-xs text-slate-400 mt-0.5">{pets.length} hewan terdaftar di My Pet ID</p>
        </div>
        <input
          type="text"
          placeholder="Cari nama atau jenis hewan..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-56 border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-indigo-400 bg-white"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Hewan</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Jenis</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Ras</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Umur</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Berat</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Alergi</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Jadwal Makan</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Jenis Pakan</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((pet) => (
              <tr key={pet.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    {pet.photoUrl ? (
                      <img
                        src={pet.photoUrl}
                        alt={pet.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0 cursor-pointer hover:opacity-80 transition"
                        onClick={() => setPreviewUrl(pet.photoUrl)}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-sm shrink-0">
                        {petIcon(pet.type)}
                      </div>
                    )}
                    <span className="text-sm font-medium text-slate-700">{pet.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-500">{pet.type || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{pet.breed || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{pet.age || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{pet.weight ? `${pet.weight} kg` : "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-500 max-w-xs truncate">{pet.allergy || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{pet.feedSchedule || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{pet.feedType || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-10 text-sm text-slate-400">
            {searchTerm ? "Tidak ditemukan" : "Belum ada data hewan"}
          </div>
        )}
      </div>

      {previewUrl && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="flex flex-col items-center gap-4 max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewUrl}
              alt="Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl"
            />
            <button
              onClick={() => setPreviewUrl(null)}
              className="text-white text-sm bg-white/20 px-4 py-2 rounded-xl hover:bg-white/30 transition"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Pets;
