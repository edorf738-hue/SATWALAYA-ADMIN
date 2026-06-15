import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase";
import { useNavigate } from "react-router-dom";
import { CalendarCheck, Clock, DollarSign, Star, Plus, Camera, FileText } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

function Dashboard() {
  const navigate = useNavigate();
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
    return () => {
      unsubBookings();
      unsubPets();
      unsubReviews();
    };
  }, []);

  const aktif = bookings.filter(
    (b) => b.status === "Confirmed" || b.status === "Check-in",
  ).length;
  const menunggu = bookings.filter(
    (b) =>
      b.status === "Menunggu Kedatangan" || b.status === "Menunggu Verifikasi",
  ).length;
  const pendapatan = bookings
    .filter((b) => b.status === "Selesai")
    .reduce((total, b) => total + (b.totalPrice || 0), 0);
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviews.length
        ).toFixed(1)
      : "-";

  const bulanNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const now = new Date();
  const [filterBooking, setFilterBooking] = useState("bulan");

  const bookingPerBulan = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const bulan = d.getMonth();
    const tahun = d.getFullYear();
    const count = bookings.filter((b) => {
      if (!b.createdAt) return false;
      const created = b.createdAt.toDate
        ? b.createdAt.toDate()
        : new Date(b.createdAt);
      return created.getMonth() === bulan && created.getFullYear() === tahun;
    }).length;
    return { name: bulanNames[bulan], total: count };
  });

  const bookingPerHari = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - 29 + i);
    const tgl = `${d.getDate()} ${bulanNames[d.getMonth()]}`;
    const count = bookings.filter((b) => {
      if (!b.createdAt) return false;
      const created = b.createdAt.toDate
        ? b.createdAt.toDate()
        : new Date(b.createdAt);
      return created.toDateString() === d.toDateString();
    }).length;
    return { name: tgl, total: count };
  });

  const bookingPerMinggu = Array.from({ length: 12 }, (_, i) => {
    const end = new Date(now);
    end.setDate(now.getDate() - (11 - i) * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    const label = `${start.getDate()} ${bulanNames[start.getMonth()]}`;
    const count = bookings.filter((b) => {
      if (!b.createdAt) return false;
      const created = b.createdAt.toDate
        ? b.createdAt.toDate()
        : new Date(b.createdAt);
      return created >= start && created <= end;
    }).length;
    return { name: label, total: count };
  });

  const chartBookingData =
    filterBooking === "bulan"
      ? bookingPerBulan
      : filterBooking === "minggu"
        ? bookingPerMinggu
        : bookingPerHari;

  // Data chart status booking
  const statusData = [
    {
      name: "Selesai",
      value: bookings.filter((b) => b.status === "Selesai").length,
    },
    { name: "Aktif", value: aktif },
    { name: "Menunggu", value: menunggu },
    {
      name: "Dibatalkan",
      value: bookings.filter((b) => b.status === "Dibatalkan").length,
    },
  ].filter((d) => d.value > 0);

  const PIE_COLORS = ["#7F77DD", "#1D9E75", "#EF9F27", "#E24B4A"];

  return (
    <section className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-base font-semibold text-slate-800">Dashboard</h1>
          <p className="text-xs text-slate-400 mt-0.5">Ringkasan data Satwalaya secara real-time</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate("/bookings")} className="flex items-center gap-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-medium px-3 py-1.5 rounded-full transition">
            <Plus size={13} /> Booking
          </button>
          <button onClick={() => navigate("/pets")} className="flex items-center gap-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-medium px-3 py-1.5 rounded-full transition">
            <Plus size={13} /> Hewan
          </button>
          <button onClick={() => navigate("/daily-updates")} className="flex items-center gap-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-medium px-3 py-1.5 rounded-full transition">
            <Camera size={13} /> Update
          </button>
          <button onClick={() => navigate("/laporan")} className="flex items-center gap-1.5 border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 text-xs font-medium px-3 py-1.5 rounded-full transition">
            <FileText size={13} /> Laporan
          </button>
        </div>
      </div>

      {/* Stat cards baris 1 */}
      <div className="grid grid-cols-4 gap-3 mb-3">
        {[
          { label: "Booking aktif", value: aktif, sub: "Confirmed + Check-in", bg: "bg-indigo-50", color: "text-indigo-600", icon: CalendarCheck },
          { label: "Menunggu proses", value: menunggu, sub: "Perlu tindakan admin", bg: "bg-amber-50", color: "text-amber-600", icon: Clock },
          { label: "Pendapatan", value: `Rp${pendapatan.toLocaleString("id-ID")}`, sub: "Dari booking selesai", bg: "bg-emerald-50", color: "text-emerald-600", icon: DollarSign },
          { label: "Rating", value: avgRating, sub: "Rata-rata ulasan", bg: "bg-indigo-50", color: "text-indigo-600", icon: Star },
        ].map(({ label, value, sub, bg, color, icon: Icon }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${bg}`}>
              <Icon size={17} className={color} />
            </div>
            <div>
              <p className="text-xs text-slate-400">{label}</p>
              <p className="text-lg font-semibold text-slate-800 leading-tight">{value}</p>
              <p className="text-xs text-slate-400">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Stat cards baris 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-3">
          <p className="text-slate-500 text-xs">Total Booking</p>
          <p className="text-xl font-semibold text-slate-800 mt-0">
            {bookings.length}
          </p>
          <p className="text-xs text-slate-400 mt-0">
            {bookings.filter((b) => b.status === "Selesai").length} selesai ·{" "}
            {bookings.filter((b) => b.status === "Dibatalkan").length}{" "}
            dibatalkan
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-3">
          <p className="text-slate-500 text-xs">Total Hewan</p>
          <p className="text-xl font-semibold text-slate-800 mt-0">
            {pets.length}
          </p>
          <p className="text-xs text-slate-400 mt-0">Terdaftar di My Pet ID</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-3">
          <p className="text-slate-500 text-xs">Total Ulasan</p>
          <p className="text-xl font-semibold text-slate-800 mt-0">
            {reviews.length}
          </p>
          <p className="text-xs text-slate-400 mt-0">
            Dari pelanggan Satwalaya
          </p>
        </div>
      </div>

      <div className="mt-3">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Operasional hari ini</p>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Booking masuk", value: bookings.length, badge: "Total", badgeBg: "bg-indigo-50 text-indigo-600" },
            { label: "Check-in hari ini", value: aktif, badge: "Aktif", badgeBg: "bg-emerald-50 text-emerald-600" },
            { label: "Update belum kirim", value: 0, badge: "Pending", badgeBg: "bg-amber-50 text-amber-600" },
            { label: "Pembayaran pending", value: menunggu, badge: "Cek", badgeBg: "bg-red-50 text-red-600" },
          ].map(({ label, value, badge, badgeBg }) => (
            <div key={label} className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-xl font-semibold text-slate-800 mt-0.5">{value}</p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${badgeBg}`}>{badge}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 mt-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-1">
            <p className="font-semibold text-slate-700">Tren Booking</p>
            <div className="flex gap-1">
              <button
                onClick={() => setFilterBooking("bulan")}
                className={`text-xs px-3 py-1 rounded-full border transition ${filterBooking === "bulan" ? "bg-indigo-500 text-white border-indigo-500" : "text-slate-500 border-slate-200 hover:border-indigo-300"}`}
              >
                Per Bulan
              </button>
              <button
                onClick={() => setFilterBooking("minggu")}
                className={`text-xs px-3 py-1 rounded-full border transition ${filterBooking === "minggu" ? "bg-indigo-500 text-white border-indigo-500" : "text-slate-500 border-slate-200 hover:border-indigo-300"}`}
              >
                Per Minggu
              </button>
              <button
                onClick={() => setFilterBooking("hari")}
                className={`text-xs px-3 py-1 rounded-full border transition ${filterBooking === "hari" ? "bg-indigo-500 text-white border-indigo-500" : "text-slate-500 border-slate-200 hover:border-indigo-300"}`}
              >
                Per Hari
              </button>
            </div>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            {filterBooking === "bulan"
              ? "6 bulan terakhir"
              : filterBooking === "minggu"
                ? "12 minggu terakhir"
                : "30 hari terakhir"}
          </p>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={chartBookingData}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "13px",
                }}
              />
              <Line
                type="monotone"
                dataKey="total"
                name="Booking"
                stroke="#7F77DD"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#7F77DD" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart status booking */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="font-semibold text-slate-700">Status booking</p>
          <p className="text-xs text-slate-400 mb-4">
            Distribusi semua booking
          </p>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={72}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "13px",
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: "12px" }}
                />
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
