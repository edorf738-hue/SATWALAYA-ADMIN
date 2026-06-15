import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { Building2, Scissors } from "lucide-react";

const EMPTY_SIZES = {
  kecil: { label: "Kecil", weightRange: "< 5 kg", price: "" },
  sedang: { label: "Sedang", weightRange: "5-15 kg", price: "" },
  besar: { label: "Besar", weightRange: "> 15 kg", price: "" },
};

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  category: "hotel",
  icon: "",
  badge: "Populer",
  features: [""],
  sizes: EMPTY_SIZES,
};

function Services() {
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState("semua");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "services"), (snap) => {
      setServices(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const filtered =
    filterCat === "semua"
      ? services
      : services.filter((s) => s.category === filterCat);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (s) => {
    setForm({
      name: s.name || "",
      description: s.description || "",
      price: String(s.price || ""),
      category: s.category || "hotel",
      icon: s.icon || "",
      badge: s.badge || "Populer",
      features: s.features?.length > 0 ? s.features : [""],
      sizes: {
        kecil: {
          label: s.sizes?.kecil?.label || "Kecil",
          weightRange: s.sizes?.kecil?.weightRange || "< 5 kg",
          price: String(s.sizes?.kecil?.price || ""),
        },
        sedang: {
          label: s.sizes?.sedang?.label || "Sedang",
          weightRange: s.sizes?.sedang?.weightRange || "5-15 kg",
          price: String(s.sizes?.sedang?.price || ""),
        },
        besar: {
          label: s.sizes?.besar?.label || "Besar",
          weightRange: s.sizes?.besar?.weightRange || "> 15 kg",
          price: String(s.sizes?.besar?.price || ""),
        },
      },
    });
    setEditingId(s.id);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) {
      alert("Nama dan harga wajib diisi.");
      return;
    }
    setSaving(true);
    const data = {
      name: form.name,
      description: form.description,
      price: parseInt(form.price),
      category: form.category,
      icon: form.icon,
      badge: form.badge,
      features: form.features.filter((f) => f.trim() !== ""),
      sizes: {
        kecil: {
          ...form.sizes.kecil,
          price: parseInt(form.sizes.kecil.price) || 0,
        },
        sedang: {
          ...form.sizes.sedang,
          price: parseInt(form.sizes.sedang.price) || 0,
        },
        besar: {
          ...form.sizes.besar,
          price: parseInt(form.sizes.besar.price) || 0,
        },
      },
    };
    try {
      if (editingId) {
        await updateDoc(doc(db, "services", editingId), data);
      } else {
        await addDoc(collection(db, "services"), data);
      }
      setShowModal(false);
    } catch {
      alert("Gagal menyimpan.");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus layanan ini?")) return;
    await deleteDoc(doc(db, "services", id));
  };

  const updateFeature = (index, value) => {
    const updated = [...form.features];
    updated[index] = value;
    setForm({ ...form, features: updated });
  };

  const addFeature = () =>
    setForm({ ...form, features: [...form.features, ""] });
  const removeFeature = (index) =>
    setForm({ ...form, features: form.features.filter((_, i) => i !== index) });

  const updateSize = (key, field, value) => {
    setForm({
      ...form,
      sizes: { ...form.sizes, [key]: { ...form.sizes[key], [field]: value } },
    });
  };

  const categoryLabel = (cat) => (
    <span className="inline-flex items-center gap-1">
      {cat === "hotel" ? <Building2 size={14} /> : <Scissors size={14} />}
      {cat === "hotel" ? "Hotel" : "Grooming"}
    </span>
  );

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-base font-semibold text-slate-800">Manajemen Layanan</h1>
          <p className="text-xs text-slate-400 mt-0.5">Kelola layanan hotel dan grooming Satwalaya</p>
        </div>
        <div className="flex gap-2">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-indigo-400 bg-white text-slate-600"
          >
            <option value="semua">Semua Kategori</option>
            <option value="hotel">Hotel</option>
            <option value="grooming">Grooming</option>
          </select>
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-medium rounded-lg transition"
          >
            + Tambah Layanan
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Layanan</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Kategori</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Harga Mulai</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Fitur</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{s.icon}</span>
                    <span className="text-sm font-medium text-slate-700">{s.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">{s.badge}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${s.category === "hotel" ? "bg-blue-50 text-blue-600" : "bg-indigo-50 text-indigo-600"}`}>
                    {s.category === "hotel" ? <Building2 size={12} /> : <Scissors size={12} />}
                    {s.category === "hotel" ? "Hotel" : "Grooming"}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-slate-700">
                  Rp{(s.sizes?.kecil?.price || s.price || 0).toLocaleString("id-ID")}
                </td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {s.features?.slice(0, 2).join(", ")}{s.features?.length > 2 ? "..." : ""}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => openEdit(s)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-10 text-sm text-slate-400">Belum ada layanan</div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-800">
                {editingId ? "Edit Layanan" : "Tambah Layanan"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              {/* Info dasar */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-500 text-sm block mb-1">
                    Nama Layanan
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="text-slate-500 text-sm block mb-1">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 bg-white text-sm"
                  >
                    <option value="hotel">Hotel</option>
                    <option value="grooming">Grooming</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-500 text-sm block mb-1">
                    Icon (emoji)
                  </label>
                  <input
                    type="text"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="text-slate-500 text-sm block mb-1">
                    Badge
                  </label>
                  <select
                    value={form.badge}
                    onChange={(e) =>
                      setForm({ ...form, badge: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 bg-white text-sm"
                  >
                    <option value="Populer">Populer</option>
                    <option value="Best value">Best value</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-500 text-sm block mb-1">
                  Harga dasar (Rp) — harga Kecil
                </label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="text-slate-500 text-sm block mb-1">
                  Deskripsi
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={2}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 text-sm resize-none"
                />
              </div>

              {/* Fitur */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-500 text-sm">Fitur</label>
                  <button
                    onClick={addFeature}
                    className="text-indigo-600 text-xs hover:underline"
                  >
                    + Tambah fitur
                  </button>
                </div>
                {form.features.map((f, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={f}
                      onChange={(e) => updateFeature(i, e.target.value)}
                      placeholder={`Fitur ${i + 1}`}
                      className="flex-1 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 text-sm"
                    />
                    {form.features.length > 1 && (
                      <button
                        onClick={() => removeFeature(i)}
                        className="text-red-400 hover:text-red-600 px-2"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Harga per ukuran */}
              <div>
                <label className="text-slate-500 text-sm block mb-2">
                  Harga per ukuran
                </label>
                {["kecil", "sedang", "besar"].map((key) => (
                  <div key={key} className="flex gap-2 mb-2 items-center">
                    <span className="text-sm text-slate-600 w-16 capitalize">
                      {key}
                    </span>
                    <input
                      type="text"
                      value={form.sizes[key].weightRange}
                      onChange={(e) =>
                        updateSize(key, "weightRange", e.target.value)
                      }
                      placeholder="Range berat"
                      className="flex-1 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 text-sm"
                    />
                    <input
                      type="number"
                      value={form.sizes[key].price}
                      onChange={(e) => updateSize(key, "price", e.target.value)}
                      placeholder="Harga"
                      className="w-28 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium transition"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold transition disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Services;
