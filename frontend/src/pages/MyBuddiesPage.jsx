import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { useConfirmModal } from '../components/layout/ConfirmModal';

export default function MyBuddiesPage() {
  const { user } = useAuth();
  const { isOnline } = useSocket();
  const navigate = useNavigate();
  const toast = useToast();
  const { confirm, ConfirmModal } = useConfirmModal();
  const [buddies, setBuddies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const fetchBuddies = () => {
    api.get('/buddy/buddies')
      .then(({ data }) => setBuddies(data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBuddies(); }, []);

  const removeBuddy = async (requestId, buddyName) => {
    const confirmed = await confirm({
      title: `Remove ${buddyName}?`,
      message: `${buddyName} will be removed from your buddies. Your chat history will be lost.`,
      confirmLabel: 'Remove Buddy',
      cancelLabel: 'Keep',
      danger: true,
    });
    if (!confirmed) return;
    try {
      await api.delete(`/buddy/buddies/${requestId}`);
      toast.info(`${buddyName} removed from your buddies`);
      fetchBuddies();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove buddy');
    }
  };

  const getMatchPct = (buddy) => {
    const myInterests = user?.interests || [];
    const theirInterests = buddy?.interests || [];
    if (!myInterests.length || !theirInterests.length) return 0;
    const shared = theirInterests.filter(i => myInterests.includes(i));
    return Math.round((shared.length / Math.max(myInterests.length, theirInterests.length)) * 100);
  };

  const getSharedInterests = (buddy) => {
    const myInterests = user?.interests || [];
    return (buddy?.interests || []).filter(i => myInterests.includes(i));
  };

  const getMatchStyle = (pct) => {
    if (pct >= 70) return { color: '#10B981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', barColor: 'linear-gradient(90deg,#10B981,#059669)', topBar: '#10B981' };
    if (pct >= 40) return { color: '#06B6D4', bg: 'rgba(6,182,212,0.12)', border: 'rgba(6,182,212,0.25)', barColor: 'linear-gradient(90deg,#06B6D4,#0891B2)', topBar: '#06B6D4' };
    return { color: '#A78BFA', bg: 'rgba(124,58,237,0.12)', border: 'rgba(124,58,237,0.25)', barColor: 'linear-gradient(90deg,#7C3AED,#6D28D9)', topBar: '#7C3AED' };
  };

  const avgMatch = buddies.length > 0
    ? Math.round(buddies.reduce((sum, { buddy }) => sum + getMatchPct(buddy), 0) / buddies.length)
    : 0;

  const categoryColors = {
    sports: '#10B981', music: '#EC4899', tech: '#06B6D4',
    art: '#F59E0B', gaming: '#A78BFA', photography: '#F87171',
    food: '#FB923C', other: 'var(--text-3)',
  };

  const filteredBuddies = buddies.filter(({ buddy, event }) => {
    const q = search.toLowerCase();
    const matchesSearch = !q ||
      buddy?.name?.toLowerCase().includes(q) ||
      event?.title?.toLowerCase().includes(q);
    const matchesCategory = !categoryFilter || event?.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="page fade-up">
      <ConfirmModal />
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        .buddy-card{background:var(--bg-glass);border:1px solid var(--border);border-radius:22px;overflow:hidden;transition:all 0.25s;animation:fadeUp 0.4s ease both;}
        .buddy-card:hover{border-color:rgba(124,58,237,0.3);transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,0,0,0.4);}
        .chat-btn{display:flex;align-items:center;justify-content:center;gap:0.5rem;padding:0.7rem;border-radius:10px;border:none;background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff;font-size:0.88rem;font-weight:700;cursor:pointer;transition:all 0.2s;font-family:inherit;box-shadow:0 4px 12px rgba(124,58,237,0.3);flex:1;}
        .chat-btn:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(124,58,237,0.45);}
        .event-btn{display:flex;align-items:center;justify-content:center;gap:0.4rem;padding:0.7rem;border-radius:10px;border:1px solid rgba(255,255,255,0.1);background:var(--bg-glass);color:var(--text-2);font-size:0.88rem;font-weight:600;cursor:pointer;transition:all 0.2s;font-family:inherit;text-decoration:none;}
        .event-btn:hover{background:var(--border);color:var(--text);}
        .remove-btn{display:flex;align-items:center;justify-content:center;padding:0.7rem 0.85rem;border-radius:10px;border:1px solid rgba(239,68,68,0.2);background:rgba(239,68,68,0.06);color:#FCA5A5;font-size:0.82rem;font-weight:600;cursor:pointer;transition:all 0.2s;font-family:inherit;}
        .remove-btn:hover{background:rgba(239,68,68,0.15);border-color:rgba(239,68,68,0.35);}
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.3rem' }}>My Buddies</h1>
        <p style={{ color: 'var(--text-3)', fontSize: '0.9rem' }}>Students you've connected with at campus events</p>
      </div>

      {/* Stats bar */}
      <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 18, padding: '1rem 1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Total Buddies', value: buddies.length, color: '#A78BFA' },
          { label: 'Events Together', value: new Set(buddies.map(b => b.event?._id)).size, color: '#EC4899' },
          { label: 'Avg Match Score', value: `${avgMatch}%`, color: '#10B981' },
        ].map(({ label, value, color }, i) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: i > 0 ? '2rem' : 0 }}>
            {i > 0 && <div style={{ width: 1, height: 40, background: 'var(--border)' }} />}
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color, letterSpacing: '-0.02em' }}>{value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', fontWeight: 500 }}>{label}</div>
            </div>
          </div>
        ))}
        <div style={{ marginLeft: 'auto' }}>
          <Link to="/events"><button className="btn btn-primary btn-sm">Find More Buddies →</button></Link>
        </div>
      </div>

      {/* Filter bar */}
      {!loading && buddies.length > 0 && (
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search by name or event..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, padding: '0.6rem 1rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-glass)', color: 'var(--text)', fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit' }}
          />
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-glass)', color: 'var(--text)', fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit', cursor: 'pointer' }}
          >
            <option value="">All Categories</option>
            {Object.keys(categoryColors).filter(c => c !== 'other').map(cat => (
              <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
            ))}
          </select>
          {(search || categoryFilter) && (
            <button
              onClick={() => { setSearch(''); setCategoryFilter(''); }}
              style={{ padding: '0.6rem 1rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-glass)', color: 'var(--text-3)', fontSize: '0.88rem', cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Clear
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1.25rem' }}>
          {[1,2,3].map(i => <div key={i} style={{ height: 280, borderRadius: 22, background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', animation: 'pulse 1.5s ease-in-out infinite' }} />)}
        </div>
      ) : buddies.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', borderRadius: 20 }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤝</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>No buddies yet!</h3>
          <p style={{ color: 'var(--text-3)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>Join events and send buddy requests to connect with students.</p>
          <Link to="/events"><button className="btn btn-primary">Browse Events</button></Link>
        </div>
      ) : filteredBuddies.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 2rem', background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', borderRadius: 20 }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🔍</div>
          <p style={{ color: 'var(--text-3)', fontSize: '0.95rem' }}>No buddies match your search.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1.25rem' }}>
          {filteredBuddies.map(({ requestId, buddy, event, since }, idx) => {
            const matchPct = getMatchPct(buddy);
            const sharedInterests = getSharedInterests(buddy);
            const ms = getMatchStyle(matchPct);
            const catColor = categoryColors[event?.category] || categoryColors.other;

            return (
              <div key={requestId} className="buddy-card" style={{ animationDelay: `${idx * 0.07}s` }}>
                {/* Top colored bar based on match */}
                <div style={{ height: 4, background: ms.barColor }} />

                {/* Match score badge */}
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '-1px' }}>
                  <div style={{ background: ms.bg, border: `1px solid ${ms.border}`, borderRadius: '0 0 12px 12px', padding: '0.2rem 1rem', fontSize: '0.82rem', fontWeight: 800, color: ms.color }}>
                    {matchPct}% match
                  </div>
                </div>

                <div style={{ padding: '1rem 1.25rem' }}>
                  {/* Event tag */}
                  {event && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', padding: '0.45rem 0.75rem', background: `${catColor}15`, border: `1px solid ${catColor}30`, borderRadius: 10 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: catColor, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.78rem', color: catColor, fontWeight: 600, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.title}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', flexShrink: 0 }}>
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  )}

                  {/* Buddy info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.85rem' }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      {buddy?.profilePhoto ? (
                        <img src={buddy.profilePhoto} alt={buddy.name} style={{ width: 52, height: 52, borderRadius: 14, objectFit: 'cover', border: `2px solid ${ms.color}40` }} />
                      ) : (
                        <div style={{ width: 52, height: 52, borderRadius: 14, background: `hsl(${requestId.charCodeAt(0) * 7 % 360},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', fontWeight: 800, color: '#fff', border: `2px solid ${ms.color}40` }}>
                          {buddy?.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {isOnline(buddy?._id) && (
                        <div style={{ position: 'absolute', bottom: -2, right: -2, width: 14, height: 14, borderRadius: '50%', background: '#10B981', border: '2px solid var(--bg)' }} />
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', marginBottom: '0.2rem' }}>{buddy?.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>
                        {buddy?.faculty || 'SLIIT'}{buddy?.year ? ` · Year ${buddy.year}` : ''}
                      </div>
                      {isOnline(buddy?._id) && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.25rem', fontSize: '0.7rem', color: '#10B981', fontWeight: 600 }}>
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} />
                          Online now
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.7rem', color: 'var(--text-3)' }}>
                      Since<br />
                      {new Date(since).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>

                  {/* Match bar */}
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-3)', marginBottom: '0.3rem' }}>
                      <span>Compatibility</span>
                      <span style={{ color: ms.color, fontWeight: 600 }}>{sharedInterests.length} shared interest{sharedInterests.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div style={{ height: 5, background: 'var(--bg-glass-hover)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${matchPct}%`, background: ms.barColor, borderRadius: 99, transition: 'width 0.8s cubic-bezier(0.34,1.56,0.64,1)' }} />
                    </div>
                  </div>

                  {/* Interests — shared highlighted */}
                  {buddy?.interests?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginBottom: '1rem' }}>
                      {buddy.interests.slice(0, 5).map(interest => {
                        const isShared = sharedInterests.includes(interest);
                        return (
                          <span key={interest} style={{ fontSize: '0.72rem', padding: '0.18rem 0.6rem', borderRadius: 99, background: isShared ? ms.bg : 'var(--bg-glass-hover)', border: `1px solid ${isShared ? ms.border : 'var(--border)'}`, color: isShared ? ms.color : 'var(--text-3)', fontWeight: isShared ? 700 : 400 }}>
                            {isShared ? '✓ ' : ''}{interest}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button className="chat-btn" onClick={() => navigate(`/chat/${requestId}`)}>
                      💬 Chat
                    </button>
                    <Link to={`/users/${buddy?._id}`} className="event-btn">
                      👤 Profile
                    </Link>
                    {event && (
                      <Link to={`/events/${event._id}`} className="event-btn">
                        📅 Event
                      </Link>
                    )}
                    <button className="remove-btn" onClick={() => removeBuddy(requestId, buddy?.name)} title="Remove buddy">
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
