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

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e =>
        e.title?.toLowerCase().includes(q) ||
        e.location?.toLowerCase().includes(q) ||
        e.description?.toLowerCase().includes(q) ||
        e.category?.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter(e => e.category === categoryFilter);
    }

    // Joined only
    if (showJoinedOnly) {
      result = result.filter(e => e.participants?.some(p => p._id === user?._id));
    }

    // Sort
    if (sortBy === 'upcoming') {
      result = result.filter(e => new Date(e.date) >= new Date())
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortBy === 'newest') {
      result = result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'popular') {
      result = result.sort((a, b) => (b.participants?.length || 0) - (a.participants?.length || 0));
    } else if (sortBy === 'all') {
      result = result.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    return result;
  }, [events, search, categoryFilter, sortBy, showJoinedOnly, user]);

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
    <div className="page fade-up">
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        .search-input{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:14px;color:#F8F8FF;padding:0.85rem 1rem 0.85rem 2.75rem;font-size:0.95rem;outline:none;transition:all 0.2s;font-family:inherit;}
        .search-input:focus{border-color:#7C3AED;background:rgba(124,58,237,0.08);box-shadow:0 0 0 3px rgba(124,58,237,0.12);}
        .search-input::placeholder{color:rgba(248,248,255,0.25);}
        .filter-select{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:10px;color:rgba(248,248,255,0.7);padding:0.6rem 0.9rem;font-size:0.85rem;outline:none;cursor:pointer;font-family:inherit;transition:all 0.2s;}
        .filter-select:focus{border-color:#7C3AED;}
        .cat-pill{padding:0.35rem 0.85rem;border-radius:99px;font-size:0.8rem;font-weight:600;border:1px solid;cursor:pointer;transition:all 0.15s;font-family:inherit;white-space:nowrap;}
        .event-card{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.07);border-radius:20px;overflow:hidden;cursor:pointer;transition:all 0.25s;text-decoration:none;display:block;animation:fadeUp 0.4s ease both;}
        .event-card:hover{border-color:rgba(124,58,237,0.3);transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,0,0,0.4);}
        .toggle-btn{padding:0.5rem 1rem;border-radius:10px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.04);color:rgba(248,248,255,0.5);font-size:0.82rem;font-weight:600;cursor:pointer;transition:all 0.2s;font-family:inherit;}
        .toggle-btn.active{background:rgba(124,58,237,0.15);border-color:rgba(124,58,237,0.4);color:#A78BFA;}
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.2rem' }}>Campus Events</h1>
          <p style={{ color: 'rgba(248,248,255,0.4)', fontSize: '0.88rem' }}>
            {filtered.length} event{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <Link to="/events/create" className="btn btn-primary">+ Create Event</Link>
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', marginBottom: '1rem' }}>
        <svg style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(248,248,255,0.3)', pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          className="search-input"
          type="text"
          placeholder="Search events by title, location, or category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(248,248,255,0.4)', cursor: 'pointer', fontSize: '1.1rem' }}>×</button>
        )}
      </div>

      {/* Filters row */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Category pills */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', flex: 1 }}>
          {categories.map(cat => {
            const isActive = categoryFilter === cat;
            const c = categoryColors[cat];
            return (
              <button key={cat} className="cat-pill" onClick={() => setCategoryFilter(cat)}
                style={{
                  borderColor: isActive ? (c?.color || '#7C3AED') : 'rgba(255,255,255,0.1)',
                  background: isActive ? (c?.bg || 'rgba(124,58,237,0.12)') : 'transparent',
                  color: isActive ? (c?.color || '#A78BFA') : 'rgba(248,248,255,0.4)',
                  textTransform: 'capitalize',
                }}>
                {cat}
              </button>
            );
          })}
        </div>

        {/* Sort select */}
        <select className="filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="upcoming">Upcoming first</option>
          <option value="all">All events</option>
          <option value="newest">Newest first</option>
          <option value="popular">Most popular</option>
        </select>

        {/* Joined only toggle */}
        <button className={`toggle-btn ${showJoinedOnly ? 'active' : ''}`} onClick={() => setShowJoinedOnly(!showJoinedOnly)}>
          {showJoinedOnly ? '✓ ' : ''}My events
        </button>
      </div>

      {/* Events grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1.25rem' }}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} style={{ height: 200, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🔍</div>
          <p style={{ color: 'rgba(248,248,255,0.35)', marginBottom: '1rem', fontSize: '0.95rem' }}>
            No events found{search ? ` for "${search}"` : ''}
          </p>
          <button onClick={() => { setSearch(''); setCategoryFilter('all'); setSortBy('upcoming'); setShowJoinedOnly(false); }} className="btn btn-outline btn-sm">
            Clear filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1.25rem' }}>
          {filtered.map((event, i) => {
            const isJoined = event.participants?.some(p => p._id === user?._id);
            const isPast = new Date(event.date) < new Date();
            const cat = categoryColors[event.category] || categoryColors.other;
            const capacityPct = Math.min(((event.participants?.length || 0) / event.maxParticipants) * 100, 100);
            const isFull = (event.participants?.length || 0) >= event.maxParticipants;

            return (
              <Link to={`/events/${event._id}`} key={event._id} className="event-card" style={{ animationDelay: `${i * 0.05}s`, opacity: isPast ? 0.65 : 1 }}>
                {/* Category color bar */}
                <div style={{ height: 3, background: `linear-gradient(90deg,${cat.color},${cat.color}50)` }} />

                <div style={{ padding: '1.25rem' }}>
                  {/* Top row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', padding: '0.22rem 0.65rem', borderRadius: 99, background: cat.bg, color: cat.color, border: `1px solid ${cat.border}`, fontWeight: 600, textTransform: 'capitalize' }}>
                      {event.category}
                    </span>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      {isJoined && <span style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 600 }}>✓ Joined</span>}
                      {isFull && !isPast && <span style={{ fontSize: '0.72rem', color: '#EF4444', fontWeight: 600 }}>FULL</span>}
                      {isPast && <span style={{ fontSize: '0.72rem', color: 'rgba(248,248,255,0.3)' }}>Past</span>}
                    </div>
                  </div>

                  {/* Title */}
                  <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.5rem', color: '#F8F8FF', letterSpacing: '-0.01em', lineHeight: 1.3 }}>
                    {event.title}
                  </h3>

                  {/* Description */}
                  <p style={{ fontSize: '0.82rem', color: 'rgba(248,248,255,0.4)', marginBottom: '0.85rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {event.description || 'No description provided.'}
                  </p>

                  {/* Meta info */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginBottom: '0.85rem', fontSize: '0.8rem', color: 'rgba(248,248,255,0.4)' }}>
                    <span>📅 {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    <span>📍 {event.location}</span>
                  </div>

                  {/* Capacity bar */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'rgba(248,248,255,0.3)', marginBottom: '0.3rem' }}>
                      <span>Participants</span>
                      <span style={{ color: isFull ? '#EF4444' : 'rgba(248,248,255,0.3)' }}>
                        {event.participants?.length || 0} / {event.maxParticipants}
                      </span>
                    </div>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 99 }}>
                      <div style={{ height: '100%', width: `${capacityPct}%`, background: isFull ? '#EF4444' : cat.color, borderRadius: 99, transition: 'width 0.5s', opacity: 0.8 }} />
                    </div>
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
