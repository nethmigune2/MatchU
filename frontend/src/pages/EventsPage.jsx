import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('upcoming');
  const [showJoinedOnly, setShowJoinedOnly] = useState(false);

  useEffect(() => {
    api.get('/events')
      .then(({ data }) => setEvents(data))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['all', ...new Set(events.map(e => e.category).filter(Boolean))];

  const filtered = useMemo(() => {
    let result = [...events];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e =>
        e.title?.toLowerCase().includes(q) ||
        e.location?.toLowerCase().includes(q) ||
        e.description?.toLowerCase().includes(q) ||
        e.category?.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'all') result = result.filter(e => e.category === categoryFilter);
    if (showJoinedOnly) result = result.filter(e => e.participants?.some(p => (p._id || p) === user?._id));
    if (sortBy === 'upcoming') result = result.filter(e => new Date(e.date) >= new Date()).sort((a, b) => new Date(a.date) - new Date(b.date));
    else if (sortBy === 'newest') result = result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sortBy === 'popular') result = result.sort((a, b) => (b.participants?.length || 0) - (a.participants?.length || 0));
    else result = result.sort((a, b) => new Date(a.date) - new Date(b.date));
    return result;
  }, [events, search, categoryFilter, sortBy, showJoinedOnly, user]);

  const categoryConfig = {
    sports: { color: '#10B981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', emoji: '🏀' },
    music: { color: '#EC4899', bg: 'rgba(236,72,153,0.12)', border: 'rgba(236,72,153,0.25)', emoji: '🎵' },
    tech: { color: '#06B6D4', bg: 'rgba(6,182,212,0.12)', border: 'rgba(6,182,212,0.25)', emoji: '💻' },
    art: { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)', emoji: '🎨' },
    gaming: { color: '#A78BFA', bg: 'rgba(124,58,237,0.12)', border: 'rgba(124,58,237,0.25)', emoji: '🎮' },
    photography: { color: '#F87171', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.25)', emoji: '📸' },
    food: { color: '#FB923C', bg: 'rgba(251,146,60,0.12)', border: 'rgba(251,146,60,0.25)', emoji: '🍜' },
    other: { color: 'rgba(248,248,255,0.5)', bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)', emoji: '✨' },
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((d - now) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff > 0 && diff < 7) return `In ${diff} days`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="page fade-up">
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        .search-wrap{position:relative;margin-bottom:1rem;}
        .search-input{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:14px;color:#F8F8FF;padding:0.85rem 1rem 0.85rem 2.75rem;font-size:0.95rem;outline:none;transition:all 0.2s;font-family:inherit;box-sizing:border-box;}
        .search-input:focus{border-color:#7C3AED;background:rgba(124,58,237,0.08);box-shadow:0 0 0 3px rgba(124,58,237,0.12);}
        .search-input::placeholder{color:rgba(248,248,255,0.25);}
        .cat-pill{padding:0.35rem 0.9rem;border-radius:99px;font-size:0.8rem;font-weight:600;border:1px solid;cursor:pointer;transition:all 0.15s;font-family:inherit;white-space:nowrap;display:flex;align-items:center;gap:0.3rem;}
        .filter-select{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:10px;color:rgba(248,248,255,0.7);padding:0.6rem 0.9rem;font-size:0.85rem;outline:none;cursor:pointer;font-family:inherit;}
        .toggle-btn{padding:0.5rem 1rem;border-radius:10px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.04);color:rgba(248,248,255,0.5);font-size:0.82rem;font-weight:600;cursor:pointer;transition:all 0.2s;font-family:inherit;}
        .toggle-btn.active{background:rgba(124,58,237,0.15);border-color:rgba(124,58,237,0.4);color:#A78BFA;}
        .event-card{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.07);border-radius:22px;overflow:hidden;cursor:pointer;transition:all 0.25s;text-decoration:none;display:block;animation:fadeUp 0.4s ease both;}
        .event-card:hover{border-color:rgba(124,58,237,0.3);transform:translateY(-5px);box-shadow:0 16px 48px rgba(0,0,0,0.5);}
        .join-badge{padding:0.2rem 0.65rem;border-radius:99px;font-size:0.72rem;font-weight:600;background:rgba(16,185,129,0.12);color:#10B981;border:1px solid rgba(16,185,129,0.25);}
        .full-badge{padding:0.2rem 0.65rem;border-radius:99px;font-size:0.72rem;font-weight:600;background:rgba(239,68,68,0.12);color:#EF4444;border:1px solid rgba(239,68,68,0.25);}
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.2rem' }}>Campus Events</h1>
          <p style={{ color: 'rgba(248,248,255,0.4)', fontSize: '0.88rem' }}>{filtered.length} event{filtered.length !== 1 ? 's' : ''} found</p>
        </div>
        <Link to="/events/create"><button className="btn btn-primary">+ Create Event</button></Link>
      </div>

      {/* Search */}
      <div className="search-wrap">
        <svg style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(248,248,255,0.3)', pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input className="search-input" type="text" placeholder="Search by title, location or category..." value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(248,248,255,0.4)', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', flex: 1 }}>
          {categories.map(cat => {
            const c = categoryConfig[cat];
            const isActive = categoryFilter === cat;
            return (
              <button key={cat} className="cat-pill" onClick={() => setCategoryFilter(cat)} style={{ borderColor: isActive ? (c?.color || '#7C3AED') : 'rgba(255,255,255,0.1)', background: isActive ? (c?.bg || 'rgba(124,58,237,0.12)') : 'transparent', color: isActive ? (c?.color || '#A78BFA') : 'rgba(248,248,255,0.4)', textTransform: 'capitalize' }}>
                {c?.emoji && cat !== 'all' && <span>{c.emoji}</span>}
                {cat}
              </button>
            );
          })}
        </div>
        <select className="filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="upcoming">Upcoming first</option>
          <option value="all">All events</option>
          <option value="newest">Newest first</option>
          <option value="popular">Most popular</option>
        </select>
        <button className={`toggle-btn ${showJoinedOnly ? 'active' : ''}`} onClick={() => setShowJoinedOnly(!showJoinedOnly)}>
          {showJoinedOnly ? '✓ ' : ''}My events
        </button>
      </div>

      {/* Events grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1.25rem' }}>
          {[1,2,3,4,5,6].map(i => <div key={i} style={{ height: 260, borderRadius: 22, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', animation: 'pulse 1.5s ease-in-out infinite' }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🔍</div>
          <p style={{ color: 'rgba(248,248,255,0.35)', marginBottom: '1rem' }}>No events found{search ? ` for "${search}"` : ''}</p>
          <button onClick={() => { setSearch(''); setCategoryFilter('all'); setSortBy('upcoming'); setShowJoinedOnly(false); }} className="btn btn-outline btn-sm">Clear filters</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1.25rem' }}>
          {filtered.map((event, i) => {
            const isJoined = event.participants?.some(p => (p._id || p) === user?._id);
            const isPast = new Date(event.date) < new Date();
            const cat = categoryConfig[event.category] || categoryConfig.other;
            const participants = event.participants || [];
            const isFull = participants.length >= event.maxParticipants;
            const capacityPct = Math.min((participants.length / event.maxParticipants) * 100, 100);
            const daysUntil = Math.floor((new Date(event.date) - new Date()) / (1000 * 60 * 60 * 24));

            return (
              <Link to={`/events/${event._id}`} key={event._id} className="event-card" style={{ animationDelay: `${i * 0.05}s`, opacity: isPast ? 0.6 : 1 }}>
                {/* Top color bar */}
                <div style={{ height: 4, background: `linear-gradient(90deg,${cat.color},${cat.color}60)` }} />

                <div style={{ padding: '1.25rem' }}>
                  {/* Top row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.85rem' }}>
                    <span style={{ fontSize: '0.78rem', padding: '0.25rem 0.7rem', borderRadius: 99, background: cat.bg, color: cat.color, border: `1px solid ${cat.border}`, fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      {cat.emoji} {event.category}
                    </span>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      {isJoined && <span className="join-badge">✓ Joined</span>}
                      {isFull && !isPast && <span className="full-badge">FULL</span>}
                      {isPast && <span style={{ fontSize: '0.72rem', color: 'rgba(248,248,255,0.3)' }}>Past</span>}
                      {!isPast && !isFull && daysUntil <= 3 && daysUntil >= 0 && <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.65rem', borderRadius: 99, background: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.25)', fontWeight: 600 }}>Soon!</span>}
                    </div>
                  </div>

                  {/* Title */}
                  <h3 style={{ fontWeight: 800, fontSize: '1.05rem', marginBottom: '0.5rem', color: '#F8F8FF', letterSpacing: '-0.02em', lineHeight: 1.3 }}>{event.title}</h3>

                  {/* Description */}
                  <p style={{ fontSize: '0.82rem', color: 'rgba(248,248,255,0.4)', marginBottom: '1rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {event.description || 'No description provided.'}
                  </p>

                  {/* Meta */}
                  <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: 'rgba(248,248,255,0.4)', marginBottom: '1rem', flexWrap: 'wrap' }}>
                    <span style={{ color: !isPast && daysUntil <= 3 ? '#F59E0B' : 'inherit' }}>📅 {formatDate(event.date)}</span>
                    <span>📍 {event.location}</span>
                  </div>

                  {/* Participant faces + capacity */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ display: 'flex' }}>
                        {participants.slice(0, 5).map((p, idx) => (
                          <div key={idx} style={{ width: 24, height: 24, borderRadius: '50%', background: `hsl(${(idx * 70 + 200) % 360},60%,50%)`, border: '2px solid #080812', marginLeft: idx > 0 ? -8 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 700, color: '#fff', zIndex: 5 - idx, overflow: 'hidden' }}>
                            {typeof p === 'object' && p.profilePhoto ? (
                              <img src={p.profilePhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              (typeof p === 'object' ? p.name?.charAt(0) : '?') || '?'
                            )}
                          </div>
                        ))}
                        {participants.length > 5 && (
                          <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '2px solid #080812', marginLeft: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.55rem', color: 'rgba(248,248,255,0.5)' }}>+{participants.length - 5}</div>
                        )}
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.4)' }}>{participants.length} going</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: isFull ? '#EF4444' : 'rgba(248,248,255,0.3)' }}>{participants.length}/{event.maxParticipants}</span>
                  </div>

                  {/* Capacity bar */}
                  <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 99, marginTop: '0.5rem', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${capacityPct}%`, background: isFull ? '#EF4444' : cat.color, borderRadius: 99, transition: 'width 0.5s' }} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
