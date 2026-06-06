import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    console.log("handleLogin dipanggil", email, password);
    if (!email || !password) {
      setError("Email dan password wajib diisi.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const uid = result.user.uid;
      console.log("Login berhasil, UID:", uid);

      // Cek apakah UID ini terdaftar sebagai admin
      const adminDoc = await getDoc(doc(db, "admins", uid));
      console.log("Admin doc exists:", adminDoc.exists());
      if (!adminDoc.exists()) {
        await auth.signOut();
        setError("Akun ini bukan admin Satwalaya.");
        setLoading(false);
        return;
      }
      // Kalau lolos, redirect ke dashboard
      navigate("/");
    } catch (err) {
      console.log("ERROR:", err.code, err.message);
      setError("Email atau password salah.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Satwalaya</h1>
          <p className="text-slate-500 text-sm mt-1">Admin Panel</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="text-slate-500 text-sm block mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@satwalaya.com"
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500 text-sm"
          />
        </div>

        <div className="mb-6">
          <label className="text-slate-500 text-sm block mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500 text-sm"
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50"
        >
          {loading ? "Memverifikasi..." : "Masuk"}
        </button>
      </div>
    </div>
  );
}

export default Login;
