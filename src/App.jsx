import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Bookings from "./pages/Bookings";
import Pets from "./pages/Pets";
import Reviews from "./pages/Reviews";
import DailyUpdates from "./pages/DailyUpdates";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "./pages/Profile";
import Services from "./pages/Services";
import Keuangan from "./pages/Keuangan";
import Laporan from "./pages/Laporan";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman login — bebas diakses */}
        <Route path="/login" element={<Login />} />

        {/* Semua halaman dashboard — harus login dulu */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="min-h-screen bg-slate-100 flex">
                <Sidebar />
                <main className="flex-1">
                  <Header />
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/bookings" element={<Bookings />} />
                    <Route path="/pets" element={<Pets />} />
                    <Route path="/daily-updates" element={<DailyUpdates />} />
                    <Route path="/reviews" element={<Reviews />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/services" element={<Services />} />
                    <Route path="/keuangan" element={<Keuangan />} />
                    <Route path="/laporan" element={<Laporan />} />
                  </Routes>
                </main>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;