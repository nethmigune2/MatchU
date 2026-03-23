import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const greetings = ['Hey', 'Welcome back', "What's up", 'Good to see you'];
const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];

export default function DashboardPage() {
  const { user } = useAuth();
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/me/events')
      .then(({ data }) => setMyEvents(data))
      .finally(() => setLoading(false));
  }, []);

  const categoryColors = {
    sports: { bg: 'rgba(16,185,129,0.12)', color: '#10B981', border: 'rgba(16,185,129,0.2)' },
    music: { bg: 'rgba(236,72,153,0.12)', color: '#EC4899', border: 'rgba(236,72,153,0.2)' },
    tech: { bg: 'rgba(6,182,212,0.12)', color: '#06B6D4', border: 'rgba(6,182,212,0.2)' },
    art: { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: 'rgba(245,158,11,0.2)' },
    gaming: { bg: 'rgba(124,58,237,0.12)', color: '#A78BFA', border: 'rgba(124,58,237,0.2)' },
    photography: { bg: 'rgba(239,68,68,0.12)', color: '#F87171', border: 'rgba(239,68,68,0.2)' },
    food: { bg: 'rgba(251,146,60,0.12)', color: '#FB923C', border: 'rgba(251,146,60,0.2)' },
    other: { bg: 'rgba(255,255,255,0.06)', color: 'rgba(248,248,255,0.5)', border: 'rgba(255,255,255,0.1)' },
  };

  return (
    <div className="page fade-up" style={{ paddingTop: '2.5rem' }}>
      <style>{`
        .stat-card-dash {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px;
          padding: 1.5rem;
          transition: all 0.25s;
          position: relative;
          overflow: hidden;
        }
        .stat-card-dash:hover {
          border-color: rgba(124,58,237,0.25);
          background: rgba(124,58,237,0.05);
          transform: translateY(-2px);
        }
        .stat-card-dash::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(124,58,237,0.3), transparent);
          opacity: 0;
          transition: opacity 0.25s;
        }
        .stat-card-dash:hover::before { opacity: 1; }
        .event-card-dash {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 18px;
          padding: 1.25rem;
          cursor: pointer;
          transition: all 0.25s;
          position: relative;
          overflow: hidden;
        }
        .event-card-dash:hover {
          border-color: rgba(124,58,237,0.25);
          background: rgba(124,58,237,0.04);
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
          font-size: 0.9rem;
          font-weight: 500;
        }
        .quick-action:hover {
          background: rgba(124,58,237,0.08);
          border-color: rgba(124,58,237,0.25);
          color: #F8F8FF;
          transform: translateX(4px);
        }
      `}</style>

      {/* Hero greeting section */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{
          background: 'rgba(124,58,237,0.06)',
          border: '1px solid rgba(124,58,237,0.12)',
          borderRadius: 28,
          padding: '2rem 2.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          gap: '1rem',
        }}>
          {/* Glow */}
          <div style={{ position:'absolute', top:-60, right:100, width:200, height:200, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,0.15) 0%,transparent 70%)', pointerEvents:'none' }} />
          <div style={{ position:'absolute', bottom:-40, right:0, width:150, height:150, borderRadius:'50%', background:'radial-gradient(circle,rgba(236,72,153,0.1) 0%,transparent 70%)', pointerEvents:'none' }} />

          <div>
            <p style={{ fontSize:'0.85rem', color:'rgba(248,248,255,0.4)', fontWeight:500, marginBottom:'0.3rem' }}>
              {new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}
            </p>
            <h1 style={{ fontSize:'2rem', fontWeight:800, letterSpacing:'-0.03em', lineHeight:1.2 }}>
              {randomGreeting},{' '}
              <span style={{ background:'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                {user?.name?.split(' ')[0]}
              </span>{' '}👋
            </h1>
            <p style={{ color:'rgba(248,248,255,0.4)', marginTop:'0.4rem', fontSize:'0.95rem' }}>
              Find your campus event buddy today
            </p>
          </div>

          <div style={{ display:'flex', gap:'1rem', flexShrink:0 }}>
            <Link to="/events" className="btn btn-glow btn-sm">
              Browse Events →
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', marginBottom:'2.5rem' }}>
        {[
          { icon:'🎉', label:'Events Joined', value: loading ? '—' : myEvents.length, color:'#A78BFA' },
          { icon:'✨', label:'Your Interests', value: user?.interests?.length || 0, color:'#EC4899' },
          { icon:'🎓', label:'Academic Year', value: user?.year ? `Year ${user.year}` : '—', color:'#06B6D4' },
        ].map(({ icon, label, value, color }, i) => (
          <div key={label} className="stat-card-dash fade-up" style={{ animationDelay:`${i * 0.1}s` }}>
            <div style={{ fontSize:'1.6rem', marginBottom:'0.75rem' }}>{icon}</div>
            <div style={{ fontSize:'2rem', fontWeight:800, color, letterSpacing:'-0.03em', lineHeight:1, marginBottom:'0.4rem' }}>{value}</div>
            <div style={{ fontSize:'0.82rem', color:'rgba(248,248,255,0.35)', fontWeight:500 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:'1.5rem', alignItems:'start' }}>
        {/* Left: Upcoming Events */}
        <div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem' }}>
            <h2 style={{ fontSize:'1.1rem', fontWeight:700, letterSpacing:'-0.02em' }}>Upcoming Events</h2>
            <Link to="/events" style={{ fontSize:'0.82rem', color:'#A78BFA', fontWeight:600 }}>See all →</Link>
          </div>

          {loading ? (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {[1,2,3].map(i => (
                <div key={i} style={{ height:80, borderRadius:18, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.04)', animation:'pulse 1.5s ease-in-out infinite' }} />
              ))}
            </div>
          ) : myEvents.length === 0 ? (
            <div style={{ textAlign:'center', padding:'3rem', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:20 }}>
              <div style={{ fontSize:'2.5rem', marginBottom:'0.75rem' }}>🎪</div>
              <p style={{ color:'rgba(248,248,255,0.35)', marginBottom:'1.25rem', fontSize:'0.95rem' }}>No events joined yet</p>
              <Link to="/events">
                <button className="btn btn-primary btn-sm">Discover Events</button>
              </Link>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {myEvents.map((event, i) => {
                const cat = categoryColors[event.category] || categoryColors.other;
                return (
                  <Link to={`/events/${event._id}`} key={event._id}>
                    <div className="event-card-dash fade-up" style={{ animationDelay:`${i * 0.08}s` }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
                        {/* Color indicator */}
                        <div style={{ width:4, height:48, borderRadius:99, background:cat.color, flexShrink:0, boxShadow:`0 0 12px ${cat.color}50` }} />

                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', marginBottom:'0.3rem' }}>
                            <span style={{ fontSize:'0.95rem', fontWeight:700, color:'#F8F8FF', letterSpacing:'-0.01em' }}>{event.title}</span>
                            <span style={{ fontSize:'0.72rem', padding:'0.18rem 0.6rem', borderRadius:99, background:cat.bg, color:cat.color, border:`1px solid ${cat.border}`, fontWeight:600, flexShrink:0 }}>
                              {event.category}
                            </span>
                          </div>
                          <div style={{ display:'flex', gap:'1rem', fontSize:'0.8rem', color:'rgba(248,248,255,0.35)' }}>
                            <span>📅 {new Date(event.date).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}</span>
                            <span>📍 {event.location}</span>
                            <span>👥 {event.participants?.length || 0} participants</span>
                          </div>
                        </div>

                        <div style={{ flexShrink:0, color:'rgba(248,248,255,0.2)', fontSize:'1.1rem' }}>›</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Quick actions */}
        <div>
          <h2 style={{ fontSize:'1.1rem', fontWeight:700, letterSpacing:'-0.02em', marginBottom:'1.25rem' }}>Quick Actions</h2>
          <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
            {[
              { to:'/events', icon:'🔍', label:'Browse all events', sub:'Discover what\'s happening' },
              { to:'/buddy-requests', icon:'🤝', label:'Buddy requests', sub:'Check incoming requests' },
              { to:'/profile', icon:'✨', label:'Update interests', sub:'Improve your matches' },
            ].map(({ to, icon, label, sub }) => (
              <Link key={to} to={to} className="quick-action">
                <span style={{ fontSize:'1.2rem' }}>{icon}</span>
                <div>
                  <div style={{ fontWeight:600, fontSize:'0.88rem', color:'rgba(248,248,255,0.8)' }}>{label}</div>
                  <div style={{ fontSize:'0.75rem', color:'rgba(248,248,255,0.3)', marginTop:'0.1rem' }}>{sub}</div>
                </div>
                <div style={{ marginLeft:'auto', color:'rgba(248,248,255,0.2)' }}>›</div>
              </Link>
            ))}
          </div>

          {/* Interests card */}
          {user?.interests?.length > 0 && (
            <div style={{ marginTop:'1rem', padding:'1.25rem', background:'rgba(124,58,237,0.06)', border:'1px solid rgba(124,58,237,0.12)', borderRadius:18 }}>
              <p style={{ fontSize:'0.78rem', color:'rgba(248,248,255,0.35)', fontWeight:600, letterSpacing:'0.05em', marginBottom:'0.75rem' }}>YOUR INTERESTS</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem' }}>
                {user.interests.map(i => (
                  <span key={i} style={{ padding:'0.25rem 0.65rem', background:'rgba(124,58,237,0.12)', border:'1px solid rgba(124,58,237,0.2)', borderRadius:99, fontSize:'0.75rem', color:'#A78BFA', fontWeight:600, textTransform:'capitalize' }}>{i}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
