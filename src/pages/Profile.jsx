import { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";

function Profile() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [initials, setInitials] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [msgProfile, setMsgProfile] = useState({ text: "", type: "" });
  const [msgPassword, setMsgPassword] = useState({ text: "", type: "" });
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setEmail(user.email || "");
      const name = user.displayName || user.email?.split("@")[0] || "Admin";
      setDisplayName(name);
      setInitials(name.slice(0, 2).toUpperCase());
    }
  }, []);

  const handleUpdateProfile = async () => {
    if (!displayName.trim()) {
      setMsgProfile({ text: "Nama tidak boleh kosong.", type: "error" });
      return;
    }
    setLoadingProfile(true);
    try {
      await updateProfile(auth.currentUser, { displayName });
      setInitials(displayName.slice(0, 2).toUpperCase());
      setMsgProfile({ text: "Profil berhasil diperbarui.", type: "success" });
    } catch {
      setMsgProfile({ text: "Gagal memperbarui profil.", type: "error" });
    }
    setLoadingProfile(false);
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setMsgPassword({ text: "Semua field wajib diisi.", type: "error" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMsgPassword({ text: "Konfirmasi password tidak cocok.", type: "error" });
      return;
    }
    if (newPassword.length < 6) {
      setMsgPassword({ text: "Password minimal 6 karakter.", type: "error" });
      return;
    }
    setLoadingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      setMsgPassword({ text: "Password berhasil diubah.", type: "success" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      if (err.code === "auth/wrong-password") {
        setMsgPassword({ text: "Password saat ini salah.", type: "error" });
      } else {
        setMsgPassword({ text: "Gagal mengubah password.", type: "error" });
      }
    }
    setLoadingPassword(false);
  };

  const msgClass = (type) =>
    `text-sm px-4 py-3 rounded-xl mb-4 ${type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200"}`;

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Profil Admin</h1>

      {/* Avatar */}
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-200">
        <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-2xl font-bold">
          {initials}
        </div>
        <div>
          <p className="font-semibold text-slate-800">{displayName}</p>
          <p className="text-sm text-slate-400">{email}</p>
        </div>
      </div>

      {/* Info Akun */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-5">
        <h2 className="font-semibold text-slate-700 mb-4">Informasi Akun</h2>

        {msgProfile.text && <div className={msgClass(msgProfile.type)}>{msgProfile.text}</div>}

        <div className="mb-4">
          <label className="text-slate-500 text-sm block mb-1">Nama tampilan</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500 text-sm"
          />
        </div>
        <div className="mb-4">
          <label className="text-slate-500 text-sm block mb-1">Email</label>
          <input
            type="email"
            value={email}
            disabled
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 text-slate-400 cursor-not-allowed"
          />
          <p className="text-xs text-slate-400 mt-1">Email tidak bisa diubah.</p>
        </div>
        <button
          onClick={handleUpdateProfile}
          disabled={loadingProfile}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition disabled:opacity-50"
        >
          {loadingProfile ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </div>

      {/* Ganti Password */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-700 mb-4">Ganti Password</h2>

        {msgPassword.text && <div className={msgClass(msgPassword.type)}>{msgPassword.text}</div>}

        <div className="mb-4">
          <label className="text-slate-500 text-sm block mb-1">Password saat ini</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500 text-sm"
          />
        </div>
        <div className="mb-4">
          <label className="text-slate-500 text-sm block mb-1">Password baru</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min. 6 karakter"
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500 text-sm"
          />
        </div>
        <div className="mb-5">
          <label className="text-slate-500 text-sm block mb-1">Konfirmasi password baru</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ulangi password baru"
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500 text-sm"
          />
        </div>
        <button
          onClick={handleUpdatePassword}
          disabled={loadingPassword}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition disabled:opacity-50"
        >
          {loadingPassword ? "Mengubah..." : "Ganti password"}
        </button>
      </div>
    </div>
  );
}

export default Profile;