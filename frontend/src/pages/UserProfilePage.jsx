import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const INTEREST_EMOJI = {
  sports: '🏀', music: '🎵', tech: '💻', art: '🎨',
  gaming: '🎮', photography: '📸', food: '🍜', other: '✨',
};

export default function UserProfilePage() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const { isOnline } = useSocket();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [buddyStatus, setBuddyStatus] = useState(null); // null | 'pending' | 'accepted'
  const [sharedEvents, setSharedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id === me?._id) { navigate('/profile', { replace: true }); return; }

    const load = async () => {
      try {
        const [userRes, buddiesRes, eventsRes] = await Promise.all([
          api.get(`/users/${id}`),
          api.get('/buddy/buddies'),
          api.get('/users/me/events'),
        ]);
        setProfile(userRes.data);

        const buddy = buddiesRes.data.find(b => b.buddy?._id === id);
        if (buddy) { setBuddyStatus({ status: 'accepted', requestId: buddy.requestId }); }
        else {
          const sentRes = await api.get('/buddy/requests/sent');
          const pending = sentRes.data.find(r => r.receiver?._id === id && r.status === 'pending');
          if (pending) setBuddyStatus({ status: 'pending', requestId: pending._id });
        }

        const theirEventsRes = await api.get(`/users/${id}/events`).catch(() => ({ data: [] }));
        const myIds = new Set(eventsRes.data.map(e => e._id));
        setSharedEvents(theirEventsRes.data.filter(e => myIds.has(e._id)));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, me?._id]);

  const getMatchPct = () => {
    if (!profile || !me) return 0;
    const mine = me.interests || [];
    const theirs = profile.interests || [];
    if (!mine.length || !theirs.length) return 0;
    const shared = theirs.filter(i => mine.includes(i));
    return Math.round((shared.length / Math.max(mine.length, theirs.length)) * 100);
  };

  const getSharedInterests = () => {
    if (!profile || !me) return [];
    return (profile.interests || []).filter(i => (me.interests || []).includes(i));
  };

  const matchPct = getMatchPct();
  const sharedInterests = getSharedInterests();

  const getMatchStyle = (pct) => {
    if (pct >= 70) return { color: '#10B981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', bar: 'linear-gradient(90deg,#10B981,#059669)' };
    if (pct >= 40) return { color: '#06B6D4', bg: 'rgba(6,182,212,0.12)', border: 'rgba(6,182,212,0.25)', bar: 'linear-gradient(90deg,#06B6D4,#0891B2)' };
    return { color: '#A78BFA', bg: 'rgba(124,58,237,0.12)', border: 'rgba(124,58,237,0.25)', bar: 'linear-gradient(90deg,#7C3AED,#6D28D9)' };
  };

  const ms = getMatchStyle(matchPct);

  if (loading) return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-3)' }}>
      <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid rgba(124,58,237,0.3)', borderTopColor: '#7C3AED', animation: 'spin 0.8s linear infinite' }} />
      Loading profile...
      <style>{`@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}`}</style>
    </div>
  );

  if (!profile) return (
    <div className="page" style={{ textAlign: 'center', padding: '4rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👤</div>
      <h2 style={{ marginBottom: '0.5rem' }}>User not found</h2>
      <button onClick={() => navigate(-1)} className="btn btn-outline">Go Back</button>
    </div>
  );

  const online = isOnline(profile._id);

  return (
    <div className="page fade-up" style={{ maxWidth: 700, margin: '0 auto' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
        .section{background:var(--bg-glass);border:1px solid var(--border);border-radius:20px;padding:1.5rem;margin-bottom:1.25rem;}
        .action-btn{display:flex;align-items:center;justify-content:center;gap:0.5rem;padding:0.75rem 1.5rem;border-radius:12px;font-size:0.9rem;font-weight:700;cursor:pointer;transition:all 0.2s;font-family:inherit;border:none;}
      `}</style>

      <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>← Back</button>

      {/* Profile header card */}
      <div className="section" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Match colour top bar */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: ms.bar }} />

        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap', paddingTop: '0.5rem' }}>
          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {profile.profilePhoto ? (
              <img src={profile.profilePhoto} alt={profile.name} style={{ width: 90, height: 90, borderRadius: 20, objectFit: 'cover', border: `3px solid ${ms.color}40` }} />
            ) : (
              <div style={{ width: 90, height: 90, borderRadius: 20, background: `hsl(${profile._id.charCodeAt(0) * 7 % 360},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem', fontWeight: 800, color: '#fff', border: `3px solid ${ms.color}40` }}>
                {profile.name?.charAt(0).toUpperCase()}
              </div>
            )}
            {online && (
              <div style={{ position: 'absolute', bottom: -3, right: -3, width: 18, height: 18, borderRadius: '50%', background: '#10B981', border: '3px solid var(--bg)' }} />
            )}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{profile.name}</h1>
              {online && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: '#10B981', fontWeight: 600, background: 'rgba(16,185,129,0.1)', padding: '0.2rem 0.6rem', borderRadius: 99, border: '1px solid rgba(16,185,129,0.2)' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} /> Online
                </span>
              )}
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-3)', marginBottom: '0.6rem' }}>
              {profile.faculty || 'SLIIT'}{profile.year ? ` · Year ${profile.year}` : ''}
            </div>

            {profile.bio && (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: '0.75rem' }}>{profile.bio}</p>
            )}

            {/* Match score */}
            {matchPct > 0 && (
              <div style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-3)', marginBottom: '0.35rem' }}>
                  <span>Compatibility with you</span>
                  <span style={{ color: ms.color, fontWeight: 700 }}>{matchPct}%</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-glass-hover)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${matchPct}%`, background: ms.bar, borderRadius: 99, transition: 'width 0.8s cubic-bezier(0.34,1.56,0.64,1)' }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          {buddyStatus?.status === 'accepted' && (
            <button className="action-btn" style={{ background: 'linear-gradient(135deg,#7C3AED,#EC4899)', color: '#fff', boxShadow: '0 4px 12px rgba(124,58,237,0.35)' }}
              onClick={() => navigate(`/chat/${buddyStatus.requestId}`)}>
              💬 Message
            </button>
          )}
          {buddyStatus?.status === 'pending' && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem', borderRadius: 12, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', fontSize: '0.88rem', color: '#F59E0B', fontWeight: 600 }}>
              ⏳ Buddy Request Pending
            </div>
          )}
          {!buddyStatus && sharedEvents.length > 0 && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem', borderRadius: 12, background: 'var(--bg-glass-hover)', border: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--text-3)' }}>
              Send a buddy request from a shared event
            </div>
          )}
        </div>
      </div>

      {/* Interests */}
      {profile.interests?.length > 0 && (
        <div className="section">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>✨ Interests</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {profile.interests.map(interest => {
              const isShared = sharedInterests.includes(interest);
              return (
                <span key={interest} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', padding: '0.4rem 0.9rem', borderRadius: 99, background: isShared ? ms.bg : 'var(--bg-glass-hover)', border: `1px solid ${isShared ? ms.border : 'var(--border)'}`, color: isShared ? ms.color : 'var(--text-2)', fontWeight: isShared ? 700 : 400 }}>
                  <span>{INTEREST_EMOJI[interest] || '✨'}</span>
                  {interest.charAt(0).toUpperCase() + interest.slice(1)}
                  {isShared && <span style={{ fontSize: '0.7rem' }}>✓</span>}
                </span>
              );
            })}
          </div>
          {sharedInterests.length > 0 && (
            <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: ms.color, fontWeight: 600 }}>
              You share {sharedInterests.length} interest{sharedInterests.length !== 1 ? 's' : ''} — highlighted above
            </p>
          )}
        </div>
      )}

      {/* Shared events */}
      {sharedEvents.length > 0 && (
        <div className="section">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>📅 Events You Both Joined</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {sharedEvents.map(ev => (
              <Link key={ev._id} to={`/events/${ev._id}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: 12, background: 'var(--bg-glass-hover)', border: '1px solid var(--border)', textDecoration: 'none', color: 'var(--text)', transition: 'border-color 0.15s' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{ev.title}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>
                  {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
