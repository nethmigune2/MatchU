import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function MyEventsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');

  const fetchMyEvents = async () => {
    try {
      const { data } = await api.get('/events/my-events');
      setEvents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMyEvents(); }, []);

  const handleDelete = async (eventId, eventTitle) => {
    if (!confirm(`Are you sure you want to delete "${eventTitle}"? This cannot be undone.`)) return;
    setDeletingId(eventId);
    try {
      await api.delete(`/events/${eventId}`);
      setEvents((prev) => prev.filter((e) => e._id !== eventId));
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting event');
    } finally {
      setDeletingId('');
    }
  };

  const isPast = (date) => new Date(date) < new Date();

  const upcoming = events.filter((e) => !isPast(e.date));
  const past = events.filter((e) => isPast(e.date));

  return (
    <div className="page fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>My Events</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem', fontSize: '0.9rem' }}>
            Events you have created
          </p>
        </div>
        <Link to="/events/create" className="btn btn-primary">+ Create New Event</Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Events', value: events.length, icon: '🎉' },
          { label: 'Upcoming', value: upcoming.length, icon: '📅' },
          { label: 'Past', value: past.length, icon: '✅' },
          { label: 'Total Participants', value: events.reduce((sum, e) => sum + (e.participants?.length || 0), 0), icon: '👥' },
        ].map(({ label, value, icon }) => (
          <div key={label} className="card" style={{ textAlign: 'center', padding: '1.25rem' }}>
            <div style={{ fontSize: '1.4rem', marginBottom: '0.4rem' }}>{icon}</div>
            <div style={{ fontSize: '1.5rem', fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--primary-light)' }}>{value}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading your events...</p>
      ) : events.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ fontSize: '2rem', marginBottom: '1rem' }}>🎪</p>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>You haven't created any events yet.</p>
          <Link to="/events/create" className="btn btn-primary">Create Your First Event</Link>
        </div>
      ) : (
        <>
          {/* Upcoming Events */}
          {upcoming.length > 0 && (
            <>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-muted)' }}>
                UPCOMING ({upcoming.length})
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {upcoming.map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    onDelete={handleDelete}
                    deletingId={deletingId}
                    navigate={navigate}
                  />
                ))}
              </div>
            </>
          )}

          {/* Past Events */}
          {past.length > 0 && (
            <>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-muted)' }}>
                PAST ({past.length})
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', opacity: 0.6 }}>
                {past.map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    onDelete={handleDelete}
                    deletingId={deletingId}
                    navigate={navigate}
                    isPast
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function EventCard({ event, onDelete, deletingId, navigate, isPast }) {
  const capacity = event.participants?.length || 0;
  const max = event.maxParticipants || 100;
  const capacityPercent = Math.min((capacity / max) * 100, 100);
  const isFull = capacity >= max;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {/* Top row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span className="badge">{event.category?.charAt(0).toUpperCase() + event.category?.slice(1)}</span>
        {isFull && !isPast && (
          <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>FULL</span>
        )}
      </div>

      {/* Title */}
      <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{event.title}</h3>

      {/* Details */}
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <span>📅 {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
        <span>📍 {event.location}</span>
      </div>

      {/* Capacity bar */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
          <span>Participants</span>
          <span style={{ color: isFull ? 'var(--accent)' : 'var(--text-muted)' }}>{capacity} / {max}</span>
        </div>
        <div style={{ height: 4, background: 'var(--bg-card2)', borderRadius: 99 }}>
          <div style={{
            height: '100%', borderRadius: 99, transition: 'width 0.3s',
            width: `${capacityPercent}%`,
            background: isFull ? 'var(--accent)' : 'var(--primary)',
          }} />
        </div>
      </div>

      {/* Actions */}
      {!isPast && (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
          <button
            onClick={() => navigate(`/events/${event._id}/edit`)}
            className="btn btn-outline btn-sm"
            style={{ flex: 1, justifyContent: 'center' }}
          >
            ✏️ Edit
          </button>
          <button
            onClick={() => onDelete(event._id, event.title)}
            className="btn btn-danger btn-sm"
            style={{ flex: 1, justifyContent: 'center' }}
            disabled={deletingId === event._id}
          >
            {deletingId === event._id ? 'Deleting...' : '🗑️ Delete'}
          </button>
        </div>
      )}

      {/* View details link */}
      <Link to={`/events/${event._id}`} style={{ fontSize: '0.82rem', color: 'var(--primary-light)', textAlign: 'center' }}>
        View Details →
      </Link>
    </div>
  );
}
