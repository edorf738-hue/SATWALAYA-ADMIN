import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  PawPrint,
  Camera,
  Star,
  Scissors,
  Wallet,
} from "lucide-react";

function Sidebar() {
  const menus = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "Booking", icon: CalendarDays, path: "/bookings" },
    { name: "Data Hewan", icon: PawPrint, path: "/pets" },
    { name: "Daily Updates", icon: Camera, path: "/daily-updates" },
    { name: "Ulasan", icon: Star, path: "/reviews" },
    { name: "Keuangan", icon: Wallet, path: "/keuangan" },
    { name: "Layanan", icon: Scissors, path: "/services" },
  ];

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-slate-200 px-4 py-5">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-indigo-600">Satwalaya</h2>
        <p className="text-sm text-slate-400">Admin Panel</p>
      </div>

      <nav className="space-y-2">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.name}
              to={menu.path}
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium ${
                  isActive
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                }`
              }
            >
              <Icon size={20} />
              <span>{menu.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;