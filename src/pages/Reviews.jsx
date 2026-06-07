import { useEffect, useState } from "react";
import { collection, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { db } from "../config/firebase";

function Reviews() {
  const [reviews, setReviews] = useState([]);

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

  const handleFlag = async (review) => {
    const isFlagged = review.flagged || false;
    await updateDoc(doc(db, "reviews", review.id), {
      flagged: !isFlagged,
    });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Ulasan Pelanggan
          </h1>
          <p className="text-slate-500">
            {reviews.length} ulasan · Rating rata-rata: {avgRating}
          </p>
        </div>
      </div>

      {/* Rating Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex items-center gap-8">
        <div className="text-center">
          <p className="text-4xl font-bold text-slate-800">{avgRating}</p>
          <p className="text-lg mt-1">
            {"⭐".repeat(
              Math.round(
                reviews.length > 0
                  ? reviews.reduce((a, r) => a + (r.rating || 0), 0) /
                      reviews.length
                  : 0,
              ),
            )}
          </p>
          <p className="text-slate-400 text-sm mt-1">{reviews.length} ulasan</p>
        </div>

        <div className="flex-1 space-y-1">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter(
              (r) => Math.round(r.rating) === star,
            ).length;
            const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-sm">
                <span className="text-slate-500 w-6 text-right">{star}</span>
                <span className="text-yellow-500">⭐</span>
                <div className="flex-1 bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-slate-400 w-6 text-sm">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review List */}
      <div className="space-y-3">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="bg-white rounded-2xl border border-slate-200 p-5"
          >
            <div
              className={`${review.flagged ? "border-l-4 border-red-400 pl-3 -ml-3" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                    {(review.userName || "U").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">
                      {review.userName || "User"}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {review.serviceName || "-"} · {review.petNames || "-"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">
                    {"⭐".repeat(Math.round(review.rating || 0))}
                  </span>
                  <button
                    onClick={() => handleFlag(review)}
                    title={review.flagged ? "Hapus flag" : "Flag ulasan ini"}
                    className={`text-xs px-2 py-1 rounded-lg transition ${
                      review.flagged
                        ? "bg-red-100 text-red-600 hover:bg-red-200"
                        : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                    }`}
                  >
                    {review.flagged ? "🚩 Diflag" : "🏳️ Flag"}
                  </button>
                </div>
              </div>

              {review.reviewText && (
                <p className="text-slate-600 text-sm mt-3 leading-relaxed">
                  {review.reviewText}
                </p>
              )}
            </div>
          </div>
        ))}

        {reviews.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            Belum ada ulasan dari pelanggan
          </div>
        )}
      </div>
    </div>
  );
}

export default Reviews;
