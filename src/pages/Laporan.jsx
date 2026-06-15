import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase";
import {
  ClipboardList,
  Wallet,
  PawPrint,
  Download,
  FileText,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const BULAN = [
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

function toDate(val) {
  if (!val) return null;
  if (val.toDate) return val.toDate();
  return new Date(val);
}

function formatRupiah(num) {
  return "Rp" + Number(num || 0).toLocaleString("id-ID");
}

function statusBadge(status) {
  const s = (status || "").toLowerCase();
  if (s === "selesai") return "bg-green-100 text-green-700";
  if (s === "pending") return "bg-yellow-100 text-yellow-700";
  if (s === "dibatalkan") return "bg-red-100 text-red-600";
  return "bg-slate-100 text-slate-500";
}

function Laporan() {
  const [allBookings, setAllBookings] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [dariTanggal, setDariTanggal] = useState("");
  const [sampaiTanggal, setSampaiTanggal] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "bookings"), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAllBookings(data);
      setFiltered(data);
    });
    return () => unsub();
  }, []);

  function applyFilter() {
    let result = [...allBookings];
    if (dariTanggal) {
      const from = new Date(dariTanggal);
      from.setHours(0, 0, 0, 0);
      result = result.filter((b) => {
        const d = toDate(b.createdAt);
        return d && d >= from;
      });
    }
    if (sampaiTanggal) {
      const to = new Date(sampaiTanggal);
      to.setHours(23, 59, 59, 999);
      result = result.filter((b) => {
        const d = toDate(b.createdAt);
        return d && d <= to;
      });
    }
    if (filterStatus !== "Semua") {
      result = result.filter((b) => b.status === filterStatus);
    }
    setFiltered(result);
  }

  const totalBooking = filtered.length;
  const totalPendapatan = filtered.reduce(
    (a, b) => a + (b.status === "Selesai" ? Number(b.totalPrice) || 0 : 0),
    0,
  );
  const uniquePets = new Set(filtered.map((b) => b.petNames).filter(Boolean))
    .size;

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const bookingBulanIni = filtered.filter((b) => {
    const d = toDate(b.createdAt);
    return d && d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  }).length;

  const bookingBulanLalu = filtered.filter((b) => {
    const d = toDate(b.createdAt);
    const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
    const lastYear = thisMonth === 0 ? thisYear - 1 : thisYear;
    return d && d.getMonth() === lastMonth && d.getFullYear() === lastYear;
  }).length;

  const pendapatanBulanIni = filtered
    .filter((b) => b.status === "Selesai")
    .reduce((a, b) => {
      const d = toDate(b.createdAt);
      if (d && d.getMonth() === thisMonth && d.getFullYear() === thisYear)
        return a + (Number(b.totalPrice) || 0);
      return a;
    }, 0);

  const pendapatanBulanLalu = filtered
    .filter((b) => b.status === "Selesai")
    .reduce((a, b) => {
      const d = toDate(b.createdAt);
      const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
      const lastYear = thisMonth === 0 ? thisYear - 1 : thisYear;
      if (d && d.getMonth() === lastMonth && d.getFullYear() === lastYear)
        return a + (Number(b.totalPrice) || 0);
      return a;
    }, 0);

  const pctPendapatan =
    pendapatanBulanLalu === 0
      ? pendapatanBulanIni > 0
        ? "+100%"
        : "0%"
      : `${pendapatanBulanIni >= pendapatanBulanLalu ? "+" : ""}${Math.round(((pendapatanBulanIni - pendapatanBulanLalu) / pendapatanBulanLalu) * 100)}%`;

  const periodLabel = (() => {
    if (dariTanggal && sampaiTanggal) {
      const from = new Date(dariTanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const to = new Date(sampaiTanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      return `${from} – ${to}`;
    }
    return "Semua data";
  })();
  const [filterTren, setFilterTren] = useState("bulan");

  const trenPerBulan = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    const total = allBookings
      .filter((b) => b.status === "Selesai")
      .reduce((a, b) => {
        const bd = toDate(b.createdAt);
        if (bd && bd.getMonth() === m && bd.getFullYear() === y)
          return a + (Number(b.totalPrice) || 0);
        return a;
      }, 0);
    return { name: BULAN[m], total };
  });

  const trenPerMinggu = Array.from({ length: 12 }, (_, i) => {
    const end = new Date(now);
    end.setDate(now.getDate() - (11 - i) * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    const total = allBookings
      .filter((b) => b.status === "Selesai")
      .reduce((a, b) => {
        const bd = toDate(b.createdAt);
        if (bd && bd >= start && bd <= end)
          return a + (Number(b.totalPrice) || 0);
        return a;
      }, 0);
    return { name: `${start.getDate()} ${BULAN[start.getMonth()]}`, total };
  });

  const trenPerHari = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - 29 + i);
    const total = allBookings
      .filter((b) => b.status === "Selesai")
      .reduce((a, b) => {
        const bd = toDate(b.createdAt);
        if (bd && bd.toDateString() === d.toDateString())
          return a + (Number(b.totalPrice) || 0);
        return a;
      }, 0);
    return { name: `${d.getDate()} ${BULAN[d.getMonth()]}`, total };
  });

  const chartTrenData =
    filterTren === "bulan"
      ? trenPerBulan
      : filterTren === "minggu"
        ? trenPerMinggu
        : trenPerHari;

  function exportCSV() {
    const headers = [
      "Nama Pemilik",
      "Nama Hewan",
      "Layanan",
      "Tanggal",
      "Total Harga",
      "Metode Bayar",
      "Status",
    ];
    const rows = filtered.map((b) => {
      const d = toDate(b.createdAt);
      return [
        b.ownerName || "-",
        b.petNames || "-",
        b.serviceName || "-",
        d ? d.toLocaleDateString("id-ID") : "-",
        Number(b.totalPrice) || 0,
        b.paymentMethod || "-",
        b.status || "-",
      ];
    });
    const csvContent = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const today = new Date().toISOString().split("T")[0];
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-satwalaya-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exportPDF() {
    const { jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Laporan Booking Satwalaya", 14, 15);
    doc.setFontSize(10);
    doc.setTextColor(100);
    const today = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    doc.text(`Dicetak: ${today}`, 14, 22);
    autoTable(doc, {
      startY: 28,
      head: [
        [
          "Nama Pemilik",
          "Nama Hewan",
          "Layanan",
          "Tanggal",
          "Total Harga",
          "Metode Bayar",
          "Status",
        ],
      ],
      body: filtered.map((b) => {
        const d = toDate(b.createdAt);
        return [
          b.ownerName || "-",
          b.petNames || "-",
          b.serviceName || "-",
          d ? d.toLocaleDateString("id-ID") : "-",
          formatRupiah(b.totalPrice),
          b.paymentMethod || "-",
          b.status || "-",
        ];
      }),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [99, 102, 241] },
    });
    const todayStr = new Date().toISOString().split("T")[0];
    doc.save(`laporan-satwalaya-${todayStr}.pdf`);
  }

  return (
    <div className="p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-base font-semibold text-slate-800">Laporan</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Menampilkan data:{" "}
            <span className="text-slate-600 font-medium">{periodLabel}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            disabled={filtered.length === 0}
            className="flex items-center gap-1.5 border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-1.5 rounded-lg text-xs transition cursor-pointer"
          >
            <Download size={12} /> Export CSV
          </button>
          <button
            onClick={exportPDF}
            disabled={filtered.length === 0}
            className="flex items-center gap-1.5 border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-1.5 rounded-lg text-xs transition cursor-pointer"
          >
            <FileText size={12} /> Export PDF
          </button>
        </div>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
            <ClipboardList size={16} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Booking</p>
            <p className="text-base font-semibold text-slate-800">
              {totalBooking}{" "}
              <span className="text-xs font-normal text-slate-500">
                booking
              </span>
            </p>
            <p className="text-xs mt-0.5" style={{ color: "#6EE7B7" }}>↑ {bookingBulanIni} selesai bulan ini</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
            <Wallet size={16} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Pendapatan</p>
            <p className="text-sm font-semibold text-slate-800">
              {formatRupiah(totalPendapatan)}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "#6EE7B7" }}>{pctPendapatan} dari bulan lalu</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
            <PawPrint size={16} className="text-amber-600" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Hewan Dilayani</p>
            <p className="text-base font-semibold text-slate-800">
              {uniquePets}{" "}
              <span className="text-xs font-normal text-slate-500">hewan</span>
            </p>
            <p className="text-xs text-slate-400 mt-0.5">dari data yang difilter</p>
          </div>
        </div>
      </div>

      {/* Grafik + Filter */}
      <div className="flex gap-3 mb-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-medium text-slate-700">
              Tren Pendapatan
            </p>
            <div className="flex gap-1">
              {["bulan", "minggu", "hari"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterTren(f)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${filterTren === f ? "bg-indigo-500 text-white border-indigo-500" : "text-slate-500 border-slate-200 hover:border-indigo-300"}`}
                >
                  {f === "bulan"
                    ? "Per Bulan"
                    : f === "minggu"
                      ? "Per Minggu"
                      : "Per Hari"}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-400 mb-3">
            {filterTren === "bulan"
              ? "6 bulan terakhir"
              : filterTren === "minggu"
                ? "12 minggu terakhir"
                : "30 hari terakhir"}
          </p>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartTrenData}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7F77DD" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#7F77DD" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(v) => [formatRupiah(v), "Pendapatan"]}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
                labelStyle={{ color: "#64748b", marginBottom: 4 }}
              />
              <Area
                type="monotone"
                dataKey="total"
                name="Pendapatan"
                stroke="#7F77DD"
                strokeWidth={2}
                fill="url(#areaGrad)"
                dot={{ r: 3, fill: "#7F77DD" }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Filter card kanan */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 w-44 shrink-0 flex flex-col gap-3">
          <p className="text-xs font-medium text-slate-700">Filter Data</p>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={dariTanggal}
              onChange={(e) => setDariTanggal(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={sampaiTanggal}
              onChange={(e) => setSampaiTanggal(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              <option>Semua</option>
              <option>Selesai</option>
              <option>Pending</option>
              <option>Dibatalkan</option>
            </select>
          </div>
          <button
            onClick={applyFilter}
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
          >
            Terapkan
          </button>
        </div>
      </div>

      {/* Tabel */}
      <div id="tabel-booking" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100">
          <p className="text-sm font-medium text-slate-700">
            Data Booking
            <span className="ml-2 text-xs font-normal text-slate-400">
              ({filtered.length} data)
            </span>
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                {[
                  "Nama Pemilik",
                  "Nama Hewan",
                  "Layanan",
                  "Tanggal",
                  "Total Harga",
                  "Metode Bayar",
                  "Status",
                ].map((col) => (
                  <th
                    key={col}
                    className="text-left px-4 py-3 text-xs font-medium text-slate-500 tracking-wide"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => {
                const d = toDate(b.createdAt);
                const tanggal = d
                  ? d.toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "-";
                return (
                  <tr
                    key={b.id}
                    className="border-b border-slate-100 transition cursor-pointer"
                    style={{ transition: "background 0.2s" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        "rgba(124,108,242,0.08)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "")
                    }
                  >
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">
                      {b.ownerName || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {b.petNames || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {b.serviceName || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {tanggal}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-800">
                      {formatRupiah(b.totalPrice)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500 capitalize">
                      {b.paymentMethod || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusBadge(b.status)}`}
                      >
                        {b.status || "-"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-10 text-sm text-slate-400">
              Tidak ada data booking untuk filter ini
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Laporan;
