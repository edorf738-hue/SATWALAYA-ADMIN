import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../config/firebase";

function DailyUpdates() {
  const [updates, setUpdates] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState(null); // null = mode tambah, object = mode edit

  // Form state
  const [selBooking, setSelBooking] = useState("");
  const [date, setDate] = useState("");
  const [dayCount, setDayCount] = useState("");
  const [notes, setNotes] = useState("");
  const [staffName, setStaffName] = useState("");
  const [photos, setPhotos] = useState([]); // array of File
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

  const openAdd = () => {
    setEditingUpdate(null);
    setSelBooking("");
    setDate("");
    setDayCount("");
    setNotes("");
    setStaffName("");
    setPhotos([]);
    setShowModal(true);
  };

  const openEdit = (upd) => {
    setEditingUpdate(upd);
    setNotes(upd.notes || "");
    setStaffName(upd.staffName || "");
    setPhotos([]); // file baru yang mau ditambah
    setShowModal(true);
  };

  const handleSave = async () => {
    if (editingUpdate) {
      // Mode edit — upload foto baru dan append ke mediaUrls yang sudah ada
      if (photos.length === 0 && !notes && !staffName) {
        alert("Tidak ada perubahan");
        return;
      }
      setSaving(true);
      try {
        const newUrls = [];
        for (const photo of photos) {
          const storageRef = ref(
            storage,
            `daily_updates/${editingUpdate.bookingId}_${Date.now()}_${photo.name}`,
          );
          await uploadBytes(storageRef, photo);
          const url = await getDownloadURL(storageRef);
          newUrls.push(url);
        }

        // Ambil mediaUrls yang sudah ada (atau konversi dari photoUrl lama)
        const existing =
          editingUpdate.mediaUrls?.length > 0
            ? editingUpdate.mediaUrls
            : editingUpdate.photoUrl
              ? [editingUpdate.photoUrl]
              : [];

        await updateDoc(doc(db, "daily_updates", editingUpdate.id), {
          notes: notes || editingUpdate.notes,
          staffName: staffName || editingUpdate.staffName,
          mediaUrls: [...existing, ...newUrls],
        });
        setShowModal(false);
      } catch (err) {
        console.error(err);
        alert("Gagal menyimpan");
      }
      setSaving(false);
    } else {
      // Mode tambah baru
      if (!selBooking || !date || !notes || !staffName) {
        alert("Lengkapi semua field");
        return;
      }
      setSaving(true);
      try {
        const mediaUrls = [];
        for (const photo of photos) {
          const storageRef = ref(
            storage,
            `daily_updates/${selBooking}_${Date.now()}_${photo.name}`,
          );
          await uploadBytes(storageRef, photo);
          const url = await getDownloadURL(storageRef);
          mediaUrls.push(url);
        }

        // Ambil petNames dari booking yang dipilih
        const selectedBooking = bookings.find((b) => b.id === selBooking);
        const petNames = selectedBooking?.petNames || "";

        await addDoc(collection(db, "daily_updates"), {
          bookingId: selBooking,
          petNames,
          date,
          dayCount,
          notes,
          staffName,
          mediaUrls,
        });

        // Kirim notifikasi ke owner
        await addDoc(collection(db, "notifications"), {
          userId: selectedBooking.userId,
          title: "Update Harian Anabulmu 🐾",
          message: `Admin mengirim update baru untuk ${petNames} — ${dayCount}`,
          type: "daily_update",
          bookingId: selBooking,
          isRead: false,
          createdAt: new Date(),
        });

        setShowModal(false);
        setShowModal(false);
        setSelBooking("");
        setDate("");
        setDayCount("");
        setNotes("");
        setStaffName("");
        setPhotos([]);
      } catch (err) {
        console.error(err);
        alert("Gagal menyimpan update");
      }
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus update ini?")) return;
    try {
      await deleteDoc(doc(db, "daily_updates", id));
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus");
    }
  };

  // Ambil nama hewan: prioritas dari field petNames, fallback ke lookup booking
  const getPetName = (upd) => {
    if (upd.petNames) return upd.petNames;
    const booking = bookings.find((b) => b.id === upd.bookingId);
    return booking ? booking.petNames : "-";
  };

  // Ambil foto pertama untuk thumbnail di tabel (support data lama & baru)
  const getThumbUrl = (upd) => {
    if (upd.mediaUrls?.length > 0) return upd.mediaUrls[0];
    if (upd.photoUrl) return upd.photoUrl;
    return null;
  };

  const getTotalPhotos = (upd) => {
    if (upd.mediaUrls?.length > 0) return upd.mediaUrls.length;
    if (upd.photoUrl) return 1;
    return 0;
  };

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-base font-semibold text-slate-800">Daily Updates</h1>
          <p className="text-xs text-slate-400 mt-0.5">Update harian untuk hewan yang sedang dititipkan</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-medium rounded-lg transition"
        >
          + Tambah Update
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Hewan</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Tanggal</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Hari</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Foto</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Catatan</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Staf</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {updates.map((upd) => {
              const thumb = getThumbUrl(upd);
              const totalPhotos = getTotalPhotos(upd);
              return (
                <tr key={upd.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                  <td className="px-4 py-3 text-sm font-medium text-slate-700">
                    🐾 {getPetName(upd)}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{upd.date}</td>
                  <td className="px-4 py-3">
                    <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-medium">
                      {upd.dayCount}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {thumb ? (
                      <div className="relative inline-block">
                        <img
                          src={thumb}
                          alt="Foto"
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200 cursor-pointer hover:opacity-80 transition"
                          onClick={() => setPreviewUrl(upd.mediaUrls || (upd.photoUrl ? [upd.photoUrl] : []))}
                        />
                        {totalPhotos > 1 && (
                          <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-medium">
                            {totalPhotos}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-300 text-sm">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500 max-w-xs truncate">{upd.notes}</td>
                  <td className="px-4 py-3 text-sm text-slate-500">{upd.staffName}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => openEdit(upd)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(upd.id)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {updates.length === 0 && (
          <div className="text-center py-10 text-sm text-slate-400">
            Belum ada daily update. Klik "+ Tambah Update" untuk mulai.
          </div>
        )}
      </div>

      {/* Modal Tambah / Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-800">
                {editingUpdate ? "Edit Update" : "Tambah Daily Update"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            {/* Mode tambah: pilih booking, tanggal, hari */}
            {!editingUpdate && (
              <>
                <div className="mb-3">
                  <label className="text-slate-500 text-sm block mb-1">
                    Pilih Booking Aktif
                  </label>
                  <select
                    value={selBooking}
                    onChange={(e) => setSelBooking(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-4 py-2 outline-none focus:border-indigo-500 bg-white"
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
                      Tidak ada booking yang aktif. Ubah status booking ke
                      "Confirmed" jika ada.
                    </p>
                  )}
                </div>
                <div className="mb-3">
                  <label className="text-slate-500 text-sm block mb-1">
                    Tanggal
                  </label>
                  <input
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="25 Mei 2026"
                    className="w-full border border-slate-200 rounded-lg px-4 py-2 outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="mb-3">
                  <label className="text-slate-500 text-sm block mb-1">
                    Hari ke-
                  </label>
                  <input
                    type="text"
                    value={dayCount}
                    onChange={(e) => setDayCount(e.target.value)}
                    placeholder="Hari ke-1"
                    className="w-full border border-slate-200 rounded-lg px-4 py-2 outline-none focus:border-indigo-500"
                  />
                </div>
              </>
            )}

            {/* Mode edit: tampil foto yang sudah ada */}
            {editingUpdate && (
              <div className="mb-3">
                <label className="text-slate-500 text-sm block mb-2">
                  Foto yang sudah ada
                </label>
                {(() => {
                  const existingUrls =
                    editingUpdate.mediaUrls?.length > 0
                      ? editingUpdate.mediaUrls
                      : editingUpdate.photoUrl
                        ? [editingUpdate.photoUrl]
                        : [];
                  return existingUrls.length > 0 ? (
                    <div className="flex gap-2 flex-wrap">
                      {existingUrls.map((url, i) => (
                        <img
                          key={i}
                          src={url}
                          alt={`Foto ${i + 1}`}
                          className="w-16 h-16 rounded-lg object-cover border border-slate-200 cursor-pointer hover:opacity-80"
                          onClick={() => setPreviewUrl(existingUrls)}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 text-sm">Belum ada foto</p>
                  );
                })()}
              </div>
            )}

            <div className="mb-3">
              <label className="text-slate-500 text-sm block mb-1">
                Catatan
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Kondisi hewan hari ini..."
                rows={3}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 outline-none focus:border-indigo-500 resize-none"
              />
            </div>
            <div className="mb-3">
              <label className="text-slate-500 text-sm block mb-1">
                Nama Staf
              </label>
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Kak Rina"
                className="w-full border border-slate-200 rounded-lg px-4 py-2 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Upload foto (bisa multiple) */}
            <div className="mb-3">
              <label className="text-slate-500 text-sm block mb-1">
                {editingUpdate
                  ? "Tambah foto baru (opsional)"
                  : "Foto hewan (opsional)"}
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setPhotos(Array.from(e.target.files))}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 outline-none bg-white text-sm text-slate-600"
              />
              {photos.length > 0 && (
                <div className="flex gap-2 flex-wrap mt-2">
                  {photos.map((f, i) => (
                    <img
                      key={i}
                      src={URL.createObjectURL(f)}
                      alt={`Preview ${i + 1}`}
                      className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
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

      {/* Modal Preview Foto — support multiple */}
      {previewUrl && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="flex flex-col items-center gap-4 max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            {Array.isArray(previewUrl) ? (
              previewUrl.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Foto ${i + 1}`}
                  className="max-w-full max-h-[70vh] object-contain rounded-2xl"
                />
              ))
            ) : (
              <img
                src={previewUrl}
                alt="Preview"
                className="max-w-full max-h-[85vh] object-contain rounded-2xl"
              />
            )}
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

export default DailyUpdates;
