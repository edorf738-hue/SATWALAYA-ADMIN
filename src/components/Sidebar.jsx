import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  PawPrint,
  Camera,
  MessageSquare,
  Receipt,
  Settings,
  FileText,
} from "lucide-react";

function Sidebar() {
  const menus = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "Booking", icon: CalendarDays, path: "/bookings" },
    { name: "Data Hewan", icon: PawPrint, path: "/pets" },
    { name: "Daily Updates", icon: Camera, path: "/daily-updates" },
    { name: "Ulasan", icon: MessageSquare, path: "/reviews" },
    { name: "Keuangan", icon: Receipt, path: "/keuangan" },
    { name: "Laporan", icon: FileText, path: "/laporan" },
    { name: "Layanan", icon: Settings, path: "/services" },
  ];

  return (
    <aside className="w-52 min-h-screen bg-white border-r border-slate-200 px-4 py-5">
      <div className="mb-6 px-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-indigo-50 rounded-lg flex items-center justify-center">
            <PawPrint size={15} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Satwalaya</h2>
            <p className="text-xs text-slate-400">Admin Panel</p>
          </div>
        </div>
      </div>

      <nav className="space-y-1">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.name}
              to={menu.path}
              className={({ isActive }) =>
                `w-full flex items-center gap-2 px-3 py-2 rounded-xl transition font-medium text-sm ${
                  isActive
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                }`
              }
            >
              <Icon size={18} />
              <span>{menu.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
