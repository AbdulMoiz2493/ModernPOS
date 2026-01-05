import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/inventory', label: 'Inventory', icon: '📦' },
  { path: '/sales', label: 'Sales', icon: '💳' },
  { path: '/rentals', label: 'Rentals', icon: '🔄' },
  { path: '/returns', label: 'Returns', icon: '↩️' },
  { path: '/employees', label: 'Team', icon: '👥' },
];

interface LayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export default function Layout({ children, title, subtitle }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{
        width: 260,
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        padding: '24px 16px',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        height: '100vh',
        left: 0,
        top: 0
      }}>
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ 
            fontSize: '1.5rem', 
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: 4
          }}>
            ⚡ ModernPOS
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Point of Sale System</p>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: isActive ? 600 : 500,
                  background: isActive 
                    ? 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%)'
                    : 'transparent',
                  color: isActive ? 'var(--primary-light)' : 'var(--text-secondary)',
                  transition: 'all 0.2s ease',
                  textAlign: 'left',
                  borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent'
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={logout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 16px',
            borderRadius: 12,
            border: '1px solid var(--border)',
            cursor: 'pointer',
            fontSize: '0.95rem',
            fontWeight: 500,
            background: 'transparent',
            color: 'var(--danger)',
            transition: 'all 0.2s ease'
          }}
        >
          🚪 Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, marginLeft: 260, padding: '32px 40px' }}>
        <header style={{ marginBottom: 32 }}>
          <h2 style={{ marginBottom: 4 }}>{title}</h2>
          {subtitle && <p style={{ color: 'var(--muted)', margin: 0 }}>{subtitle}</p>}
        </header>
        {children}
      </main>
    </div>
  );
}
