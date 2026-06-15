import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase";
import { useEffect, useState } from "react";
import BookingDetailModal from "../components/BookingDetailModal";
import BookingFormModal from "../components/BookingFormModal";

function Bookings() {
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "bookings"), (snapshot) => {
      const bookingData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setBookings(bookingData);
    });

    return () => unsubscribe();
  }, []);

  const handleAddBooking = (newBooking) => {
    setBookings((prevBookings) => [newBooking, ...prevBookings]);
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const filteredBookings = bookings.filter((booking) => {
    const keyword = searchTerm.toLowerCase();
    const matchSearch =
      booking.ownerName?.toLowerCase().includes(keyword) ||
      booking.petNames?.toLowerCase().includes(keyword) ||
      booking.serviceName?.toLowerCase().includes(keyword);
    const matchStatus =
      filterStatus === "Semua" || booking.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-base font-semibold text-slate-800">Kelola Booking</h1>
          <p className="text-xs text-slate-400 mt-0.5">Semua data booking customer Satwalaya</p>
        </div>
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-indigo-400 bg-white text-slate-600"
          >
            <option value="Semua">Semua Status</option>
            <option value="Menunggu Kedatangan">Menunggu Kedatangan</option>
            <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Check-in">Check-in</option>
            <option value="Selesai">Selesai</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
          <input
            type="text"
            placeholder="Cari booking..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-52 border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-indigo-400 bg-white"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Customer</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Hewan</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Layanan</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Check-in</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Total</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Status</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.map((booking) => (
              <tr key={booking.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                <td className="px-4 py-3 text-sm font-medium text-slate-700">{booking.ownerName}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{booking.petNames || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{booking.serviceName}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{booking.checkIn || "-"}</td>
                <td className="px-4 py-3 text-sm font-medium text-slate-700">Rp{(booking.totalPrice || 0).toLocaleString("id-ID")}</td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    booking.status === "Selesai" ? "bg-green-50 text-green-700" :
                    booking.status === "Dibatalkan" ? "bg-red-50 text-red-600" :
                    booking.status === "Check-in" || booking.status === "Confirmed" ? "bg-blue-50 text-blue-600" :
                    "bg-amber-50 text-amber-600"
                  }`}>
                    {booking.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => setSelectedBooking(booking)}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"
                  >
                    Detail
                  </button>
                </td>
              </tr>
            ))}
            {filteredBookings.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-400">
                  Tidak ada booking ditemukan
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <BookingDetailModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />

      {showFormModal && (
        <BookingFormModal
          onClose={() => setShowFormModal(false)}
          onSubmit={handleAddBooking}
        />
      )}
    </div>
  );
}

export default Bookings;
