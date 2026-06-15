import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const [status, setStatus] = useState("loading"); // "loading" | "admin" | "unauthorized"

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStatus("unauthorized");
        return;
      }
      const adminDoc = await getDoc(doc(db, "admins", user.uid));
      setStatus(adminDoc.exists() ? "admin" : "unauthorized");
    });
    return () => unsub();
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        Memuat...
      </div>
    );
  }

  if (status === "unauthorized") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
