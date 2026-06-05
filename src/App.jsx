import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Bookings from "./pages/Bookings";
import Pets from "./pages/Pets";
import Reviews from "./pages/Reviews";
import DailyUpdates from "./pages/DailyUpdates";

function App() {
  return (
    <BrowserRouter>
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
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;