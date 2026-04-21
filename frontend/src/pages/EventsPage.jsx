import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/events')
      .then(({ data }) => setEvents(data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? events
    : filter === 'joined' ? events.filter(e => e.participants?.some(p => p._id === user?._id))
    : events.filter(e => e.category === filter);

  const categories = ['all', 'joined', ...new Set(events.map(e => e.category))];

  return (
    <div className="page fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Campus Events</h1>
        <Link to="/events/create" className="btn btn-primary">+ Create Event</Link>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {categories.map((cat) => (
          <button key={cat} onClick={() => setFilter(cat)}
            className={filter === cat ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
            style={{ textTransform: 'capitalize' }}>
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading events...</p>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No events found.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {filtered.map((event) => {
            const isJoined = event.participants?.some(p => p._id === user?._id);
            const onWaitlist = event.waitlist?.some(w => w._id === user?._id);
            const isPast = new Date(event.date) < new Date();
            const isCancelled = event.status === 'cancelled';
            return (
              <Link to={`/events/${event._id}`} key={event._id}>
                <div className="card" style={{
                  cursor: 'pointer', height: '100%', transition: 'border-color 0.2s, transform 0.2s',
                  opacity: isPast || isCancelled ? 0.6 : 1,
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <span className="badge">{event.category}</span>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      {isCancelled && <span style={{ fontSize: '0.75rem', color: 'var(--error, #ef4444)', fontWeight: 600 }}>Cancelled</span>}
                      {!isCancelled && isJoined && <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>✓ Joined</span>}
                      {!isCancelled && onWaitlist && <span style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 600 }}>Waitlisted</span>}
                      {!isCancelled && isPast && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Past</span>}
                    </div>
                  </div>
                  <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{event.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {event.description}
                  </p>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span>📅 {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    <span>📍 {event.location}</span>
                    <span>👥 {event.participants?.length || 0} / {event.maxParticipants} participants</span>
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
