import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  CalendarCheck,
  Sparkles,
  GraduationCap,
  Search,
  Handshake,
  UserCircle,
  ChevronRight,
  PartyPopper,
} from 'lucide-react';

const greetings = ['Hey', 'Welcome back', "What's up", 'Good to see you'];
const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];

function SkeletonCard() {
  return (
    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 18, padding: '1.25rem', animation: 'pulse 1.5s ease-in-out infinite' }}>
      <div style={{ height: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 6, width: '60%', marginBottom: 10 }} />
      <div style={{ height: 10, background: 'rgba(255,255,255,0.04)', borderRadius: 6, width: '80%', marginBottom: 8 }} />
      <div style={{ height: 10, background: 'rgba(255,255,255,0.04)', borderRadius: 6, width: '40%' }} />
    </div>
  );
}

// Mini calendar icon for event cards
function CalIcon({ color }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  );
}
function PinIcon({ color }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  );
}
function PeopleIcon({ color }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/me/events')
      .then(({ data }) => setMyEvents(data))
      .finally(() => setLoading(false));
  }, []);

  // Profile completion
  const profileFields = [
    !!user?.name,
    !!user?.email,
    (user?.interests?.length || 0) > 0,
    !!user?.faculty,
    !!user?.year,
    !!user?.bio,
  ];
  const completionPct = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);

  const categoryColors = {
    sports:      { color: '#10B981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.2)'  },
    music:       { color: '#EC4899', bg: 'rgba(236,72,153,0.1)',  border: 'rgba(236,72,153,0.2)'  },
    tech:        { color: '#06B6D4', bg: 'rgba(6,182,212,0.1)',   border: 'rgba(6,182,212,0.2)'   },
    art:         { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.2)'  },
    gaming:      { color: '#A78BFA', bg: 'rgba(124,58,237,0.1)',  border: 'rgba(124,58,237,0.2)'  },
    photography: { color: '#F87171', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.2)'   },
    food:        { color: '#FB923C', bg: 'rgba(251,146,60,0.1)',  border: 'rgba(251,146,60,0.2)'  },
    other:       { color: 'rgba(248,248,255,0.5)', bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)' },
  };

  const stats = [
    {
      Icon: CalendarCheck,
      label: 'Events Joined',
      value: loading ? '—' : myEvents.length,
      color: '#A78BFA',
      iconBg: 'rgba(124,58,237,0.15)',
      delay: '0s',
    },
    {
      Icon: Sparkles,
      label: 'Your Interests',
      value: user?.interests?.length || 0,
      color: '#EC4899',
      iconBg: 'rgba(236,72,153,0.15)',
      delay: '0.1s',
    },
    {
      Icon: GraduationCap,
      label: 'Academic Year',
      value: user?.year ? `Year ${user.year}` : '—',
      color: '#06B6D4',
      iconBg: 'rgba(6,182,212,0.15)',
      delay: '0.2s',
    },
  ];

  const quickActions = [
    { to: '/events',         Icon: Search,      label: 'Browse all events',  sub: "Discover what's happening" },
    { to: '/buddy-requests', Icon: Handshake,   label: 'Buddy requests',      sub: 'Check incoming requests'   },
    { to: '/profile',        Icon: UserCircle,  label: 'Update interests',    sub: 'Improve your matches'      },
  ];

  return (
    <div className="page" style={{ paddingTop: '2.5rem' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        @keyframes bar-grow{from{width:0;}to{width:var(--target-width);}}
        .stat-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px;
          padding: 1.5rem;
          transition: all 0.25s;
          animation: fadeUp 0.5s ease both;
        }
        .stat-card:hover {
          border-color: rgba(124,58,237,0.25);
          transform: translateY(-3px);
          background: rgba(124,58,237,0.04);
        }
        .event-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 18px;
          padding: 1.25rem;
          cursor: pointer;
          transition: all 0.25s;
          animation: fadeUp 0.4s ease both;
          text-decoration: none;
          display: block;
        }
        .event-card:hover {
          border-color: rgba(124,58,237,0.25);
          transform: translateY(-3px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        .quick-action {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.02);
          cursor: pointer;
          transition: all 0.2s;
          text-decoration: none;
          color: rgba(248,248,255,0.7);
        }
        .quick-action:hover {
          background: rgba(124,58,237,0.08);
          border-color: rgba(124,58,237,0.25);
          color: #F8F8FF;
          transform: translateX(4px);
        }
        .quick-action:hover .qa-icon { background: rgba(124,58,237,0.25); }
        .qa-icon {
          width: 36px; height: 36px;
          border-radius: 10px;
          background: rgba(255,255,255,0.05);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: background 0.2s;
        }
      `}</style>

      {/* Hero greeting */}
      <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 28, padding: '1.75rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', position: 'relative', overflow: 'hidden', flexWrap: 'wrap', gap: '1rem', animation: 'fadeUp 0.5s ease forwards' }}>
        <div style={{ position: 'absolute', top: -60, right: 80, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(124,58,237,0.15) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -40, right: 0, width: 150, height: 150, borderRadius: '50%', background: 'radial-gradient(circle,rgba(236,72,153,0.1) 0%,transparent 70%)', pointerEvents: 'none' }} />
        {/* decorative waveform lines */}
        <div style={{ position:'absolute', right:200, top:'50%', transform:'translateY(-50%)', display:'flex', alignItems:'center', gap:3, opacity:0.07, pointerEvents:'none' }}>
          {[18,28,14,36,22,30,12,26,20,32,16,24].map((h,i)=>(
            <div key={i} style={{ width:3, height:h, borderRadius:99, background:'#A78BFA' }} />
          ))}
        </div>
        <div>
          <p style={{ fontSize: '0.85rem', color: 'rgba(248,248,255,0.35)', fontWeight: 500, marginBottom: '0.25rem' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            {randomGreeting},{' '}
            <span style={{ background: 'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {user?.name?.split(' ')[0]}
            </span>
          </h1>
          <p style={{ color: 'rgba(248,248,255,0.4)', marginTop: '0.4rem', fontSize: '0.95rem' }}>
            Find your campus event buddy today
          </p>
        </div>
        <Link to="/events">
          <button className="btn btn-glow">Browse Events →</button>
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {stats.map(({ Icon, label, value, color, iconBg, delay }) => (
          <div key={label} className="stat-card" style={{ animationDelay: delay }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.9rem', color }}>
              <Icon size={20} strokeWidth={1.75} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color, letterSpacing: '-0.03em', lineHeight: 1, marginBottom: '0.4rem' }}>{value}</div>
            <div style={{ fontSize: '0.82rem', color: 'rgba(248,248,255,0.35)', fontWeight: 500 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Profile completion bar */}
      {completionPct < 100 && (
        <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: 16, padding: '1rem 1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', animation: 'fadeUp 0.5s 0.3s ease both' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 600, color: '#A78BFA' }}>Profile completion</span>
              <span style={{ color: '#A78BFA', fontWeight: 700 }}>{completionPct}%</span>
            </div>
            <div style={{ height: 6, background: 'rgba(124,58,237,0.15)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${completionPct}%`, background: 'linear-gradient(90deg,#7C3AED,#EC4899)', borderRadius: 99, transition: 'width 1s cubic-bezier(0.34,1.56,0.64,1)' }} />
            </div>
          </div>
          <Link to="/profile">
            <button className="btn btn-outline btn-sm">Complete Profile →</button>
          </Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1.5rem', alignItems: 'start' }}>

        {/* Events */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em' }}>My Upcoming Events</h2>
            <Link to="/events" style={{ fontSize: '0.82rem', color: '#A78BFA', fontWeight: 600 }}>See all →</Link>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : myEvents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: 'rgba(248,248,255,0.15)' }}>
                <PartyPopper size={44} strokeWidth={1.25} />
              </div>
              <p style={{ color: 'rgba(248,248,255,0.35)', marginBottom: '1.25rem', fontSize: '0.95rem' }}>No events joined yet</p>
              <Link to="/events"><button className="btn btn-primary">Discover Events</button></Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {myEvents.map((event, i) => {
                const cat = categoryColors[event.category] || categoryColors.other;
                return (
                  <Link to={`/events/${event._id}`} key={event._id} className="event-card" style={{ animationDelay: `${i * 0.08}s` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: 4, height: 48, borderRadius: 99, background: cat.color, flexShrink: 0, boxShadow: `0 0 12px ${cat.color}50` }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#F8F8FF', letterSpacing: '-0.01em' }}>{event.title}</span>
                          <span style={{ fontSize: '0.72rem', padding: '0.18rem 0.6rem', borderRadius: 99, background: cat.bg, color: cat.color, border: `1px solid ${cat.border}`, fontWeight: 600, flexShrink: 0 }}>{event.category?.charAt(0).toUpperCase() + event.category?.slice(1)}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'rgba(248,248,255,0.35)', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span style={{ display:'flex', alignItems:'center', gap:4 }}><CalIcon color="currentColor" /> {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          <span style={{ display:'flex', alignItems:'center', gap:4 }}><PinIcon color="currentColor" /> {event.location}</span>
                          <span style={{ display:'flex', alignItems:'center', gap:4 }}><PeopleIcon color="currentColor" /> {event.participants?.length || 0} participants</span>
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: 'rgba(248,248,255,0.2)', flexShrink: 0 }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
            {quickActions.map(({ to, Icon, label, sub }) => (
              <Link key={to} to={to} className="quick-action">
                <div className="qa-icon">
                  <Icon size={17} strokeWidth={1.75} style={{ color: '#A78BFA' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(248,248,255,0.3)', marginTop: '0.1rem' }}>{sub}</div>
                </div>
                <ChevronRight size={14} style={{ marginLeft: 'auto', color: 'rgba(248,248,255,0.2)' }} />
              </Link>
            ))}
          </div>

          {user?.interests?.length > 0 && (
            <div style={{ padding: '1.25rem', background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 18 }}>
              <p style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.35)', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '0.75rem' }}>YOUR INTERESTS</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {user.interests.map(i => (
                  <span key={i} style={{ padding: '0.25rem 0.65rem', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 99, fontSize: '0.75rem', color: '#A78BFA', fontWeight: 600, textTransform: 'capitalize' }}>{i}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
