import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  CalendarCheck, Sparkles, GraduationCap,
  Search, Handshake, UserCircle, ChevronRight, PartyPopper,
} from 'lucide-react';

const greetings = ['Hey', 'Welcome back', "What's up", 'Good to see you'];
const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

function SkeletonCard() {
  return (
    <div style={{ background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', borderRadius: 18, padding: '1.25rem', animation: 'pulse 1.5s ease-in-out infinite' }}>
      <div style={{ height: 12, background: 'var(--bg-glass-hover)', borderRadius: 6, width: '60%', marginBottom: 10 }} />
      <div style={{ height: 10, background: 'var(--bg-glass)', borderRadius: 6, width: '80%', marginBottom: 8 }} />
      <div style={{ height: 10, background: 'var(--bg-glass)', borderRadius: 6, width: '40%' }} />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [myEvents, setMyEvents] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsEventId, setSuggestionsEventId] = useState(null);
  const [activities, setActivities] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [eventsRes, notifsRes, recRes] = await Promise.all([
          api.get('/users/me/events'),
          api.get('/notifications'),
          api.get('/events/recommended').catch(() => ({ data: [] })),
        ]);
        setMyEvents(eventsRes.data);
        setRecommended(recRes.data.slice(0, 3));

        const acts = notifsRes.data.slice(0, 5).map(n => ({
          id: n._id,
          message: n.message,
          time: n.createdAt,
          type: n.type,
          isRead: n.isRead,
        }));
        setActivities(acts);

        if (eventsRes.data.length > 0) {
          const firstEventId = eventsRes.data[0]._id;
          setSuggestionsEventId(firstEventId);
          try {
            const sugRes = await api.get(`/buddy/suggestions/${firstEventId}`);
            setSuggestions(sugRes.data.slice(0, 3));
          } catch {}
        }
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Profile completion
  const profileFields = [!!user?.name, !!user?.email, (user?.interests?.length || 0) > 0, !!user?.faculty, !!user?.year, !!user?.bio, !!user?.profilePhoto];
  const completionPct = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);

  const categoryColors = {
    sports: { color: '#10B981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' },
    music: { color: '#EC4899', bg: 'rgba(236,72,153,0.1)', border: 'rgba(236,72,153,0.2)' },
    tech: { color: '#06B6D4', bg: 'rgba(6,182,212,0.1)', border: 'rgba(6,182,212,0.2)' },
    art: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
    gaming: { color: '#A78BFA', bg: 'rgba(124,58,237,0.1)', border: 'rgba(124,58,237,0.2)' },
    photography: { color: '#F87171', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' },
    food: { color: '#FB923C', bg: 'rgba(251,146,60,0.1)', border: 'rgba(251,146,60,0.2)' },
    other: { color: 'var(--text-2)', bg: 'var(--bg-glass-hover)', border: 'rgba(255,255,255,0.1)' },
  };

  const getActivityColor = (type) => {
    if (type?.includes('accepted')) return { color: '#10B981', bg: 'rgba(16,185,129,0.1)', label: 'Buddy!' };
    if (type?.includes('received')) return { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', label: 'Request' };
    if (type?.includes('rejected')) return { color: '#EF4444', bg: 'rgba(239,68,68,0.1)', label: 'Declined' };
    return { color: '#A78BFA', bg: 'rgba(124,58,237,0.1)', label: 'Update' };
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getMatchColor = (pct) => {
    if (pct >= 70) return '#10B981';
    if (pct >= 40) return '#06B6D4';
    return '#A78BFA';
  };

  const stats = [
    { Icon: CalendarCheck, label: 'Events Joined', value: loading ? '—' : myEvents.length, color: '#A78BFA', iconBg: 'rgba(124,58,237,0.15)', delay: '0s' },
    { Icon: Sparkles, label: 'Your Interests', value: user?.interests?.length || 0, color: '#EC4899', iconBg: 'rgba(236,72,153,0.15)', delay: '0.1s' },
    { Icon: GraduationCap, label: 'Academic Year', value: user?.year ? `Year ${user.year}` : '—', color: '#06B6D4', iconBg: 'rgba(6,182,212,0.15)', delay: '0.2s' },
  ];

  const quickActions = [
    { to: '/events', Icon: Search, label: 'Browse all events', sub: "Discover what's happening" },
    { to: '/buddy-requests', Icon: Handshake, label: 'Buddy requests', sub: 'Check incoming requests' },
    { to: '/profile', Icon: UserCircle, label: 'Update interests', sub: 'Improve your matches' },
  ];

  return (
    <div className="page" style={{ paddingTop: '2.5rem' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        @keyframes livePing{0%{transform:scale(1);opacity:1;}75%,100%{transform:scale(2.5);opacity:0;}}
        .stat-card{background:var(--bg-glass);border:1px solid var(--border);border-radius:20px;padding:1.5rem;transition:all 0.25s;animation:fadeUp 0.5s ease both;}
        .stat-card:hover{border-color:rgba(124,58,237,0.25);transform:translateY(-3px);background:rgba(124,58,237,0.04);}
        .event-card{background:var(--bg-glass);border:1px solid var(--bg-glass-hover);border-radius:18px;padding:1.25rem;cursor:pointer;transition:all 0.25s;animation:fadeUp 0.4s ease both;text-decoration:none;display:block;}
        .event-card:hover{border-color:rgba(124,58,237,0.25);transform:translateY(-3px);box-shadow:0 8px 30px rgba(0,0,0,0.3);}
        .activity-item{display:flex;align-items:center;gap:0.75rem;padding:0.75rem;border-radius:12px;transition:background 0.15s;}
        .activity-item:hover{background:var(--bg-glass);}
        .quick-action{display:flex;align-items:center;gap:0.75rem;padding:1rem 1.25rem;border-radius:14px;border:1px solid var(--border);background:var(--bg-glass);cursor:pointer;transition:all 0.2s;text-decoration:none;color:var(--text-2);}
        .quick-action:hover{background:rgba(124,58,237,0.08);border-color:rgba(124,58,237,0.25);color:var(--text);transform:translateX(4px);}
        .quick-action:hover .qa-icon{background:rgba(124,58,237,0.25);}
        .qa-icon{width:36px;height:36px;border-radius:10px;background:var(--bg-glass-hover);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background 0.2s;}
        .suggestion-card{background:var(--bg-glass);border:1px solid var(--border);border-radius:16px;padding:1rem;transition:all 0.2s;}
        .suggestion-card:hover{border-color:rgba(124,58,237,0.25);transform:translateY(-2px);}
        .send-btn{width:100%;padding:0.5rem;border-radius:8px;border:none;background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff;font-size:0.78rem;font-weight:700;cursor:pointer;font-family:inherit;transition:all 0.2s;}
        .send-btn:hover{opacity:0.9;}
      `}</style>

      {/* Hero */}
      <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 28, padding: '1.75rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', position: 'relative', overflow: 'hidden', flexWrap: 'wrap', gap: '1rem', animation: 'fadeUp 0.5s ease forwards' }}>
        <div style={{ position: 'absolute', top: -60, right: 80, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(124,58,237,0.15) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', right: 200, top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: 3, opacity: 0.07, pointerEvents: 'none' }}>
          {[18, 28, 14, 36, 22, 30, 12, 26, 20, 32, 16, 24].map((h, i) => (
            <div key={i} style={{ width: 3, height: h, borderRadius: 99, background: '#A78BFA' }} />
          ))}
        </div>
        <div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-3)', fontWeight: 500, marginBottom: '0.25rem' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            {randomGreeting},{' '}
            <span style={{ background: 'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {user?.name?.split(' ')[0]}
            </span> 👋
          </h1>
          <p style={{ color: 'var(--text-3)', marginTop: '0.4rem', fontSize: '0.95rem' }}>Find your campus event buddy today</p>
        </div>
        <Link to="/events"><button className="btn btn-glow">Browse Events →</button></Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {stats.map(({ Icon, label, value, color, iconBg, delay }) => (
          <div key={label} className="stat-card" style={{ animationDelay: delay }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.9rem', color }}>
              <Icon size={20} strokeWidth={1.75} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color, letterSpacing: '-0.03em', lineHeight: 1, marginBottom: '0.4rem' }}>{value}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', fontWeight: 500 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Profile completion */}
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
          <Link to="/profile"><button className="btn btn-outline btn-sm">Complete Profile →</button></Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem', alignItems: 'start' }}>
        <div>

          {/* ── ACTIVITY FEED ── */}
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Recent Activity</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <div style={{ position: 'relative', width: 8, height: 8 }}>
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#10B981', animation: 'livePing 2s cubic-bezier(0,0,0.2,1) infinite' }} />
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#10B981' }} />
                </div>
                <span style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 600 }}>Live</span>
              </div>
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[1, 2, 3].map(i => <div key={i} style={{ height: 52, borderRadius: 12, background: 'var(--bg-glass)', animation: 'pulse 1.5s ease-in-out infinite' }} />)}
              </div>
            ) : activities.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', borderRadius: 16 }}>
                <div style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>📭</div>
                <p style={{ color: 'var(--text-3)', fontSize: '0.88rem' }}>No activity yet — join an event to get started!</p>
              </div>
            ) : (
              <div style={{ background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', borderRadius: 18, overflow: 'hidden' }}>
                {activities.map((act, i) => {
                  const { color, bg, label } = getActivityColor(act.type);
                  const initial = act.message?.charAt(0)?.toUpperCase() || '?';
                  return (
                    <div key={act.id} className="activity-item" style={{ borderBottom: i < activities.length - 1 ? '1px solid var(--bg-glass)' : 'none' }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color, flexShrink: 0 }}>
                        {initial}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '0.85rem', color: act.isRead ? 'var(--text-2)' : 'var(--text)', lineHeight: 1.4, marginBottom: '0.15rem' }}>{act.message}</p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>{formatTime(act.time)}</p>
                      </div>
                      <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 99, background: bg, color, fontWeight: 600, flexShrink: 0 }}>{label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── MY EVENTS ── */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em' }}>My Upcoming Events</h2>
              <Link to="/events" style={{ fontSize: '0.82rem', color: '#A78BFA', fontWeight: 600 }}>See all →</Link>
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <SkeletonCard /><SkeletonCard />
              </div>
            ) : myEvents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', borderRadius: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: 'var(--text-3)' }}>
                  <PartyPopper size={44} strokeWidth={1.25} />
                </div>
                <p style={{ color: 'var(--text-3)', marginBottom: '1.25rem', fontSize: '0.95rem' }}>No events joined yet</p>
                <Link to="/events"><button className="btn btn-primary">Discover Events</button></Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {myEvents.map((event, i) => {
                  const cat = categoryColors[event.category] || categoryColors.other;
                  const participants = event.participants || [];
                  return (
                    <Link to={`/events/${event._id}`} key={event._id} className="event-card" style={{ animationDelay: `${i * 0.08}s` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: 4, height: 48, borderRadius: 99, background: cat.color, flexShrink: 0, boxShadow: `0 0 12px ${cat.color}50` }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.01em' }}>{event.title}</span>
                            <span style={{ fontSize: '0.72rem', padding: '0.18rem 0.6rem', borderRadius: 99, background: cat.bg, color: cat.color, border: `1px solid ${cat.border}`, fontWeight: 600, flexShrink: 0 }}>{cap(event.category)}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem', color: 'var(--text-3)', flexWrap: 'wrap', alignItems: 'center' }}>
                            <span>📅 {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            <span>📍 {event.location}</span>
                            {/* Stacked avatar circles */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                              <div style={{ display: 'flex' }}>
                                {participants.slice(0, 4).map((p, idx) => (
                                  <div key={idx} style={{ width: 18, height: 18, borderRadius: '50%', background: `hsl(${idx * 60 + 200},60%,50%)`, border: '2px solid #080812', marginLeft: idx > 0 ? -6 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.55rem', fontWeight: 700, color: '#fff', zIndex: 4 - idx }}>
                                    {typeof p === 'object' ? p.name?.charAt(0) : '?'}
                                  </div>
                                ))}
                                {participants.length > 4 && (
                                  <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '2px solid #080812', marginLeft: -6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.5rem', color: 'var(--text-2)' }}>+{participants.length - 4}</div>
                                )}
                              </div>
                              <span>{participants.length} going</span>
                            </div>
                          </div>
                        </div>
                        <ChevronRight size={16} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div>
          {/* ── PEOPLE LIKE YOU ── */}
          {suggestions.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '1rem' }}>People like you</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {suggestions.map(({ user: s, sharedInterests, matchPercent }) => {
                  const pct = matchPercent || 0;
                  const matchColor = getMatchColor(pct);
                  return (
                    <div key={s._id} className="suggestion-card">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem' }}>
                        {s.profilePhoto ? (
                          <img src={s.profilePhoto} alt={s.name} style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                        ) : (
                          <div style={{ width: 38, height: 38, borderRadius: 10, background: `hsl(${s._id.charCodeAt(0) * 7 % 360},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.95rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                            {s.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{s.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                            {s.faculty || 'SLIIT'}{s.year ? ` · Year ${s.year}` : ''}
                          </div>
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: 800, color: matchColor }}>{pct}%</div>
                      </div>
                      {/* Match bar */}
                      <div style={{ height: 4, background: 'var(--bg-glass-hover)', borderRadius: 99, overflow: 'hidden', marginBottom: '0.6rem' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: matchColor, borderRadius: 99, transition: 'width 0.8s cubic-bezier(0.34,1.56,0.64,1)' }} />
                      </div>
                      {/* Shared interests */}
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                        {sharedInterests.map(i => (
                          <span key={i} style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: 99, background: `${matchColor}15`, border: `1px solid ${matchColor}30`, color: matchColor, fontWeight: 600 }}>✓ {i}</span>
                        ))}
                      </div>
                      <Link to={suggestionsEventId ? `/events/${suggestionsEventId}` : '/events'}>
                        <button className="send-btn">View Shared Event →</button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── QUICK ACTIONS ── */}
          <div>
            {/* ── RECOMMENDED FOR YOU ── */}
            {recommended.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '1rem' }}>Recommended for you</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {recommended.map(event => {
                    const cat = categoryColors[event.category] || categoryColors.other;
                    return (
                      <Link key={event._id} to={`/events/${event._id}`} style={{ display: 'block', padding: '0.9rem 1rem', background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 14, textDecoration: 'none', transition: 'all 0.2s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = cat.color + '50'; e.currentTarget.style.background = cat.bg; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-glass)'; }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                          <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.title}</span>
                          <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: 99, background: cat.bg, color: cat.color, border: `1px solid ${cat.border}`, fontWeight: 600, flexShrink: 0 }}>{cap(event.category)}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', paddingLeft: '1.1rem' }}>
                          📅 {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · 👥 {event.participants?.length || 0} going
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>Quick Actions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
              {quickActions.map(({ to, Icon, label, sub }) => (
                <Link key={to} to={to} className="quick-action">
                  <div className="qa-icon"><Icon size={17} strokeWidth={1.75} style={{ color: '#A78BFA' }} /></div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '0.1rem' }}>{sub}</div>
                  </div>
                  <ChevronRight size={14} style={{ marginLeft: 'auto', color: 'var(--text-3)' }} />
                </Link>
              ))}
            </div>

            {user?.interests?.length > 0 && (
              <div style={{ padding: '1.25rem', background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 18 }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-3)', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '0.75rem' }}>YOUR INTERESTS</p>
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
    </div>
  );
}

