import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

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
    sports: { color: '#10B981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' },
    music: { color: '#EC4899', bg: 'rgba(236,72,153,0.1)', border: 'rgba(236,72,153,0.2)' },
    tech: { color: '#06B6D4', bg: 'rgba(6,182,212,0.1)', border: 'rgba(6,182,212,0.2)' },
    art: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
    gaming: { color: '#A78BFA', bg: 'rgba(124,58,237,0.1)', border: 'rgba(124,58,237,0.2)' },
    photography: { color: '#F87171', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' },
    food: { color: '#FB923C', bg: 'rgba(251,146,60,0.1)', border: 'rgba(251,146,60,0.2)' },
    other: { color: 'rgba(248,248,255,0.5)', bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)' },
  };

  return (
    <div className="page" style={{ paddingTop: '2.5rem' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        @keyframes bar-grow{from{width:0;}to{width:var(--target-width);}}
        .stat-card { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:20px; padding:1.5rem; transition:all 0.25s; animation:fadeUp 0.5s ease both; }
        .stat-card:hover { border-color:rgba(124,58,237,0.25); transform:translateY(-3px); background:rgba(124,58,237,0.04); }
        .event-card { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-radius:18px; padding:1.25rem; cursor:pointer; transition:all 0.25s; animation:fadeUp 0.4s ease both; text-decoration:none; display:block; }
        .event-card:hover { border-color:rgba(124,58,237,0.25); transform:translateY(-3px); box-shadow:0 8px 30px rgba(0,0,0,0.3); }
        .quick-action { display:flex; align-items:center; gap:0.75rem; padding:1rem 1.25rem; border-radius:14px; border:1px solid rgba(255,255,255,0.07); background:rgba(255,255,255,0.02); cursor:pointer; transition:all 0.2s; text-decoration:none; color:rgba(248,248,255,0.7); }
        .quick-action:hover { background:rgba(124,58,237,0.08); border-color:rgba(124,58,237,0.25); color:#F8F8FF; transform:translateX(4px); }
      `}</style>

      {/* Hero greeting */}
      <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 28, padding: '1.75rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', position: 'relative', overflow: 'hidden', flexWrap: 'wrap', gap: '1rem', animation: 'fadeUp 0.5s ease forwards' }}>
        <div style={{ position: 'absolute', top: -60, right: 80, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(124,58,237,0.15) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -40, right: 0, width: 150, height: 150, borderRadius: '50%', background: 'radial-gradient(circle,rgba(236,72,153,0.1) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div>
          <p style={{ fontSize: '0.85rem', color: 'rgba(248,248,255,0.35)', fontWeight: 500, marginBottom: '0.25rem' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            {randomGreeting},{' '}
            <span style={{ background: 'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {user?.name?.split(' ')[0]}
            </span> 👋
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
        {[
          { icon: '🎉', label: 'Events Joined', value: loading ? '—' : myEvents.length, color: '#A78BFA', delay: '0s' },
          { icon: '✨', label: 'Your Interests', value: user?.interests?.length || 0, color: '#EC4899', delay: '0.1s' },
          { icon: '🎓', label: 'Academic Year', value: user?.year ? `Year ${user.year}` : '—', color: '#06B6D4', delay: '0.2s' },
        ].map(({ icon, label, value, color, delay }) => (
          <div key={label} className="stat-card" style={{ animationDelay: delay }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>{icon}</div>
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
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🎪</div>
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
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'rgba(248,248,255,0.35)', flexWrap: 'wrap' }}>
                          <span>📅 {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          <span>📍 {event.location}</span>
                          <span>👥 {event.participants?.length || 0} participants</span>
                        </div>
                      </div>
                      <div style={{ color: 'rgba(248,248,255,0.2)', fontSize: '1.2rem', flexShrink: 0 }}>›</div>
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
            {[
              { to: '/events', icon: '🔍', label: 'Browse all events', sub: "Discover what's happening" },
              { to: '/buddy-requests', icon: '🤝', label: 'Buddy requests', sub: 'Check incoming requests' },
              { to: '/profile', icon: '✨', label: 'Update interests', sub: 'Improve your matches' },
            ].map(({ to, icon, label, sub }) => (
              <Link key={to} to={to} className="quick-action">
                <span style={{ fontSize: '1.2rem' }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(248,248,255,0.3)', marginTop: '0.1rem' }}>{sub}</div>
                </div>
                <div style={{ marginLeft: 'auto', color: 'rgba(248,248,255,0.2)' }}>›</div>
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
