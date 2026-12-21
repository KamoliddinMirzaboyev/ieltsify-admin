import { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContextBase';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Headphones,
  Library,
  CreditCard,
  Wallet,
  ScrollText,
  User,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import './AdminLayout.css';

const menuSections = [
  {
    title: 'Asosiy',
    items: [
      { key: '/', icon: LayoutDashboard, label: 'Bosh sahifa' },
      { key: '/users', icon: Users, label: 'Foydalanuvchilar' },
    ],
  },
  {
    title: 'Moliya',
    items: [
      { key: '/payments', icon: Wallet, label: "To'lov so'rovlari" },
      { key: '/tariffs', icon: CreditCard, label: 'Tariflar' },
    ],
  },
  {
    title: 'Kontent',
    items: [
      { key: '/reading', icon: BookOpen, label: 'Reading testlar' },
      { key: '/listening', icon: Headphones, label: 'Listening testlar' },
      { key: '/resources', icon: Library, label: 'Resurslar' },
    ],
  },
  {
    title: 'Tizim',
    items: [
      { key: '/system-logs', icon: ScrollText, label: 'Tizim loglari' },
      { key: '/profile', icon: User, label: 'Profil' },
    ],
  },
];
const menuItems = menuSections.flatMap((s) => s.items);

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${!mobileOpen ? 'mobile-hidden' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-content">
            <img src="/ieltsifylogo.png" alt="IELTSIFY" className="sidebar-logo-img" />
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-nav-list">
            {menuSections.map((section) => (
              <div key={section.title} className="sidebar-nav-group">
                <div className="sidebar-section">{section.title}</div>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        navigate(item.key);
                        setMobileOpen(false);
                      }}
                      className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="sidebar-nav-icon" />
                      {!collapsed && <span className="sidebar-nav-label">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className={`main-content ${collapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
        {/* Header */}
        <header className="header">
          <Button
            variant="ghost"
            size="icon"
            className="show-on-mobile"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="hide-on-mobile"
            onClick={() => setCollapsed(!collapsed)}
          >
            <Menu />
          </Button>

          <span className="header-title">
            {menuItems.find((m) => m.key === location.pathname)?.label ?? ''}
          </span>

          <div className="header-actions">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </Button>

            <div className="header-user">
              <div className="header-user-avatar">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <span className="header-user-name">
                {user?.name || 'Admin'}
              </span>
            </div>

            <Button variant="ghost" size="icon" onClick={handleLogout} title="Chiqish">
              <LogOut />
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />
      )}
    </div>
  );
}
