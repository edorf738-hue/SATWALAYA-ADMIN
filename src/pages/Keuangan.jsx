import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../config/firebase";
import { Wallet, TrendingUp, CheckCircle, Calculator } from "lucide-react";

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
    <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={17} />
      </div>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-base font-semibold text-slate-800 mt-0.5">{value}</p>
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
    const q = query(
      collection(db, "bookings"),
      where("status", "==", "Selesai"),
    );
    const unsub = onSnapshot(q, (snap) => {
      setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const totalPendapatan = bookings.reduce(
    (a, b) => a + (Number(b.totalPrice) || 0),
    0,
  );

  const pendapatanBulanIni = bookings.reduce((a, b) => {
    const d = toDate(b.createdAt);
    if (d && d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
      return a + (Number(b.totalPrice) || 0);
    }
    return a;
  }, 0);

  const totalSelesai = bookings.length;
  const rataRata =
    totalSelesai > 0 ? Math.round(totalPendapatan / totalSelesai) : 0;

  const sorted = [...bookings].sort((a, b) => {
    const da = toDate(a.createdAt);
    const db_ = toDate(b.createdAt);
    return (db_ || 0) - (da || 0);
  });

  return (
    <div className="p-5">
      <div className="mb-4">
        <h1 className="text-base font-semibold text-slate-800">Keuangan</h1>
        <p className="text-xs text-slate-400 mt-0.5">Ringkasan pendapatan dari booking yang telah selesai</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <SummaryCard icon={Wallet} label="Total Pendapatan" value={formatRupiah(totalPendapatan)} color="bg-indigo-50 text-indigo-600" />
        <SummaryCard icon={TrendingUp} label="Pendapatan Bulan Ini" value={formatRupiah(pendapatanBulanIni)} color="bg-emerald-50 text-emerald-600" />
        <SummaryCard icon={CheckCircle} label="Total Booking Selesai" value={totalSelesai} color="bg-blue-50 text-blue-600" />
        <SummaryCard icon={Calculator} label="Rata-rata Pendapatan/Booking" value={formatRupiah(rataRata)} color="bg-amber-50 text-amber-600" />
      </div>

      {/* Tabel Transaksi */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100">
          <p className="text-sm font-medium text-slate-700">Riwayat Transaksi</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Nama Pemilik</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Layanan</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Tanggal</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Total Harga</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Metode</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Status Pembayaran</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((b) => {
                const d = toDate(b.createdAt);
                const tanggal = d ? d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "-";
                return (
                  <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">{b.ownerName || "-"}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{b.serviceName || "-"}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{tanggal}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-800">{formatRupiah(b.totalPrice)}</td>
                    <td className="px-4 py-3 text-sm text-slate-500 capitalize">{b.paymentMethod || "-"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${paymentBadge(b.paymentStatus)}`}>
                        {b.paymentStatus || "—"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {sorted.length === 0 && (
            <div className="text-center py-10 text-sm text-slate-400">
              Belum ada transaksi selesai
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Keuangan;
