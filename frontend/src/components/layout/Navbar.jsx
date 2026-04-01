import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  BookMarked,
  Users,
  Bell,
  LogOut,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unreadCount, notifications, markAllRead } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNotifs, setShowNotifs] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const navLinks = [
    { path: '/dashboard',          label: 'Dashboard',      Icon: LayoutDashboard },
    { path: '/events',             label: 'Events',         Icon: CalendarDays    },
    { path: '/events/my-events',   label: 'My Events',      Icon: BookMarked      },
    { path: '/buddy-requests',     label: 'Buddy Requests', Icon: Users           },
  ];

  return (
    <>
      <style>{`
        .nav-link-item {
          font-size: 0.875rem;
          font-weight: 500;
          color: rgba(248,248,255,0.4);
          padding: 0.4rem 0.75rem;
          border-radius: 8px;
          transition: all 0.2s;
          white-space: nowrap;
          letter-spacing: -0.01em;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }
        .nav-link-item:hover {
          color: rgba(248,248,255,0.8);
          background: rgba(255,255,255,0.05);
        }
        .nav-link-item.active {
          color: #F8F8FF;
          background: rgba(124,58,237,0.15);
          font-weight: 600;
        }
        .nav-link-item.active svg { color: #A78BFA; }
        .notif-panel {
          position: absolute;
          right: 0;
          top: calc(100% + 12px);
          width: 340px;
          background: rgba(15,15,26,0.98);
          border: 1px solid rgba(124,58,237,0.2);
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04);
          backdrop-filter: blur(20px);
          z-index: 200;
          animation: slideDown 0.2s ease forwards;
        }
        @keyframes slideDown {
          from { opacity:0; transform:translateY(-8px); }
          to { opacity:1; transform:translateY(0); }
        }
        .notif-item {
          padding: 0.9rem 1.1rem;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          transition: background 0.15s;
          cursor: pointer;
        }
        .notif-item:hover { background: rgba(255,255,255,0.03); }
        .notif-item:last-child { border-bottom: none; }
        .bell-btn {
          position: relative;
          width: 36px; height: 36px;
          border-radius: 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.2s;
          color: rgba(248,248,255,0.5);
        }
        .bell-btn:hover {
          background: rgba(124,58,237,0.1);
          border-color: rgba(124,58,237,0.3);
          color: #A78BFA;
        }
        .avatar-btn {
          width: 36px; height: 36px; border-radius: 10px;
          background: linear-gradient(135deg, #7C3AED, #EC4899);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 0.85rem; color: #fff;
          cursor: pointer; transition: all 0.2s;
          box-shadow: 0 4px 12px rgba(124,58,237,0.3);
          border: none;
        }
        .avatar-btn:hover {
          transform: scale(1.08);
          box-shadow: 0 6px 20px rgba(124,58,237,0.45);
        }
        .logout-btn {
          padding: 0.45rem 0.9rem;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          color: rgba(248,248,255,0.45);
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'Plus Jakarta Sans', sans-serif;
          display: flex; align-items: center; gap: 0.4rem;
        }
        .logout-btn:hover {
          background: rgba(239,68,68,0.08);
          border-color: rgba(239,68,68,0.2);
          color: #FCA5A5;
        }
        /* Logo icon mark */
        .logo-mark {
          width: 30px; height: 30px;
          background: linear-gradient(135deg, #7C3AED, #EC4899);
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 12px rgba(124,58,237,0.4);
          flex-shrink: 0;
        }
      `}</style>

      <nav style={{
        background: 'rgba(8,8,18,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        padding: '0 1.5rem',
      }}>
        {/* Top accent line */}
        <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:'linear-gradient(90deg,transparent,rgba(124,58,237,0.4),rgba(236,72,153,0.3),transparent)' }} />

        <div style={{ maxWidth:1140, margin:'0 auto', display:'flex', alignItems:'center', height:60, gap:'1rem' }}>

          {/* Logo */}
          <Link to="/dashboard" style={{ marginRight:'0.5rem', flexShrink:0, display:'flex', alignItems:'center', gap:'0.55rem' }}>
            <div className="logo-mark">
              {/* Link / connection SVG icon */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
              </svg>
            </div>
            <span style={{ fontSize:'1.3rem', fontWeight:800, letterSpacing:'-0.03em', color:'#F8F8FF' }}>
              Match<span style={{ background:'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>U</span>
            </span>
          </Link>

          {/* Nav links */}
          {user && (
            <div style={{ display:'flex', alignItems:'center', gap:'0.25rem', flex:1 }}>
              {navLinks.map(({ path, label, Icon }) => (
                <Link key={path} to={path}>
                  <div className={`nav-link-item ${isActive(path) ? 'active' : ''}`}>
                    <Icon size={14} strokeWidth={2} />
                    {label}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {user && (
            <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', marginLeft:'auto' }}>

              {/* Notification bell */}
              <div style={{ position:'relative' }}>
                <button
                  className="bell-btn"
                  onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs) markAllRead(); }}
                >
                  <Bell size={16} strokeWidth={2} />
                  {unreadCount > 0 && (
                    <span style={{
                      position:'absolute', top:-5, right:-5,
                      background:'linear-gradient(135deg,#EC4899,#7C3AED)',
                      color:'#fff', borderRadius:'99px',
                      fontSize:'0.6rem', padding:'1px 5px',
                      fontWeight:800, minWidth:16, textAlign:'center',
                      boxShadow:'0 2px 8px rgba(236,72,153,0.5)',
                    }}>{unreadCount}</span>
                  )}
                </button>

                {showNotifs && (
                  <div className="notif-panel">
                    <div style={{ padding:'1rem 1.1rem', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <span style={{ fontWeight:700, fontSize:'0.95rem' }}>Notifications</span>
                      {notifications.length > 0 && (
                        <span style={{ fontSize:'0.75rem', color:'rgba(248,248,255,0.3)', cursor:'pointer' }} onClick={markAllRead}>Mark all read</span>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <div style={{ padding:'2rem', textAlign:'center' }}>
                        <div style={{ display:'flex', justifyContent:'center', marginBottom:'0.75rem', opacity:0.3 }}>
                          <Bell size={32} strokeWidth={1.5} />
                        </div>
                        <p style={{ color:'rgba(248,248,255,0.3)', fontSize:'0.88rem' }}>No notifications yet</p>
                      </div>
                    ) : (
                      notifications.slice(0, 8).map((n, i) => (
                        <div key={i} className="notif-item">
                          <div style={{ display:'flex', gap:'0.6rem', alignItems:'flex-start' }}>
                            <div style={{ width:8, height:8, borderRadius:'50%', background: n.isRead ? 'rgba(255,255,255,0.15)' : '#7C3AED', flexShrink:0, marginTop:5 }} />
                            <div>
                              <p style={{ fontSize:'0.85rem', color: n.isRead ? 'rgba(248,248,255,0.45)' : 'rgba(248,248,255,0.85)', lineHeight:1.4, marginBottom:'0.2rem' }}>{n.message}</p>
                              <p style={{ fontSize:'0.72rem', color:'rgba(248,248,255,0.25)' }}>
                                {new Date(n.createdAt).toLocaleString('en-US', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Avatar → profile */}
              <Link to="/profile">
                <button className="avatar-btn">
                  {user.name?.charAt(0).toUpperCase()}
                </button>
              </Link>

              <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={13} strokeWidth={2} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
