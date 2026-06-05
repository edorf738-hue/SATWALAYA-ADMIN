import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../config/firebase";

function BookingDetailModal({ booking, onClose }) {
  if (!booking) return null;

  const updateStatus = async (newStatus) => {
    try {
      await updateDoc(doc(db, "bookings", booking.id), {
        status: newStatus,
      });
      alert("Status berhasil diubah");
      onClose();
    } catch (error) {
      console.error(error);
      alert("Gagal mengubah status");
    }
  };

  const verifyPayment = async () => {
    try {
      await updateDoc(doc(db, "bookings", booking.id), {
        paymentStatus: "paid",
        status: "Confirmed",
      });
      alert("Pembayaran diverifikasi & booking dikonfirmasi");
      onClose();
    } catch (error) {
      console.error(error);
      alert("Gagal verifikasi pembayaran");
    }
  };

  const rejectPayment = async () => {
    try {
      await updateDoc(doc(db, "bookings", booking.id), {
        paymentStatus: "rejected",
        status: "Dibatalkan",
      });
      alert("Pembayaran ditolak");
      onClose();
    } catch (error) {
      console.error(error);
      alert("Gagal menolak pembayaran");
    }
  };

  const cancelBooking = async () => {
    if (!window.confirm("Yakin batalkan booking ini?")) return;
    try {
      await updateDoc(doc(db, "bookings", booking.id), {
        status: "Dibatalkan",
      });
      alert("Booking dibatalkan");
      onClose();
    } catch (error) {
      console.error(error);
      alert("Gagal membatalkan booking");
    }
  };

  // Tombol aksi berdasarkan status saat ini
  const renderActions = () => {
    const status = booking.status;

    if (status === "Selesai" || status === "Dibatalkan") {
      return (
        <div className="rounded-xl bg-slate-100 p-3 text-slate-500 text-sm text-center">
          Booking sudah {status.toLowerCase()} — tidak ada aksi tersedia
        </div>
      );
    }

    if (status === "Menunggu Verifikasi") {
      return (
        <div className="space-y-3">
          <p className="text-sm text-slate-500 font-medium">
            Verifikasi pembayaran transfer:
          </p>
          <div className="flex gap-3">
            <button onClick={verifyPayment}
              className="flex-1 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition">
              ✅ Verifikasi & Konfirmasi
            </button>
            <button onClick={rejectPayment}
              className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition">
              ❌ Tolak
            </button>
          </div>
        </div>
      );
    }

    if (status === "Menunggu Kedatangan") {
      return (
        <button onClick={() => updateStatus("Check-in")}
          className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition">
          ✅ Konfirmasi Kedatangan (Check-in)
        </button>
      );
    }

    if (status === "Confirmed") {
      return (
        <button onClick={() => updateStatus("Check-in")}
          className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition">
          ✅ Check-in
        </button>
      );
    }

    if (status === "Check-in") {
      return (
        <button onClick={() => updateStatus("Selesai")}
          className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold transition">
          ✅ Selesaikan Booking
        </button>
      );
    }

    return null;
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-800">Detail Booking</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">✕</button>
        </div>

        {/* Info */}
        <div className="space-y-3 text-sm">
          {[
            ["Customer", booking.ownerName],
            ["WhatsApp", booking.ownerPhone],
            ["Hewan", booking.petNames],
            ["Layanan", booking.serviceName],
            ["Check-in", booking.checkIn],
            ["Check-out", booking.checkOut || "-"],
            ["Metode Bayar", booking.paymentMethod === "cod" ? "COD (Bayar di tempat)" : "Transfer Bank"],
            ["Total", `Rp${(booking.totalPrice || 0).toLocaleString("id-ID")}`],
          ].map(([label, value], i) => (
            <div key={i} className="flex justify-between">
              <span className="text-slate-500">{label}</span>
              <span className="font-medium text-slate-800">{value}</span>
            </div>
          ))}

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Status</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              booking.status === "Selesai" ? "bg-green-100 text-green-700" :
              booking.status === "Dibatalkan" ? "bg-red-100 text-red-700" :
              booking.status === "Check-in" || booking.status === "Confirmed" ? "bg-blue-100 text-blue-700" :
              "bg-yellow-100 text-yellow-700"
            }`}>
              {booking.status}
            </span>
          </div>
        </div>

        {/* Bukti transfer */}
        {booking.paymentMethod === "transfer" && (
          <div className="mt-5">
            <p className="text-slate-500 text-sm mb-2">Bukti Transfer</p>
            {booking.paymentProof ? (
              <>
                <img src={booking.paymentProof} alt="Bukti" 
                  className="w-full max-h-60 object-contain rounded-xl border border-slate-200 bg-slate-50" />
                <a href={booking.paymentProof} target="_blank" rel="noopener noreferrer"
                  className="inline-block mt-2 text-indigo-600 text-sm font-medium hover:underline">
                  Buka gambar penuh
                </a>
              </>
            ) : (
              <div className="rounded-xl bg-slate-100 p-3 text-slate-500 text-sm">
                Belum ada bukti pembayaran
              </div>
            )}
          </div>
        )}

        {/* Aksi */}
        <div className="mt-5">
          {renderActions()}
        </div>

        {/* Batalkan (muncul kalau belum selesai/dibatalkan) */}
        {booking.status !== "Selesai" && booking.status !== "Dibatalkan" && (
          <button onClick={cancelBooking}
            className="w-full mt-3 py-2 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 text-sm font-medium transition">
            Batalkan Booking
          </button>
        )}

        <button onClick={onClose}
          className="w-full mt-3 bg-slate-100 hover:bg-slate-200 text-slate-600 py-2.5 rounded-xl font-medium transition">
          Tutup
        </button>
      </div>
    </div>
  );
}

export default BookingDetailModal;