import { useState, useEffect, useRef } from "react";
import { signOut } from "firebase/auth";
import { auth, db } from "../config/firebase";
import { collection, onSnapshot, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { Bell, User, LogOut } from "lucide-react";

function Header() {
  const [open, setOpen] = useState(false);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPhotoUrl, setAdminPhotoUrl] = useState("");
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();
  const [notifCount, setNotifCount] = useState(0);
  const [showNotif, setShowNotif] = useState(false);
  const [notifBookings, setNotifBookings] = useState([]);
  const [notifRead, setNotifRead] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setAdminEmail(user.email || "");
      setAdminName(user.displayName || user.email?.split("@")[0] || "Admin");
      const unsub = onSnapshot(doc(db, "admins", user.uid), (snap) => {
        setAdminPhotoUrl(snap.exists() ? snap.data().photoUrl || "" : "");
      });
      return () => unsub();
    }
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!showNotif) return;
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showNotif]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "bookings"), (snap) => {
      const pending = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter(
          (b) =>
            b.status === "Menunggu Verifikasi" ||
            b.status === "Menunggu Kedatangan",
        );
      setNotifCount(pending.length);
      setNotifBookings(pending);
      setNotifRead(false); // ada notif baru → badge muncul lagi
    });
    return () => unsub();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const initials = adminName.slice(0, 2).toUpperCase();

  return (
    <header className="h-11 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <div>
        <p className="text-sm text-slate-500">Selamat datang, <span className="font-medium text-slate-700">{adminName}</span> 👋</p>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifikasi */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotif(!showNotif);
              setNotifRead(true);
            }}
            className="w-8 h-8 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition"
          >
            <Bell size={17} className="text-slate-500" />
            {notifCount > 0 && !notifRead && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                {notifCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-sm py-2 z-50">
              <p className="px-4 py-2 text-sm font-semibold text-slate-700 border-b border-slate-100">
                Perlu Tindakan ({notifCount})
              </p>
              {notifBookings.length === 0 ? (
                <p className="px-4 py-3 text-sm text-slate-400">
                  Tidak ada booking menunggu
                </p>
              ) : (
                notifBookings.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => {
                      navigate("/bookings");
                      setShowNotif(false);
                    }}
                    className="px-4 py-3 hover:bg-slate-50 cursor-pointer transition border-b border-slate-50 last:border-0"
                  >
                    <p className="text-sm font-medium text-slate-700">
                      {b.ownerName}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {b.petNames} · {b.serviceName}
                    </p>
                    <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                      {b.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition"
          >
            {adminPhotoUrl ? (
              <img
                src={adminPhotoUrl}
                alt="Foto profil"
                className="w-7 h-7 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-semibold">
                {initials}
              </div>
            )}
            <div className="text-left">
              <p className="text-xs font-medium text-slate-700 leading-none">
                {adminName}
              </p>
              <p className="hidden">{adminEmail}</p>
            </div>
            <svg
              className="w-4 h-4 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-sm py-1 z-50">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-sm font-medium text-slate-700">
                  {adminName}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{adminEmail}</p>
              </div>
              <button
                onClick={() => {
                  navigate("/profile");
                  setOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition"
              >
                <User size={15} /> Profil saya
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2 transition"
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
