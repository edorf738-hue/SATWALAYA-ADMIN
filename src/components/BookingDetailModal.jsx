import { useState } from "react";
import {
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
  collection,
} from "firebase/firestore";
import { db } from "../config/firebase";

function BookingDetailModal({ booking, onClose }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  if (!booking) return null;

  const sendNotif = async (type, title, message) => {
    if (!booking.userId) return;
    try {
      await addDoc(collection(db, "notifications"), {
        userId: booking.userId,
        title,
        message,
        type,
        bookingId: booking.id,
        isRead: false,
        createdAt: new Date(),
      });
    } catch (err) {
      console.error("Gagal kirim notif:", err);
    }
  };

  const updateStatus = async (newStatus) => {
    try {
      const updateData = { status: newStatus };
      if (newStatus === "Selesai") updateData.paymentStatus = "paid";

      await updateDoc(doc(db, "bookings", booking.id), updateData);

      if (newStatus === "Selesai") {
        await sendNotif(
          "booking_completed",
          "Booking Selesai 🎉",
          `Booking ${booking.serviceName} untuk ${booking.petNames} telah selesai. Terima kasih!`,
        );
      } else if (newStatus === "Check-in") {
        await sendNotif(
          "booking_checkin",
          "Check-in Berhasil 🏨",
          `${booking.petNames} sudah check-in untuk ${booking.serviceName}.`,
        );
      } else if (newStatus === "Confirmed") {
        await sendNotif(
          "booking_confirmed",
          "Booking Dikonfirmasi ✅",
          `Booking ${booking.serviceName} untuk ${booking.petNames} telah dikonfirmasi oleh admin.`,
        );
      }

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
      await sendNotif(
        "booking_confirmed",
        "Booking Dikonfirmasi ✅",
        `Booking ${booking.serviceName} untuk ${booking.petNames} telah dikonfirmasi.`,
      );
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
      await sendNotif(
        "booking_cancelled",
        "Pembayaran Ditolak ❌",
        `Pembayaran booking ${booking.serviceName} untuk ${booking.petNames} ditolak oleh admin.`,
      );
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
      await sendNotif(
        "booking_cancelled",
        "Booking Dibatalkan ❌",
        `Booking ${booking.serviceName} untuk ${booking.petNames} telah dibatalkan.`,
      );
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
            <button
              onClick={verifyPayment}
              className="flex-1 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition"
            >
              ✅ Verifikasi & Konfirmasi
            </button>
            <button
              onClick={rejectPayment}
              className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition"
            >
              ❌ Tolak
            </button>
          </div>
        </div>
      );
    }

    if (status === "Menunggu Kedatangan") {
      return (
        <button
          onClick={() => updateStatus("Check-in")}
          className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition"
        >
          ✅ Konfirmasi Kedatangan (Check-in)
        </button>
      );
    }

    if (status === "Confirmed") {
      return (
        <button
          onClick={() => updateStatus("Check-in")}
          className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition"
        >
          ✅ Check-in
        </button>
      );
    }

    if (status === "Check-in") {
      return (
        <button
          onClick={() => updateStatus("Selesai")}
          className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold transition"
        >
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
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
          >
            ✕
          </button>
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
            [
              "Metode Bayar",
              booking.paymentMethod === "cod"
                ? "COD (Bayar di tempat)"
                : "Transfer Bank",
            ],
            ["Total", `Rp${(booking.totalPrice || 0).toLocaleString("id-ID")}`],
          ].map(([label, value], i) => (
            <div key={i} className="flex justify-between">
              <span className="text-slate-500">{label}</span>
              <span className="font-medium text-slate-800">{value}</span>
            </div>
          ))}

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Status</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                booking.status === "Selesai"
                  ? "bg-green-100 text-green-700"
                  : booking.status === "Dibatalkan"
                    ? "bg-red-100 text-red-700"
                    : booking.status === "Check-in" ||
                        booking.status === "Confirmed"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-yellow-100 text-yellow-700"
              }`}
            >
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
                <img
                  src={booking.paymentProof}
                  alt="Bukti"
                  className="w-full max-h-60 object-contain rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:opacity-80 transition"
                  onClick={() => setPreviewUrl(booking.paymentProof)}
                />
                <a
                  href={booking.paymentProof}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-indigo-600 text-sm font-medium hover:underline"
                >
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
        <div className="mt-5">{renderActions()}</div>

        {/* Batalkan (muncul kalau belum selesai/dibatalkan) */}
        {booking.status !== "Selesai" && booking.status !== "Dibatalkan" && (
          <button
            onClick={cancelBooking}
            className="w-full mt-3 py-2 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 text-sm font-medium transition"
          >
            Batalkan Booking
          </button>
        )}

        <button
          onClick={onClose}
          className="w-full mt-3 bg-slate-100 hover:bg-slate-200 text-slate-600 py-2.5 rounded-xl font-medium transition"
        >
          Tutup
        </button>
      </div>

      {previewUrl && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60]"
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

export default BookingDetailModal;
