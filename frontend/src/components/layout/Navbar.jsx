import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unreadCount, notifications, markAllRead } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNotifs, setShowNotifs] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      background: 'rgba(13,13,20,0.9)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)', position: 'sticky',
      top: 0, zIndex: 100, padding: '0 2rem',
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', height: 64, gap: '2rem' }}>
        {/* Logo */}
        <Link to="/dashboard" style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.3rem' }}>
          Match<span style={{ color: 'var(--primary)' }}>U</span>
        </Link>

        {/* Nav links */}
        {user && (
          <div style={{ display: 'flex', gap: '1.5rem', flex: 1 }}>
            {[
              { path: '/dashboard', label: 'Dashboard' },
              { path: '/events', label: 'Events' },
              { path: '/buddy-requests', label: 'Buddy Requests' },
            ].map(({ path, label }) => (
              <Link key={path} to={path} style={{
                fontSize: '0.9rem', color: isActive(path) ? 'var(--text)' : 'var(--text-muted)',
                fontWeight: isActive(path) ? 600 : 400,
                borderBottom: isActive(path) ? '2px solid var(--primary)' : '2px solid transparent',
                paddingBottom: 2, transition: 'all 0.2s',
              }}>{label}</Link>
            ))}
          </div>
        )}

        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: 'auto' }}>
            {/* Notifications bell */}
            <div style={{ position: 'relative' }}>
              <button onClick={() => { setShowNotifs(!showNotifs); markAllRead(); }}
                style={{ background: 'none', border: 'none', color: 'var(--text)', fontSize: '1.2rem', position: 'relative', padding: '0.25rem' }}>
                🔔
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute', top: -4, right: -4,
                    background: 'var(--accent)', color: '#fff',
                    borderRadius: '99px', fontSize: '0.65rem', padding: '1px 5px',
                    fontWeight: 700, minWidth: 16, textAlign: 'center',
                  }}>{unreadCount}</span>
                )}
              </button>

              {showNotifs && (
                <div style={{
                  position: 'absolute', right: 0, top: '110%',
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', width: 320, maxHeight: 400,
                  overflow: 'auto', boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                }}>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>
                    Notifications
                  </div>
                  {notifications.length === 0 ? (
                    <p style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No notifications yet</p>
                  ) : (
                    notifications.slice(0, 10).map((n, i) => (
                      <div key={i} style={{
                        padding: '0.85rem 1rem', borderBottom: '1px solid var(--border)',
                        fontSize: '0.85rem', background: n.isRead ? 'transparent' : 'rgba(108,71,255,0.05)',
                      }}>
                        {n.message}
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* User avatar */}
            <Link to="/profile">
              <div className="avatar" style={{ fontSize: '0.85rem', background: 'var(--primary)' }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
            </Link>

            <button onClick={handleLogout} className="btn btn-outline btn-sm">Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
}
