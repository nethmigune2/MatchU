import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      const [eventRes, sentRes] = await Promise.all([
        api.get(`/events/${id}`),
        api.get('/buddy/requests/sent'),
      ]);
      setEvent(eventRes.data);
      setSentRequests(sentRes.data);

      // Get buddy suggestions only if joined
      const isJoined = eventRes.data.participants?.some(p => p._id === user?._id);
      if (isJoined) {
        const suggestRes = await api.get(`/buddy/suggestions/${id}`);
        setSuggestions(suggestRes.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleJoin = async () => {
    setActionLoading('join');
    try {
      await api.post(`/events/${id}/join`);
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error joining event');
    } finally { setActionLoading(''); }
  };

  const handleLeave = async () => {
    if (!confirm('Leave this event?')) return;
    setActionLoading('leave');
    try {
      await api.post(`/events/${id}/leave`);
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error leaving event');
    } finally { setActionLoading(''); }
  };

  const sendBuddyRequest = async (receiverId) => {
    setActionLoading(receiverId);
    try {
      await api.post('/buddy/request', { receiverId, eventId: id, message });
      await fetchData();
      setMessage('');
    } catch (err) {
      alert(err.response?.data?.message || 'Error sending request');
    } finally { setActionLoading(''); }
  };

  const getRequestStatus = (participantId) => {
    const req = sentRequests.find(
      r => r.receiver?._id === participantId && r.event?._id === id
    );
    return req?.status || null;
  };

  if (loading) return <div className="page" style={{ color: 'var(--text-muted)' }}>Loading...</div>;
  if (!event) return <div className="page">Event not found</div>;

  const isJoined = event.participants?.some(p => p._id === user?._id);
  const isPast = new Date(event.date) < new Date();
  const isCreator = event.createdBy?._id === user?._id;

  return (
    <div className="page fade-in">
      {/* Back */}
      <button onClick={() => navigate('/events')} className="btn btn-outline btn-sm" style={{ marginBottom: '1.25rem' }}>
        ← Back to Events
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.25rem', alignItems: 'start' }}>
        {/* Left: Event details */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <span className="badge">{event.category}</span>
              {isPast && <span className="tag">Past Event</span>}
              {isJoined && <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600 }}>✓ You're attending</span>}
            </div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.75rem' }}>{event.title}</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: 1.7 }}>{event.description}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <span>📅 {new Date(event.date).toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              <span>📍 {event.location}</span>
              <span>👥 {event.participants?.length} / {event.maxParticipants} participants</span>
              <span>🧑 Organized by {event.createdBy?.name}</span>
            </div>

            {/* Join/Leave button */}
            {!isPast && !isCreator && (
              <div style={{ marginTop: '1.5rem' }}>
                {isJoined ? (
                  <button onClick={handleLeave} className="btn btn-outline" disabled={actionLoading === 'leave'}>
                    {actionLoading === 'leave' ? 'Leaving...' : 'Leave Event'}
                  </button>
                ) : (
                  <button onClick={handleJoin} className="btn btn-primary" disabled={actionLoading === 'join'}>
                    {actionLoading === 'join' ? 'Joining...' : '+ Join Event'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Participants list */}
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Participants ({event.participants?.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {event.participants?.map((participant) => {
                const isMe = participant._id === user?._id;
                const status = getRequestStatus(participant._id);
                return (
                  <div key={participant._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="avatar" style={{ background: isMe ? 'var(--accent)' : 'var(--primary)' }}>
                        {participant.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                          {participant.name} {isMe && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(you)</span>}
                        </div>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                          {participant.interests?.slice(0, 3).map(i => (
                            <span key={i} className="tag" style={{ fontSize: '0.7rem' }}>{i}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    {!isMe && isJoined && (
                      <div>
                        {status === 'pending' && <span style={{ fontSize: '0.8rem', color: 'var(--warning)' }}>Pending</span>}
                        {status === 'accepted' && <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>✓ Buddies</span>}
                        {status === 'rejected' && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Declined</span>}
                        {!status && (
                          <button onClick={() => sendBuddyRequest(participant._id)}
                            className="btn btn-primary btn-sm"
                            disabled={actionLoading === participant._id}>
                            {actionLoading === participant._id ? '...' : 'Add Buddy'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Buddy suggestions */}
        <div>
          {isJoined && suggestions.length > 0 && (
            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem' }}>✨ Suggested Buddies</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>Based on your shared interests</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {suggestions.slice(0, 5).map(({ user: suggestion, sharedInterests, matchScore }) => {
                  const status = getRequestStatus(suggestion._id);
                  return (
                    <div key={suggestion._id} style={{ padding: '1rem', background: 'var(--bg-card2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                          {suggestion.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{suggestion.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--primary-light)' }}>
                            {matchScore} shared interest{matchScore !== 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                        {sharedInterests.map(i => (
                          <span key={i} style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '99px', background: 'rgba(108,71,255,0.15)', color: 'var(--primary-light)' }}>{i}</span>
                        ))}
                      </div>
                      {status === 'pending' && <span style={{ fontSize: '0.8rem', color: 'var(--warning)' }}>Request sent</span>}
                      {status === 'accepted' && <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>✓ Buddies!</span>}
                      {!status && (
                        <button onClick={() => sendBuddyRequest(suggestion._id)}
                          className="btn btn-primary btn-sm"
                          style={{ width: '100%', justifyContent: 'center' }}
                          disabled={actionLoading === suggestion._id}>
                          {actionLoading === suggestion._id ? '...' : 'Send Buddy Request'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {!isJoined && !isPast && (
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Join this event to see buddy suggestions and connect with participants!
              </p>
              <button onClick={handleJoin} className="btn btn-primary" disabled={actionLoading === 'join'}>
                {actionLoading === 'join' ? 'Joining...' : '+ Join Event'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
