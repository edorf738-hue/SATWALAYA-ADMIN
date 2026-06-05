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
  const filteredBookings = bookings.filter((booking) => {
    const keyword = searchTerm.toLowerCase();

    return (
      booking.ownerName?.toLowerCase().includes(keyword) ||
      booking.petNames?.toLowerCase().includes(keyword) ||
      booking.serviceName?.toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Kelola Booking</h1>
          <p className="text-slate-500">
            Semua data booking customer Satwalaya.
          </p>
        </div>

        <input
          type="text"
          placeholder="Cari booking..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-72 border border-slate-300 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 bg-white"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-4">Customer</th>
              <th className="text-left p-4">Hewan</th>
              <th className="text-left p-4">Layanan</th>
              <th className="text-left p-4">Check-in</th>
              <th className="text-left p-4">Total</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {filteredBookings.map((booking) => (
              <tr
                key={booking.id}
                className="border-b border-slate-100 hover:bg-slate-50 transition"
              >
                <td className="p-4 font-medium text-slate-700">
                  {booking.ownerName}
                </td>

                <td className="p-4 text-slate-600">
                  {booking.petNames || "-"}
                </td>

                <td className="p-4 text-slate-600">{booking.serviceName}</td>

                <td className="p-4 text-slate-600">{booking.checkIn || "-"}</td>

                <td className="p-4 text-slate-700 font-medium">
                  Rp{(booking.totalPrice || 0).toLocaleString("id-ID")}
                </td>

                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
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
                </td>

                <td className="p-4">
                  <button
                    onClick={() => setSelectedBooking(booking)}
                    className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition"
                  >
                    Detail
                  </button>
                </td>
              </tr>
            ))}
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
