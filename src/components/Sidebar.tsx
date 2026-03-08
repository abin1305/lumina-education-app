import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  FileBarChart2,
  Search,
  Award,
  Receipt,
  HelpCircle,
  Settings,

  icons,
  UserCircle,
} from "lucide-react";
import { Label } from "recharts";

const menuItems = [
  { label: "Profile", icon: <UserCircle size={18} />, path: "/profile" },
  { label: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/dashboard" },
  { label: "My Course", icon: <BookOpen size={18} />, path: "/mycourses" },
  { label: "Saved Course", icon: <Bookmark size={18} />, path: "/saved" },
  { label: "Report", icon: <FileBarChart2 size={18} />, path: "/report" },
  { label: "Explore Course", icon: <Search size={18} />, path: "/courses" },
  { label: "Certificate", icon: <Award size={18} />, path: "/certificates" },
  { label: "Transaction", icon: <Receipt size={18} />, path: "/transactions" },
];

const bottomItems = [
  { label: "Help Center", icon: <HelpCircle size={18} />, path: "/help" },
  { label: "Settings", icon: <Settings size={18} />, path: "/settings" },
];

const Sidebar = () => {
  return (
    <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-slate-200 p-4 fixed h-full">
      
      {/* Logo */}
      <div className="flex items-center mb-10">
        <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold">
          A&A
        </div>
        <span className="ml-3 text-lg font-semibold text-slate-900">Lumina</span>
      </div>

      {/* Menu Items */}
      <nav className="space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-lg text-sm transition ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 font-medium"
                  : "text-slate-600 hover:bg-slate-50"
              }`
            }
          >
            <span className="mr-3">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="mt-auto space-y-1 border-t border-slate-200 pt-4">
        {bottomItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-lg text-sm transition ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 font-medium"
                  : "text-slate-600 hover:bg-slate-50"
              }`
            }
          >
            <span className="mr-3">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
