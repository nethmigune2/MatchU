import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useConfirmModal } from "../components/layout/ConfirmModal";

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { confirm, ConfirmModal } = useConfirmModal();

  const [event, setEvent] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [buddyModal, setBuddyModal] = useState(null);

  const fetchData = async () => {
    try {
      const [eventRes, sentRes] = await Promise.all([
        api.get(`/events/${id}`),
        api.get('/buddy/requests/sent'),
      ]);
      setEvent(eventRes.data);
      setSentRequests(sentRes.data);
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
      toast.success('Successfully joined the event! 🎉');
      await fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error joining event');
    } finally { setActionLoading(''); }
  };

  const handleLeave = async () => {
    const confirmed = await confirm({
      title: 'Leave this event?',
      message: "You'll be removed from the participant list and lose your spot.",
      confirmLabel: 'Leave Event',
      cancelLabel: 'Stay',
      danger: true,
    });
    if (!confirmed) return;
    setActionLoading('leave');
    try {
      await api.post(`/events/${id}/leave`);
      toast.info('You have left the event');
      await fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error leaving event');
    } finally { setActionLoading(''); }
  };

  const sendBuddyRequest = async (receiverId, receiverName, message = '') => {
    setActionLoading(receiverId);
    try {
      await api.post('/buddy/request', { receiverId, eventId: id, message });
      toast.success(`Buddy request sent to ${receiverName}! 🤝`);
      await fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error sending request');
    } finally { setActionLoading(''); }
  };

  const openBuddyModal = (receiverId, receiverName) => {
    setBuddyModal({ receiverId, receiverName, message: '' });
  };

  const handleSendBuddyRequest = () => {
    if (buddyModal) {
      sendBuddyRequest(buddyModal.receiverId, buddyModal.receiverName, buddyModal.message);
      setBuddyModal(null);
    }
  };

  const getRequestStatus = (participantId) => {
    const req = sentRequests.find(r => r.receiver?._id === participantId && r.event?._id === id);
    return req?.status || null;
  };

  // Calculate match percentage
  const getMatchPercent = (participantInterests) => {
    const myInterests = user?.interests || [];
    if (!myInterests.length || !participantInterests?.length) return 0;
    const shared = participantInterests.filter(i => myInterests.includes(i));
    return Math.round((shared.length / Math.max(myInterests.length, participantInterests.length)) * 100);
  };

  const categoryColors = {
    sports: '#10B981', music: '#EC4899', tech: '#06B6D4',
    art: '#F59E0B', gaming: '#A78BFA', photography: '#F87171',
    food: '#FB923C', other: 'rgba(248,248,255,0.4)',
  };

  if (loading) return (
    <div className="page" style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid rgba(124,58,237,0.3)', borderTopColor: '#7C3AED', animation: 'spin 0.8s linear infinite' }} />
      Loading event...
      <style>{`@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}`}</style>
    </div>
  );

  if (!event) return <div className="page">Event not found</div>;

  const isJoined = event.participants?.some(p => p._id === user?._id);
  const isPast = new Date(event.date) < new Date();
  const isCreator = event.createdBy?._id === user?._id;
  const catColor = categoryColors[event.category] || categoryColors.other;

  return (
    <div className="page fade-up">
      <ConfirmModal />
      <style>{`
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        .participant-row-item { display:flex; align-items:center; gap:0.75rem; padding:0.75rem; border-radius:12px; transition:background 0.15s; }
        .participant-row-item:hover { background:rgba(255,255,255,0.03); }
        .match-bar-fill { height:100%; border-radius:99px; transition:width 0.8s cubic-bezier(0.34,1.56,0.64,1); }
      `}</style>

      <button onClick={() => navigate('/events')} className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>← Back to Events</button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem', alignItems: 'start' }}>

        {/* LEFT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Event info card */}
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, overflow: 'hidden' }}>
            {/* Color top bar */}
            <div style={{ height: 4, background: `linear-gradient(90deg, ${catColor}, transparent)` }} />
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: 99, background: `${catColor}20`, color: catColor, border: `1px solid ${catColor}40`, fontWeight: 600 }}>{event.category}</span>
                {isPast && <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: 99, background: 'rgba(255,255,255,0.06)', color: 'rgba(248,248,255,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}>Past Event</span>}
                {isJoined && <span style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>✓ You're attending</span>}
              </div>

              <h1 style={{ fontSize: '1.7rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.75rem' }}>{event.title}</h1>
              <p style={{ color: 'rgba(248,248,255,0.5)', marginBottom: '1.25rem', lineHeight: 1.7, fontSize: '0.95rem' }}>{event.description}</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {[
                  { icon: '📅', label: new Date(event.date).toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) },
                  { icon: '📍', label: event.location },
                  { icon: '👥', label: `${event.participants?.length} / ${event.maxParticipants} participants` },
                  { icon: '🧑', label: `Organized by ${event.createdBy?.name}` },
                ].map(({ icon, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.88rem', color: 'rgba(248,248,255,0.5)' }}>
                    <span style={{ fontSize: '1rem' }}>{icon}</span> {label}
                  </div>
                ))}
              </div>

              {/* Capacity bar */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'rgba(248,248,255,0.4)', marginBottom: '0.4rem' }}>
                  <span>Capacity</span>
                  <span style={{ color: event.participants?.length >= event.maxParticipants ? '#EF4444' : 'rgba(248,248,255,0.4)' }}>
                    {event.participants?.length} / {event.maxParticipants}
                    {event.participants?.length >= event.maxParticipants && ' — FULL'}
                  </span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 99 }}>
                  <div className="match-bar-fill" style={{
                    width: `${Math.min((event.participants?.length / event.maxParticipants) * 100, 100)}%`,
                    background: event.participants?.length >= event.maxParticipants
                      ? 'linear-gradient(90deg,#EF4444,#DC2626)'
                      : `linear-gradient(90deg,${catColor},${catColor}90)`,
                  }} />
                </div>
              </div>

              {!isPast && !isCreator && (
                isJoined ? (
                  <button onClick={handleLeave} className="btn btn-outline" disabled={actionLoading === 'leave'}>
                    {actionLoading === 'leave' ? 'Leaving...' : 'Leave Event'}
                  </button>
                ) : (
                  <button onClick={handleJoin} className="btn btn-primary" disabled={actionLoading === 'join'}>
                    {actionLoading === 'join' ? 'Joining...' : '+ Join Event'}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Participants */}
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Participants ({event.participants?.length})</h2>
              {/* Stacked avatars */}
              <div style={{ display: 'flex' }}>
                {event.participants?.slice(0, 5).map((p, i) => (
                  <div key={p._id} style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: `hsl(${(i * 60 + 240) % 360},60%,50%)`,
                    border: '2px solid #080812',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 700, color: '#fff',
                    marginLeft: i > 0 ? -8 : 0, zIndex: 5 - i,
                  }}>{p.name?.charAt(0).toUpperCase()}</div>
                ))}
                {event.participants?.length > 5 && (
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '2px solid #080812', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: 'rgba(248,248,255,0.6)', marginLeft: -8 }}>+{event.participants.length - 5}</div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {event.participants?.map((participant) => {
                const isMe = participant._id === user?._id;
                const status = getRequestStatus(participant._id);
                const matchPct = !isMe ? getMatchPercent(participant.interests) : 0;

                return (
                  <div key={participant._id} className="participant-row-item">
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: isMe ? 'linear-gradient(135deg,#7C3AED,#EC4899)' : `hsl(${participant._id.charCodeAt(0) * 7 % 360},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                      {participant.name?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{participant.name}</span>
                        {isMe && <span style={{ fontSize: '0.75rem', color: 'rgba(248,248,255,0.3)' }}>(you)</span>}
                      </div>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                        {participant.interests?.slice(0, 3).map(i => (
                          <span key={i} style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: 99, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(248,248,255,0.4)' }}>{i}</span>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                      {!isMe && isJoined && (
                        <div>
                          {status === 'pending' && <span style={{ fontSize: '0.78rem', color: '#F59E0B', fontWeight: 600 }}>Pending</span>}
                          {status === 'accepted' && <span style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 600 }}>✓ Buddies</span>}
                          {status === 'rejected' && <span style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.3)' }}>Declined</span>}
                          {!status && (
                            <button onClick={() => openBuddyModal(participant._id, participant.name)}
                              className="btn btn-primary btn-xs"
                              disabled={actionLoading === participant._id}>
                              {actionLoading === participant._id ? '...' : 'Add Buddy'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT — Suggestions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: 80 }}>
          {isJoined && suggestions.length > 0 ? (
            <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 20, padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,rgba(124,58,237,0.5),transparent)' }} />

              <div style={{ marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem' }}>✨ Suggested Buddies</h2>
                <p style={{ fontSize: '0.8rem', color: 'rgba(248,248,255,0.35)' }}>Ranked by shared interests</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {suggestions.slice(0, 5).map(({ user: suggestion, sharedInterests, matchScore }) => {
                  const status = getRequestStatus(suggestion._id);
                  const matchPct = getMatchPercent(suggestion.interests);
                  const maxInterests = Math.max(user?.interests?.length || 1, suggestion.interests?.length || 1);
                  const pct = Math.round((sharedInterests.length / maxInterests) * 100);

                  return (
                    <div key={suggestion._id} style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)', transition: 'border-color 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(124,58,237,0.3)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.6rem' }}>
                        <div style={{ width: 34, height: 34, borderRadius: 9, background: `hsl(${suggestion._id.charCodeAt(0) * 7 % 360},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                          {suggestion.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{suggestion.name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#A78BFA', fontWeight: 600 }}>{sharedInterests.length} shared interest{sharedInterests.length !== 1 ? 's' : ''}</div>
                        </div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: pct >= 70 ? '#10B981' : pct >= 40 ? '#F59E0B' : 'rgba(248,248,255,0.4)' }}>{pct}%</div>
                      </div>

                      {/* Match percentage bar */}
                      <div style={{ marginBottom: '0.75rem' }}>
                        <div style={{ height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 99, overflow: 'hidden' }}>
                          <div className="match-bar-fill" style={{
                            width: `${pct}%`,
                            background: pct >= 70
                              ? 'linear-gradient(90deg,#10B981,#059669)'
                              : pct >= 40
                              ? 'linear-gradient(90deg,#F59E0B,#D97706)'
                              : 'linear-gradient(90deg,#7C3AED,#6D28D9)',
                          }} />
                        </div>
                      </div>

                      {/* Shared interest tags */}
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                        {sharedInterests.map(i => (
                          <span key={i} style={{ fontSize: '0.72rem', padding: '0.15rem 0.55rem', borderRadius: 99, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)', color: '#A78BFA', fontWeight: 600 }}>{i}</span>
                        ))}
                      </div>

                      {status === 'pending' && <div style={{ fontSize: '0.82rem', color: '#F59E0B', fontWeight: 600 }}>⏳ Request sent</div>}
                      {status === 'accepted' && <div style={{ fontSize: '0.82rem', color: '#10B981', fontWeight: 600 }}>✓ You're buddies!</div>}
                      {!status && (
                        <button onClick={() => openBuddyModal(suggestion._id, suggestion.name)}
                          className="btn btn-primary btn-sm"
                          style={{ width: '100%', justifyContent: 'center' }}
                          disabled={actionLoading === suggestion._id}>
                          {actionLoading === suggestion._id ? 'Sending...' : 'Send Buddy Request'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : !isJoined && !isPast ? (
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🤝</div>
              <p style={{ color: 'rgba(248,248,255,0.4)', marginBottom: '1.25rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Join this event to see buddy suggestions based on shared interests!
              </p>
              <button onClick={handleJoin} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={actionLoading === 'join'}>
                {actionLoading === 'join' ? 'Joining...' : '+ Join Event'}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Buddy Request Modal */}
      {buddyModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem',
        }}>
          <style>{`
            @keyframes modalIn {
              from { opacity: 0; transform: scale(0.9) translateY(10px); }
              to { opacity: 1; transform: scale(1) translateY(0); }
            }
            .buddy-input {
              width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
              border-radius: 12px; color: #F8F8FF; padding: 0.85rem 1.1rem; font-size: 0.95rem;
              transition: all 0.2s; outline: none; font-family: 'Plus Jakarta Sans', sans-serif;
              resize: vertical; min-height: 80px;
            }
            .buddy-input:focus { border-color: #7C3AED; background: rgba(124,58,237,0.08); box-shadow: 0 0 0 3px rgba(124,58,237,0.15); }
            .buddy-input::placeholder { color: rgba(248,248,255,0.25); }
          `}</style>
          <div style={{
            background: '#0F0F1A',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 20,
            padding: '2rem',
            maxWidth: 450,
            width: '100%',
            animation: 'modalIn 0.25s cubic-bezier(0.34,1.56,0.64,1) forwards',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 1,
              background: 'linear-gradient(90deg,transparent,rgba(124,58,237,0.5),transparent)',
            }} />

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%', margin: '0 auto 1rem',
                background: 'rgba(124,58,237,0.12)',
                border: '1px solid rgba(124,58,237,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem',
              }}>
                🤝
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#F8F8FF', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
                Send Buddy Request
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'rgba(248,248,255,0.5)', lineHeight: 1.6 }}>
                Add a personal message to connect with <strong>{buddyModal.receiverName}</strong>
              </p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.83rem', fontWeight: 600, color: 'rgba(248,248,255,0.5)' }}>
                Personal Message <span style={{ fontWeight: 400, color: 'rgba(248,248,255,0.25)' }}>(optional)</span>
              </label>
              <textarea
                className="buddy-input"
                placeholder="Hey! I love sports too, want to go together?"
                value={buddyModal.message}
                onChange={(e) => setBuddyModal(prev => ({ ...prev, message: e.target.value }))}
                maxLength={200}
                rows={3}
              />
              <div style={{ fontSize: '0.75rem', color: 'rgba(248,248,255,0.3)', textAlign: 'right', marginTop: '0.25rem' }}>
                {buddyModal.message.length}/200
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                onClick={() => setBuddyModal(null)}
                style={{
                  flex: 1, padding: '0.85rem', borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.04)',
                  color: 'rgba(248,248,255,0.6)', fontSize: '0.95rem', fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.04)'}
              >
                Cancel
              </button>
              <button
                onClick={handleSendBuddyRequest}
                disabled={actionLoading === buddyModal.receiverId}
                style={{
                  flex: 1, padding: '0.85rem', borderRadius: 12, border: 'none',
                  background: 'linear-gradient(135deg,#7C3AED,#EC4899)',
                  color: '#fff', fontSize: '0.95rem', fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: '0 4px 20px rgba(124,58,237,0.3)',
                  transition: 'all 0.2s',
                  opacity: actionLoading === buddyModal.receiverId ? 0.6 : 1,
                }}
                onMouseEnter={e => {
                  if (actionLoading !== buddyModal.receiverId) {
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 6px 24px rgba(124,58,237,0.4)';
                  }
                }}
                onMouseLeave={e => {
                  e.target.style.transform = 'none';
                }}
              >
                {actionLoading === buddyModal.receiverId ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal />
    </div>
  );
}
