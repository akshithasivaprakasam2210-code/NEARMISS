import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  FilePlus2,
  FileText,
  Bell,
  UserCircle,
  Users,
  ClipboardList,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

export function AppLayout({ title, children }) {
  const { user, isAdmin, unreadCount, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <ShieldAlert size={20} strokeWidth={2.4} />
          </div>
          <div className="brand-text">
            <span className="brand-name">NEARMISS</span>
            <span className="brand-sub">Public Safety System</span>
          </div>
          <button
            onClick={closeSidebar}
            className="mobile-menu-btn"
            aria-label="Close navigation"
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              borderColor: 'rgba(255,255,255,0.2)',
              color: '#FFFFFF',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {isAdmin ? (
            <div>
              <div className="nav-section-label">Administration</div>
              <div className="nav-group">
                <NavLink to="/admin/dashboard" className="nav-link" onClick={closeSidebar}>
                  <LayoutDashboard size={18} />
                  <span>Admin Dashboard</span>
                </NavLink>
                <NavLink to="/admin/reports" className="nav-link" onClick={closeSidebar}>
                  <ClipboardList size={18} />
                  <span>Report Management</span>
                </NavLink>
                <NavLink to="/admin/users" className="nav-link" onClick={closeSidebar}>
                  <Users size={18} />
                  <span>User Management</span>
                </NavLink>
              </div>
            </div>
          ) : (
            <div>
              <div className="nav-section-label">Citizen Portal</div>
              <div className="nav-group">
                <NavLink to="/dashboard" className="nav-link" onClick={closeSidebar}>
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </NavLink>
                <NavLink to="/reports/new" className="nav-link" onClick={closeSidebar}>
                  <FilePlus2 size={18} />
                  <span>Submit Hazard</span>
                </NavLink>
                <NavLink to="/reports/my" className="nav-link" onClick={closeSidebar}>
                  <FileText size={18} />
                  <span>My Reports</span>
                </NavLink>
              </div>
            </div>
          )}

          <div>
            <div className="nav-section-label">Account &amp; Alerts</div>
            <div className="nav-group">
              <NavLink to="/notifications" className="nav-link" onClick={closeSidebar}>
                <Bell size={18} />
                <span>Notifications</span>
                {unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
              </NavLink>
              <NavLink to="/profile" className="nav-link" onClick={closeSidebar}>
                <UserCircle size={18} />
                <span>Profile</span>
              </NavLink>
              {isAdmin && (
                <NavLink to="/reports/new" className="nav-link" onClick={closeSidebar}>
                  <FilePlus2 size={18} />
                  <span>Log Field Hazard</span>
                </NavLink>
              )}
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">{getInitials(user?.fullName)}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.fullName}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button className="sidebar-logout" onClick={handleLogout} id="logout-btn">
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>
            <div className="topbar-title">{title}</div>
          </div>

          <div className="topbar-right">
            <button
              className="icon-btn"
              onClick={() => navigate('/notifications')}
              aria-label="View notifications"
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="icon-btn-dot">{unreadCount}</span>}
            </button>
            {!isAdmin && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/reports/new')}
              >
                <FilePlus2 size={15} />
                <span>Report Hazard</span>
              </button>
            )}
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
