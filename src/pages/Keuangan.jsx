import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../config/firebase";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { Wallet, TrendingUp, CheckCircle, Calculator } from "lucide-react";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function toDate(val) {
  if (!val) return null;
  if (val.toDate) return val.toDate();
  return new Date(val);
}

function formatRupiah(num) {
  return "Rp" + Number(num || 0).toLocaleString("id-ID");
}

function SummaryCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-slate-500 text-sm">{label}</p>
        <p className="text-xl font-bold text-slate-800 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function paymentBadge(status) {
  const s = (status || "").toLowerCase();
  if (s === "lunas" || s === "paid") return "bg-green-100 text-green-700";
  if (s === "pending") return "bg-yellow-100 text-yellow-700";
  if (s === "gagal" || s === "failed") return "bg-red-100 text-red-600";
  return "bg-slate-100 text-slate-500";
}

function Keuangan() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "bookings"), where("status", "==", "Selesai"));
    const unsub = onSnapshot(q, (snap) => {
      setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const totalPendapatan = bookings.reduce((a, b) => a + (Number(b.totalPrice) || 0), 0);

  const pendapatanBulanIni = bookings.reduce((a, b) => {
    const d = toDate(b.createdAt);
    if (d && d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
      return a + (Number(b.totalPrice) || 0);
    }
    return a;
  }, 0);

  const totalSelesai = bookings.length;
  const rataRata = totalSelesai > 0 ? Math.round(totalPendapatan / totalSelesai) : 0;

  // Bar chart: 6 bulan terakhir
  const chartData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(thisYear, thisMonth - 5 + i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    const total = bookings.reduce((a, b) => {
      const bd = toDate(b.createdAt);
      if (bd && bd.getMonth() === m && bd.getFullYear() === y) {
        return a + (Number(b.totalPrice) || 0);
      }
      return a;
    }, 0);
    return { name: BULAN[m], total };
  });

  const sorted = [...bookings].sort((a, b) => {
    const da = toDate(a.createdAt);
    const db_ = toDate(b.createdAt);
    return (db_ || 0) - (da || 0);
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Keuangan</h1>
        <p className="text-slate-500">Ringkasan pendapatan dari booking yang telah selesai.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <SummaryCard
          icon={Wallet}
          label="Total Pendapatan"
          value={formatRupiah(totalPendapatan)}
          color="bg-indigo-50 text-indigo-600"
        />
        <SummaryCard
          icon={TrendingUp}
          label="Pendapatan Bulan Ini"
          value={formatRupiah(pendapatanBulanIni)}
          color="bg-emerald-50 text-emerald-600"
        />
        <SummaryCard
          icon={CheckCircle}
          label="Total Booking Selesai"
          value={totalSelesai}
          color="bg-blue-50 text-blue-600"
        />
        <SummaryCard
          icon={Calculator}
          label="Rata-rata per Booking"
          value={formatRupiah(rataRata)}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Bar Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
        <p className="font-semibold text-slate-700 mb-1">Pendapatan per Bulan</p>
        <p className="text-xs text-slate-400 mb-4">6 bulan terakhir</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barSize={28}>
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              tick={{ fontSize: 12, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(v) => [formatRupiah(v), "Pendapatan"]}
              contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: 13 }}
            />
            <Bar dataKey="total" name="Pendapatan" fill="#7F77DD" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabel Transaksi */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <p className="font-semibold text-slate-700">Riwayat Transaksi</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-slate-500">Nama Pemilik</th>
                <th className="text-left p-4 text-sm font-medium text-slate-500">Layanan</th>
                <th className="text-left p-4 text-sm font-medium text-slate-500">Tanggal</th>
                <th className="text-left p-4 text-sm font-medium text-slate-500">Total Harga</th>
                <th className="text-left p-4 text-sm font-medium text-slate-500">Metode</th>
                <th className="text-left p-4 text-sm font-medium text-slate-500">Status Pembayaran</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((b) => {
                const d = toDate(b.createdAt);
                const tanggal = d
                  ? d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
                  : "-";
                return (
                  <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="p-4 font-medium text-slate-700">{b.ownerName || "-"}</td>
                    <td className="p-4 text-slate-600">{b.serviceName || "-"}</td>
                    <td className="p-4 text-slate-500 text-sm">{tanggal}</td>
                    <td className="p-4 font-semibold text-slate-800">{formatRupiah(b.totalPrice)}</td>
                    <td className="p-4 text-slate-500 text-sm capitalize">{b.paymentMethod || "-"}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${paymentBadge(b.paymentStatus)}`}>
                        {b.paymentStatus || "—"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {sorted.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              Belum ada transaksi selesai
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Keuangan;
