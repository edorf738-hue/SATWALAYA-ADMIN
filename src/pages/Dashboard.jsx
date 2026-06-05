import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase";
import StatCard from "../components/StatCard";
import { CalendarCheck, Clock, PawPrint, Star, DollarSign, ClipboardList, UserCheck } from "lucide-react";

function Dashboard() {
  const [bookings, setBookings] = useState([]);
  const [pets, setPets] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const unsubBookings = onSnapshot(collection(db, "bookings"), (snap) => {
      setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    const unsubPets = onSnapshot(collection(db, "pets"), (snap) => {
      setPets(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    const unsubReviews = onSnapshot(collection(db, "reviews"), (snap) => {
      setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => { unsubBookings(); unsubPets(); unsubReviews(); };
  }, []);

  const aktif = bookings.filter((b) => b.status === "Confirmed" || b.status === "Check-in").length;
  const menunggu = bookings.filter((b) => b.status === "Menunggu Kedatangan" || b.status === "Menunggu Verifikasi").length;
  const pendapatan = bookings
    .filter((b) => b.status === "Selesai")
    .reduce((total, b) => total + (b.totalPrice || 0), 0);
  const avgRating = reviews.length > 0
    ? (reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : "-";

  return (
    <section className="p-6">
      <h1 className="text-2xl font-bold text-slate-800">Dashboard Admin</h1>
      <p className="text-slate-500 mt-1">
        Ringkasan data Satwalaya secara real-time.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mt-6">
        <StatCard title="Booking Aktif" value={aktif} icon={CalendarCheck} />
        <StatCard title="Menunggu Proses" value={menunggu} icon={Clock} />
        <StatCard title="Pendapatan" value={`Rp${pendapatan.toLocaleString("id-ID")}`} icon={DollarSign} />
        <StatCard title="Rating" value={avgRating} icon={Star} />
      </div>

      {/* Ringkasan tambahan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-slate-500 text-sm">Total Booking</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{bookings.length}</p>
          <p className="text-xs text-slate-400 mt-1">{bookings.filter(b => b.status === "Selesai").length} selesai · {bookings.filter(b => b.status === "Dibatalkan").length} dibatalkan</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-slate-500 text-sm">Total Hewan</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{pets.length}</p>
          <p className="text-xs text-slate-400 mt-1">Terdaftar di My Pet ID</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-slate-500 text-sm">Total Review</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{reviews.length}</p>
          <p className="text-xs text-slate-400 mt-1">Dari pelanggan Satwalaya</p>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;