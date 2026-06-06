import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase";
import StatCard from "../components/StatCard";
import { CalendarCheck, Clock, DollarSign, Star } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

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

  // Data chart booking per bulan
  const bulanNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const now = new Date();
  const bookingPerBulan = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const bulan = d.getMonth();
    const tahun = d.getFullYear();
    const count = bookings.filter((b) => {
      if (!b.createdAt) return false;
      const created = b.createdAt.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
      return created.getMonth() === bulan && created.getFullYear() === tahun;
    }).length;
    return { name: bulanNames[bulan], total: count };
  });

  // Data chart status booking
  const statusData = [
    { name: "Selesai", value: bookings.filter((b) => b.status === "Selesai").length },
    { name: "Aktif", value: aktif },
    { name: "Menunggu", value: menunggu },
    { name: "Dibatalkan", value: bookings.filter((b) => b.status === "Dibatalkan").length },
  ].filter((d) => d.value > 0);

  const PIE_COLORS = ["#7F77DD", "#1D9E75", "#EF9F27", "#E24B4A"];

  return (
    <section className="p-6">
      <h1 className="text-2xl font-bold text-slate-800">Dashboard Admin</h1>
      <p className="text-slate-500 mt-1">Ringkasan data Satwalaya secara real-time.</p>

      {/* Stat cards baris 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mt-6">
        <StatCard title="Booking Aktif" value={aktif} icon={CalendarCheck} sub="Confirmed + Check-in" subColor="text-indigo-500" />
        <StatCard title="Menunggu Proses" value={menunggu} icon={Clock} sub="Perlu tindakan admin" subColor="text-amber-500" />
        <StatCard title="Pendapatan" value={`Rp${pendapatan.toLocaleString("id-ID")}`} icon={DollarSign} sub="Dari booking selesai" subColor="text-teal-600" />
        <StatCard title="Rating" value={avgRating} icon={Star} sub="Rata-rata ulasan" subColor="text-slate-400" />
      </div>

      {/* Stat cards baris 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-slate-500 text-sm">Total Booking</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{bookings.length}</p>
          <p className="text-xs text-slate-400 mt-1">
            {bookings.filter((b) => b.status === "Selesai").length} selesai · {bookings.filter((b) => b.status === "Dibatalkan").length} dibatalkan
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-slate-500 text-sm">Total Hewan</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{pets.length}</p>
          <p className="text-xs text-slate-400 mt-1">Terdaftar di My Pet ID</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-slate-500 text-sm">Total Ulasan</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{reviews.length}</p>
          <p className="text-xs text-slate-400 mt-1">Dari pelanggan Satwalaya</p>
        </div>
      </div>

      {/* Chart section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-5">

        {/* Bar chart booking per bulan */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="font-semibold text-slate-700">Booking per bulan</p>
          <p className="text-xs text-slate-400 mb-4">6 bulan terakhir</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={bookingPerBulan} barSize={28}>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "13px" }}
                cursor={{ fill: "#f1f5f9" }}
              />
              <Bar dataKey="total" name="Booking" fill="#7F77DD" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart status booking */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="font-semibold text-slate-700">Status booking</p>
          <p className="text-xs text-slate-400 mb-4">Distribusi semua booking</p>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "13px" }}
                />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
              Belum ada data booking
            </div>
          )}
        </div>

      </div>
    </section>
  );
}

export default Dashboard;