import {
  LayoutDashboard,
  MapPin,
  FileDown,
  Sparkles,
  Search,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "./Sidebar.css";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Add", path: "/areas", icon: MapPin },
  { name: "Download", path: "/documents", icon: FileDown },
  { name: "Search", path: "/search", icon: Search },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><Sparkles size={25} /></div>
        <div>
          <h2>Miss Noori</h2>
          <span>Business Management</span>
        </div>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="nav-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <ThemeToggle />

        <div className="business-card">
          <Sparkles size={20} />
          <p>Miss Noori</p>
          <span>Cosmetics Distribution</span>
        </div>
      </div>
    </aside>
  );
}
