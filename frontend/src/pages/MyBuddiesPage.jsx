import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function MyBuddiesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [buddies, setBuddies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/buddy/buddies')
      .then(({ data }) => setBuddies(data))
      .finally(() => setLoading(false));
  }, []);

  const categoryColors = {
    sports: '#10B981', music: '#EC4899', tech: '#06B6D4',
    art: '#F59E0B', gaming: '#A78BFA', photography: '#F87171',
    food: '#FB923C', other: 'rgba(248,248,255,0.4)',
  };

  return (
    <div className="page fade-up">
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        .buddy-card{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.07);border-radius:20px;padding:1.5rem;transition:all 0.25s;animation:fadeUp 0.4s ease both;}
        .buddy-card:hover{border-color:rgba(124,58,237,0.25);transform:translateY(-3px);box-shadow:0 8px 30px rgba(0,0,0,0.3);}
        .chat-btn{display:flex;align-items:center;gap:0.5rem;padding:0.65rem 1.25rem;border-radius:10px;border:none;background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff;font-size:0.88rem;font-weight:700;cursor:pointer;transition:all 0.2s;font-family:inherit;box-shadow:0 4px 12px rgba(124,58,237,0.3);}
        .chat-btn:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(124,58,237,0.45);}
        .view-event-btn{display:flex;align-items:center;gap:0.5rem;padding:0.65rem 1.25rem;border-radius:10px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.04);color:rgba(248,248,255,0.6);font-size:0.88rem;font-weight:600;cursor:pointer;transition:all 0.2s;font-family:inherit;text-decoration:none;}
        .view-event-btn:hover{background:rgba(255,255,255,0.08);color:#F8F8FF;}
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.3rem' }}>
          My Buddies
        </h1>
        <p style={{ color: 'rgba(248,248,255,0.4)', fontSize: '0.9rem' }}>
          Students you've connected with at campus events
        </p>
      </div>

      {/* Stats bar */}
      <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: 16, padding: '1rem 1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#A78BFA', letterSpacing: '-0.02em' }}>{buddies.length}</div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.35)', fontWeight: 500 }}>Total Buddies</div>
        </div>
        <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#EC4899', letterSpacing: '-0.02em' }}>
            {new Set(buddies.map(b => b.event?._id)).size}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.35)', fontWeight: 500 }}>Events Together</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <Link to="/events">
            <button className="btn btn-primary btn-sm">Find More Buddies →</button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1rem' }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ height: 180, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : buddies.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20 }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤝</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: '#F8F8FF' }}>No buddies yet!</h3>
          <p style={{ color: 'rgba(248,248,255,0.35)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            Join events and send buddy requests to connect with students who share your interests.
          </p>
          <Link to="/events">
            <button className="btn btn-primary">Browse Events</button>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: '1.25rem' }}>
          {buddies.map(({ requestId, buddy, event, since }, idx) => {
            const catColor = categoryColors[event?.category] || categoryColors.other;
            return (
              <div key={requestId} className="buddy-card" style={{ animationDelay: `${idx * 0.07}s` }}>
                {/* Event tag */}
                {event && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', padding: '0.5rem 0.75rem', background: `${catColor}15`, border: `1px solid ${catColor}30`, borderRadius: 10 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: catColor, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.78rem', color: catColor, fontWeight: 600, flex: 1 }}>{event.title}</span>
                    <span style={{ fontSize: '0.72rem', color: 'rgba(248,248,255,0.3)' }}>
                      {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                )}

                {/* Buddy info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: `hsl(${requestId.charCodeAt(0) * 7 % 360},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 800, color: '#fff', flexShrink: 0, position: 'relative' }}>
                    {buddy?.name?.charAt(0).toUpperCase()}
                    <div style={{ position: 'absolute', bottom: -2, right: -2, width: 14, height: 14, borderRadius: '50%', background: '#10B981', border: '2px solid #080812' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: '#F8F8FF', marginBottom: '0.2rem' }}>{buddy?.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.35)' }}>
                      {buddy?.faculty || 'SLIIT Student'}
                      {buddy?.year ? ` · Year ${buddy.year}` : ''}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(248,248,255,0.2)', textAlign: 'right' }}>
                    Since<br />
                    {new Date(since).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </div>

                {/* Shared interests */}
                {buddy?.interests?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginBottom: '1rem' }}>
                    {buddy.interests.slice(0, 4).map(interest => (
                      <span key={interest} style={{ fontSize: '0.72rem', padding: '0.2rem 0.6rem', borderRadius: 99, background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', color: '#A78BFA', fontWeight: 600, textTransform: 'capitalize' }}>
                        {interest}
                      </span>
                    ))}
                  </div>
                )}

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button className="chat-btn" onClick={() => navigate(`/chat/${requestId}`)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    Chat
                  </button>
                  {event && (
                    <Link to={`/events/${event._id}`} className="view-event-btn">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                      View Event
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
