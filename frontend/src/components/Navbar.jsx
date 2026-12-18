import React from "react";
import ThemeToggle from "./ThemeToggle";

const Navbar = ({ user, onLogout }) => {
  const initial = (user?.name || "U").charAt(0).toUpperCase();

  return (
    <header className="dash-nav">
      <div className="brand-wrap">
        <div className="brand-mark">N</div>
        <h1 className="brand">NotesApp</h1>
      </div>

      <div className="side-area">
        <ThemeToggle />

        <div className="user-chip">
          <span className="avatar">{initial}</span>
          <div className="user-meta">
            <span className="greeting">Hi, {user?.name}</span>
            <span className="role-badge">{user?.role}</span>
          </div>
        </div>

        <button onClick={onLogout} className="logout-button">
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;