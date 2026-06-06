import { signOut } from "firebase/auth";
import { auth } from "../config/firebase";

function Header() {
  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <div>
        <p className="text-sm text-slate-400">Selamat datang kembali,</p>
        <h3 className="font-semibold text-slate-700">Admin Satwalaya</h3>
      </div>

      <button
        onClick={handleLogout}
        className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition">
        Logout
      </button>
    </header>
  );
}

export default Header;