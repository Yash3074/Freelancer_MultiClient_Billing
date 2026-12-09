import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getInitials } from '../utils/formatters.js';

const NAV_ITEMS = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard & Tax' },
  { id: 'analytics', icon: '📈', label: 'Analytics' },
  { id: 'create-invoice', icon: '📝', label: 'Create Invoice' },
  { id: 'invoices', icon: '📄', label: 'All Invoices' },
  { id: 'clients', icon: '👥', label: 'Manage Clients' },
  { id: 'expenses', icon: '🧾', label: 'Expenses & Bills' },
  { id: 'profile', icon: '👤', label: 'Settings & Bank' },
];

export default function AppLayout({ activeTab, onSelectTab, onShowLanding, children }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNav = (tabId) => {
    onSelectTab(tabId);
    setSidebarOpen(false);
  };

  return (
    <div id="appScreen" className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} id="sidebar">
        <div className="sidebar-top">
          <div className="brand-title">
            <span className="brand-icon">⚡</span>
            <span>
              TaxPulse{' '}
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                PRO
              </span>
            </span>
          </div>

          <div className="cloud-status-badge">
            <span className="status-dot"></span>
            <span>MongoDB Atlas Live</span>
          </div>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                <span className="nav-icon">{item.icon}</span> {item.label}
              </button>
            ))}

            <button
              type="button"
              className="nav-btn nav-btn-landing"
              title="View Public Landing Page"
              onClick={onShowLanding}
            >
              <span className="nav-icon">🌐</span> Landing Page
            </button>
          </nav>
        </div>

        <div className="user-profile">
          <div className="user-avatar">
            {user?.logoUrl ? (
              <img
                src={user.logoUrl}
                alt={user.name}
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              getInitials(user?.name)
            )}
          </div>
          <div className="user-info">
            <div className="user-name">{user?.name || 'User'}</div>
            <div className="user-role">{user?.profession || 'Freelance Pro'}</div>
          </div>
          <button type="button" className="btn-logout" title="Logout" onClick={logout}>
            ⏻
          </button>
        </div>
      </aside>

      <div className="mobile-header">
        <button
          type="button"
          className="sidebar-toggle"
          aria-label="Toggle menu"
          onClick={() => setSidebarOpen((v) => !v)}
        >
          ☰
        </button>
        <span className="mobile-brand">⚡ TaxPulse PRO</span>
      </div>

      <main className="main-content">{children}</main>
    </div>
  );
}
