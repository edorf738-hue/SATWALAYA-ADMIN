import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../config/firebase";

function DailyUpdates() {
  const [updates, setUpdates] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [selBooking, setSelBooking] = useState("");
  const [date, setDate] = useState("");
  const [dayCount, setDayCount] = useState("");
  const [notes, setNotes] = useState("");
  const [staffName, setStaffName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    const unsubUpdates = onSnapshot(collection(db, "daily_updates"), (snap) => {
      setUpdates(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    const unsubBookings = onSnapshot(collection(db, "bookings"), (snap) => {
      setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => {
      unsubUpdates();
      unsubBookings();
    };
  }, []);

  const activeBookings = bookings.filter(
    (b) => b.status === "Confirmed" || b.status === "Check-in",
  );

  // Cari nama hewan dari booking ID
  const getPetName = (bookingId) => {
    const booking = bookings.find((b) => b.id === bookingId);
    return booking ? booking.petNames : "-";
  };

  const handleSave = async () => {
    if (!selBooking || !date || !notes || !staffName) {
      alert("Lengkapi semua field");
      return;
    }
    setSaving(true);
    try {
      let photoUrl = "";

      // Upload foto kalau ada
      if (photo) {
        const fileName = `daily_updates/${selBooking}_${Date.now()}.jpg`;
        const storageRef = ref(storage, fileName);
        await uploadBytes(storageRef, photo);
        photoUrl = await getDownloadURL(storageRef);
      }

      await addDoc(collection(db, "daily_updates"), {
        bookingId: selBooking,
        date,
        dayCount,
        notes,
        staffName,
        photoUrl,
      });

      setShowModal(false);
      setSelBooking("");
      setDate("");
      setDayCount("");
      setNotes("");
      setStaffName("");
      setPhoto(null);
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan update");
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus update ini?")) return;
    try {
      await deleteDoc(doc(db, "daily_updates", id));
    } catch (error) {
      console.error(error);
      alert("Gagal menghapus");
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Daily Updates</h1>
          <p className="text-slate-500">
            Update harian untuk hewan yang sedang dititipkan.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition"
        >
          + Tambah Update
        </button>
      </div>

      {/* Tabel Updates */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-4">Hewan</th>
              <th className="text-left p-4">Tanggal</th>
              <th className="text-left p-4">Hari</th>
              <th className="text-left p-4">Foto</th>
              <th className="text-left p-4">Catatan</th>
              <th className="text-left p-4">Staf</th>
              <th className="text-left p-4">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {updates.map((upd) => (
              <tr
                key={upd.id}
                className="border-b border-slate-100 hover:bg-slate-50 transition"
              >
                <td className="p-4 font-medium text-slate-700">
                  🐾 {getPetName(upd.bookingId)}
                </td>
                <td className="p-4 text-slate-600">{upd.date}</td>
                <td className="p-4">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                    {upd.dayCount}
                  </span>
                </td>
                <td className="p-4">
                  {upd.photoUrl ? (
                    <img
                      src={upd.photoUrl}
                      alt="Foto hewan"
                      className="w-16 h-16 rounded-lg object-cover border border-slate-200 cursor-pointer hover:opacity-80 transition"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewUrl(upd.photoUrl);
                      }}
                    />
                  ) : (
                    <span className="text-slate-400 text-sm">—</span>
                  )}
                </td>
                <td className="p-4 text-slate-600 max-w-xs truncate">
                  {upd.notes}
                </td>
                <td className="p-4 text-slate-600">{upd.staffName}</td>
                <td className="p-4">
                  <button
                    onClick={() => handleDelete(upd.id)}
                    className="px-3 py-1 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition text-sm"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {updates.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            Belum ada daily update. Klik "+ Tambah Update" untuk mulai.
          </div>
        )}
      </div>

      {/* Modal Tambah Update */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-slate-800">
                Tambah Daily Update
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            {/* Pilih Booking Aktif */}
            <div className="mb-4">
              <label className="text-slate-500 text-sm block mb-1">
                Pilih Booking Aktif
              </label>
              <select
                value={selBooking}
                onChange={(e) => setSelBooking(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 bg-white"
              >
                <option value="">-- Pilih booking --</option>
                {activeBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.petNames} — {b.serviceName} ({b.ownerName})
                  </option>
                ))}
              </select>
              {activeBookings.length === 0 && (
                <p className="text-yellow-600 text-xs mt-1">
                  Tidak ada booking aktif. Ubah status booking ke "Confirmed"
                  atau "Check-in" dulu.
                </p>
              )}
            </div>

            {/* Tanggal */}
            <div className="mb-4">
              <label className="text-slate-500 text-sm block mb-1">
                Tanggal
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="25 Mei 2026"
                className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Hari ke- */}
            <div className="mb-4">
              <label className="text-slate-500 text-sm block mb-1">
                Hari ke-
              </label>
              <input
                type="text"
                value={dayCount}
                onChange={(e) => setDayCount(e.target.value)}
                placeholder="Hari ke-1"
                className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Catatan */}
            <div className="mb-4">
              <label className="text-slate-500 text-sm block mb-1">
                Catatan
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Kondisi hewan hari ini..."
                rows={3}
                className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            {/* Nama Staf */}
            <div className="mb-5">
              <label className="text-slate-500 text-sm block mb-1">
                Nama Staf
              </label>
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Kak Rina"
                className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="mb-5">
              <label className="text-slate-500 text-sm block mb-1">
                Foto Hewan (opsional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhoto(e.target.files[0])}
                className="w-full border border-slate-300 rounded-xl px-4 py-2 outline-none bg-white text-sm text-slate-600"
              />
              {photo && (
                <div className="mt-2">
                  <img
                    src={URL.createObjectURL(photo)}
                    alt="Preview"
                    className="w-full max-h-40 object-contain rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 font-medium transition"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Preview Foto */}
      {previewUrl && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 cursor-pointer"
          onClick={() => setPreviewUrl(null)}
        >
          <img
            src={previewUrl}
            alt="Preview"
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

export default DailyUpdates;
