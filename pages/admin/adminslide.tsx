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
  UserCheck,
    Users,
    CreditCard,
  BarChart2,

  icons,
  UserCircle,
} from "lucide-react";
import { Label } from "recharts";

const menuItems = [
  { label: "profile", icon: <UserCircle size={18} />, path: "/adminprofile" },

  { label: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/admin" },
  { label: "course management", icon: <BookOpen size={18} />, path: "/addcourse" },
  { label: "Manage instructor", icon: <UserCheck size={18} />, path: "/instructor" },
  { label: "Manage learner", icon: <Users size={18} />, path: "/managelearner" },
  { label: "Reports", icon: <BarChart2 size={18} />, path: "/reports" },
  { label: "users", icon: <CreditCard size={18} />, path: "/adminuserlist" },
  { label: "Payouts", icon: <Award size={18} />, path: "/payouts" },
  { label: "referrals", icon: <Receipt size={18} />, path: "/referrals" },
  { label: "edit courses", icon: <FileBarChart2 size={18} />, path: "/completedcourses" },
  { label: "Add admin", icon: <UserCheck size={18} />, path: "/addadmin" },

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
