import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase";

function Pets() {
  const [pets, setPets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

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
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Data Hewan</h1>
          <p className="text-slate-500">
            {pets.length} hewan terdaftar di My Pet ID.
          </p>
        </div>

        <input
          type="text"
          placeholder="Cari nama atau jenis hewan..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-72 border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 bg-white"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-4">Hewan</th>
              <th className="text-left p-4">Jenis</th>
              <th className="text-left p-4">Ras</th>
              <th className="text-left p-4">Umur</th>
              <th className="text-left p-4">Berat</th>
              <th className="text-left p-4">Alergi</th>
              <th className="text-left p-4">Jadwal Makan</th>
              <th className="text-left p-4">Jenis Pakan</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((pet) => (
              <tr
                key={pet.id}
                className="border-b border-slate-100 hover:bg-slate-50 transition"
              >
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{petIcon(pet.type)}</span>
                    <span className="font-medium text-slate-700">{pet.name}</span>
                  </div>
                </td>
                <td className="p-4 text-slate-600">{pet.type || "-"}</td>
                <td className="p-4 text-slate-600">{pet.breed || "-"}</td>
                <td className="p-4 text-slate-600">{pet.age || "-"}</td>
                <td className="p-4 text-slate-600">
                  {pet.weight ? `${pet.weight} kg` : "-"}
                </td>
                <td className="p-4 text-slate-600">{pet.allergy || "-"}</td>
                <td className="p-4 text-slate-600">{pet.feedSchedule || "-"}</td>
                <td className="p-4 text-slate-600">{pet.feedType || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            {searchTerm ? "Tidak ditemukan" : "Belum ada data hewan"}
          </div>
        )}
      </div>
    </div>
  );
}

export default Pets;