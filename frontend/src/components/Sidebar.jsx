
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/Sidebar.css";

function Sidebar({ collapsible = false, onCollapsedChange }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const menu = [
    ["▦", "Dashboard", "/dashboard"],
    ["♙", "My Profile", "/profile"],
    ["☷", "Partner Preferences", "/partner-preferences"],
    ["⌕", "Search Profiles", "/search-profile"],
    ["♧", "My Shortlist", "/My-shortlist"],
    ["♡", "Received Interests", "/received-interests"],
    ["✉", "Sent Interests", "/sent-interests"],
    ["▤", "Messages", "/chats"],
  ];

  const goTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    onCollapsedChange?.(next);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userid");
    navigate("/login");
  };

  return (
    <>
      <button
        className="mobile-menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      {menuOpen && (
        <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} />
      )}

      <aside
        className={`dampati-sidebar ${
          menuOpen ? "mobile-open" : ""
        } ${collapsible && collapsed ? "desktop-collapsed" : ""}`}
      >
        <div className="dampati-logo">
          <div className="logo-icon">D</div>
          <div className="sidebar-brand-text">
            <h2>Dampati</h2>
            <span>MATRIMONIAL</span>
          </div>
        </div>

        {collapsible && (
          <button
            type="button"
            className="sidebar-collapse-toggle"
            onClick={toggleCollapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "»" : "«"}
          </button>
        )}

        <p className="sidebar-heading">SOVEREIGN PORTAL</p>

        <nav className="sidebar-menu">
          {menu.map(([icon, name, path]) => (
            <button
              type="button"
              key={name}
              title={collapsed && collapsible ? name : ""}
              className={`sidebar-item ${
                location.pathname.toLowerCase() === path.toLowerCase()
                  ? "selected"
                  : ""
              }`}
              onClick={() => goTo(path)}
            >
              <span>{icon}</span>
              <span className="sidebar-item-label">{name}</span>

              {name === "Received Interests" && <small>12</small>}
              {name === "Messages" && <i />}
            </button>
          ))}

          <button
            type="button"
            title={collapsed && collapsible ? "Settings" : ""}
            className={`sidebar-item ${
              location.pathname === "/settings" ? "selected" : ""
            }`}
            onClick={() => goTo("/settings")}
          >
            <span>⚙</span>
            <span className="sidebar-item-label">Settings</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="royal-tier">
            <strong>ROYAL TIER</strong>
            <span>Premium Membership</span>
          </div>

          <button type="button" onClick={logout}>
            ↪ <span className="sidebar-item-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

