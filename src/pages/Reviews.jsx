import { useEffect, useState } from "react";
import { collection, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { db } from "../config/firebase";

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [filterRating, setFilterRating] = useState("semua");
  const [filterLayanan, setFilterLayanan] = useState("semua");
  const [sortOrder, setSortOrder] = useState("terbaru");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "reviews"), (snap) => {
      setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviews.length
        ).toFixed(1)
      : "-";

  const totalPositif = reviews.filter((r) => (r.rating || 0) >= 4).length;
  const totalNegatif = reviews.filter((r) => (r.rating || 0) <= 2).length;
  const totalNetral = reviews.filter((r) => {
    const rt = r.rating || 0;
    return rt > 2 && rt < 4;
  }).length;

  const getSentiment = (rating) => {
    if (rating >= 4) return { label: "Positif", emoji: "😊", cls: "bg-emerald-50 text-emerald-700" };
    if (rating <= 2) return { label: "Negatif", emoji: "☹️", cls: "bg-red-50 text-red-600" };
    return { label: "Netral", emoji: "😐", cls: "bg-amber-50 text-amber-700" };
  };

  const layananList = [...new Set(reviews.map((r) => r.serviceName).filter(Boolean))];

  const filteredReviews = reviews
    .filter((r) => {
      if (filterRating === "semua") return true;
      const rt = Math.round(r.rating || 0);
      if (filterRating === "positif") return rt >= 4;
      if (filterRating === "netral") return rt === 3;
      if (filterRating === "negatif") return rt <= 2;
      return true;
    })
    .filter((r) => filterLayanan === "semua" || r.serviceName === filterLayanan)
    .sort((a, b) => {
      if (sortOrder === "terbaru") {
        const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
        const db_ = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
        return db_ - da;
      }
      if (sortOrder === "tertinggi") return (b.rating || 0) - (a.rating || 0);
      if (sortOrder === "terendah") return (a.rating || 0) - (b.rating || 0);
      return 0;
    });

  const barColors = { 5: "#1D9E75", 4: "#5DCAA5", 3: "#EF9F27", 2: "#D85A30", 1: "#E24B4A" };

  const formatTanggal = (val) => {
    if (!val) return "";
    const d = val.toDate ? val.toDate() : new Date(val);
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Hari ini";
    if (diffDays === 1) return "1 hari lalu";
    if (diffDays < 7) return `${diffDays} hari lalu`;
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  };

  const handleFlag = async (review) => {
    const isFlagged = review.flagged || false;
    await updateDoc(doc(db, "reviews", review.id), {
      flagged: !isFlagged,
    });
  };

  return (
    <div className="p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-base font-semibold text-slate-800">Ulasan Pelanggan</h1>
          <p className="text-xs text-slate-400 mt-0.5">Semua ulasan dari pelanggan Satwalaya</p>
        </div>
        <div className="flex gap-2">
          <select
            value={filterRating}
            onChange={(e) => setFilterRating(e.target.value)}
            className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
          >
            <option value="semua">Semua Rating</option>
            <option value="positif">Positif (≥ 4★)</option>
            <option value="netral">Netral (3★)</option>
            <option value="negatif">Negatif (≤ 2★)</option>
          </select>
          <select
            value={filterLayanan}
            onChange={(e) => setFilterLayanan(e.target.value)}
            className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
          >
            <option value="semua">Semua Layanan</option>
            {layananList.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
          >
            <option value="terbaru">Terbaru</option>
            <option value="tertinggi">Rating Tertinggi</option>
            <option value="terendah">Rating Terendah</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-3 mb-4">
        {[
          { label: "Rating rata-rata", value: avgRating, bg: "bg-amber-50", emoji: "⭐" },
          { label: "Total ulasan", value: reviews.length, bg: "bg-indigo-50", emoji: "📝" },
          { label: "Positif", value: totalPositif, bg: "bg-emerald-50", emoji: "👍", valueColor: "text-emerald-700" },
          { label: "Netral", value: totalNetral, bg: "bg-amber-50", emoji: "😐", valueColor: "text-amber-700" },
          { label: "Negatif", value: totalNegatif, bg: "bg-red-50", emoji: "👎", valueColor: "text-red-600" },
        ].map(({ label, value, bg, emoji, valueColor }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center text-sm shrink-0`}>{emoji}</div>
            <div>
              <p className="text-xs text-slate-400">{label}</p>
              <p className={`text-lg font-semibold mt-0.5 ${valueColor || "text-slate-800"}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Distribusi + Review List */}
      <div className="flex gap-3">
        {/* Distribusi Rating */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 w-52 shrink-0">
          <p className="text-xs font-medium text-slate-700 mb-3">Distribusi Rating</p>
          <p className="text-3xl font-semibold text-slate-800 leading-none">{avgRating}</p>
          <div className="flex gap-0.5 my-2">
            {[1,2,3,4,5].map((s) => (
              <span key={s} style={{ color: s <= Math.round(Number(avgRating)) ? "#EF9F27" : "#e2e8f0", fontSize: 13 }}>★</span>
            ))}
          </div>
          <p className="text-xs text-slate-400 mb-3">{reviews.length} ulasan</p>
          {[5,4,3,2,1].map((star) => {
            const count = reviews.filter((r) => Math.round(r.rating) === star).length;
            const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-1.5 mb-1.5">
                <span className="text-xs text-slate-400 w-3 text-right">{star}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                  <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: barColors[star] }} />
                </div>
                <span className="text-xs text-slate-400 w-3">{count}</span>
              </div>
            );
          })}
        </div>

        {/* Review Cards */}
        <div className="flex-1 flex flex-col gap-2">
          {filteredReviews.map((review) => {
            const sentiment = getSentiment(review.rating || 0);
            return (
              <div
                key={review.id}
                className={`bg-white rounded-xl border border-slate-200 p-4 group ${review.flagged ? "border-l-4 border-l-red-400" : ""}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    {review.userPhotoUrl ? (
                      <img
                        src={review.userPhotoUrl}
                        alt={review.userName}
                        className="w-8 h-8 rounded-full object-cover shrink-0 cursor-pointer hover:opacity-80 transition"
                        onClick={() => setPreviewUrl(review.userPhotoUrl)}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-medium text-xs shrink-0">
                        {(review.userName || "U").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-slate-800">{review.userName || "User"}</p>
                      {review.createdAt && (
                        <p className="text-xs text-slate-400">{formatTanggal(review.createdAt)}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((s) => (
                        <span key={s} style={{ color: s <= Math.round(review.rating || 0) ? "#EF9F27" : "#e2e8f0", fontSize: 13 }}>★</span>
                      ))}
                    </div>
                    <button
                      onClick={() => handleFlag(review)}
                      title={review.flagged ? "Hapus flag" : "Flag ulasan ini"}
                      className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg ${review.flagged ? "opacity-100 text-red-500 bg-red-50" : "text-slate-300 hover:text-slate-500 hover:bg-slate-100"}`}
                    >
                      🚩
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 mb-2">
                  {review.serviceName && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-indigo-50 text-indigo-600">{review.serviceName}</span>
                  )}
                  {review.petNames && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">🐾 {review.petNames}</span>
                  )}
                </div>

                {review.reviewText && (
                  <p className="text-sm text-slate-600 leading-relaxed italic">"{review.reviewText}"</p>
                )}

                {review.reviewPhotoUrl && (
                  <img
                    src={review.reviewPhotoUrl}
                    alt="Foto ulasan"
                    className="mt-2 max-h-36 rounded-lg object-cover border border-slate-200 cursor-pointer hover:opacity-80 transition"
                    onClick={() => setPreviewUrl(review.reviewPhotoUrl)}
                  />
                )}

                <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full mt-2 font-medium ${sentiment.cls}`}>
                  {sentiment.emoji} {sentiment.label}
                </span>
              </div>
            );
          })}

          {filteredReviews.length === 0 && (
            <div className="text-center py-10 text-sm text-slate-400">
              Tidak ada ulasan untuk filter ini
            </div>
          )}
        </div>
      </div>

      {previewUrl && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={() => setPreviewUrl(null)}>
          <div className="flex flex-col items-center gap-4 max-w-[90vw]" onClick={(e) => e.stopPropagation()}>
            <img src={previewUrl} alt="Preview" className="max-w-full max-h-[85vh] object-contain rounded-2xl" />
            <button onClick={() => setPreviewUrl(null)} className="text-white text-sm bg-white/20 px-4 py-2 rounded-xl hover:bg-white/30 transition">
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reviews;
