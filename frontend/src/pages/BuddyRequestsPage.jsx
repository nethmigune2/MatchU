import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';
import { useConfirmModal } from '../components/layout/ConfirmModal';
import { useSocket } from '../context/SocketContext';

export default function BuddyRequestsPage() {
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [tab, setTab] = useState('received');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const toast = useToast();
  const navigate = useNavigate();
  const { confirm, ConfirmModal } = useConfirmModal();
  const { isOnline } = useSocket();

  const fetchRequests = async () => {
    const [recRes, sentRes] = await Promise.all([
      api.get('/buddy/requests/received'),
      api.get('/buddy/requests/sent'),
    ]);
    setReceived(recRes.data);
    setSent(sentRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchRequests(); }, []);

  const respond = async (requestId, status, senderName) => {
    setActionLoading(requestId + status);
    try {
      await api.patch(`/buddy/request/${requestId}/respond`, { status });
      if (status === 'accepted') toast.success(`You and ${senderName} are now buddies! 🎉`);
      else toast.info(`Request from ${senderName} declined`);
      await fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setActionLoading(''); }
  };

  const cancelRequest = async (requestId, receiverName) => {
    const confirmed = await confirm({
      title: 'Cancel buddy request?',
      message: `Your request to ${receiverName} will be removed.`,
      confirmLabel: 'Cancel Request',
      cancelLabel: 'Keep It',
      danger: true,
    });
    if (!confirmed) return;
    setActionLoading(requestId + 'cancel');
    try {
      await api.patch(`/buddy/request/${requestId}/cancel`);
      toast.info('Buddy request cancelled');
      await fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error cancelling request');
    } finally { setActionLoading(''); }
  };

  const getMatchPct = (otherUser, currentUser) => {
    const myInterests = currentUser?.interests || [];
    const theirInterests = otherUser?.interests || [];
    if (!myInterests.length || !theirInterests.length) return 0;
    const shared = theirInterests.filter(i => myInterests.includes(i));
    return Math.round((shared.length / Math.max(myInterests.length, theirInterests.length)) * 100);
  };

  const getSharedInterests = (otherUser, currentUser) => {
    const myInterests = currentUser?.interests || [];
    return (otherUser?.interests || []).filter(i => myInterests.includes(i));
  };

  const getMatchColor = (pct) => {
    if (pct >= 70) return { color: '#10B981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' };
    if (pct >= 40) return { color: '#06B6D4', bg: 'rgba(6,182,212,0.1)', border: 'rgba(6,182,212,0.2)' };
    return { color: '#A78BFA', bg: 'rgba(124,58,237,0.1)', border: 'rgba(124,58,237,0.2)' };
  };

  const statusBadge = (status) => {
    const styles = {
      pending: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', label: 'Pending' },
      accepted: { color: '#10B981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)', label: 'Accepted ✓' },
      rejected: { color: 'var(--text-3)', bg: 'var(--bg-glass-hover)', border: 'var(--border)', label: 'Declined' },
    };
    const s = styles[status] || styles.pending;
    return <span style={{ fontSize: '0.78rem', padding: '0.25rem 0.7rem', borderRadius: 99, background: s.bg, color: s.color, border: `1px solid ${s.border}`, fontWeight: 600 }}>{s.label}</span>;
  };

  const pendingCount = received.filter(r => r.status === 'pending').length;
  const acceptedCount = received.filter(r => r.status === 'accepted').length;
  const currentList = tab === 'received' ? received : sent;

  // Get a stored user for match calculation
  const storedUser = JSON.parse(localStorage.getItem('matchu_user') || '{}');

  return (
    <div className="page fade-up">
      <ConfirmModal />
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        .req-card{background:var(--bg-glass);border:1px solid var(--border);border-radius:20px;padding:1.25rem;transition:all 0.2s;animation:fadeUp 0.4s ease forwards;position:relative;overflow:hidden;}
        .req-card.pending-card{border-color:rgba(124,58,237,0.15);}
        .req-card:hover{border-color:rgba(124,58,237,0.25);}
        .accept-btn{flex:1;background:linear-gradient(135deg,#10B981,#059669);border:none;border-radius:10px;padding:0.7rem;font-size:0.88rem;font-weight:700;color:#fff;cursor:pointer;font-family:inherit;transition:all 0.2s;box-shadow:0 4px 12px rgba(16,185,129,0.3);}
        .accept-btn:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(16,185,129,0.4);}
        .decline-btn{flex:1;background:var(--bg-glass);border:1px solid var(--border);border-radius:10px;padding:0.7rem;font-size:0.88rem;font-weight:600;color:var(--text-2);cursor:pointer;font-family:inherit;transition:all 0.2s;}
        .decline-btn:hover{background:rgba(239,68,68,0.08);border-color:rgba(239,68,68,0.2);color:#FCA5A5;}
        .cancel-btn{padding:0.6rem 1rem;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;font-size:0.82rem;font-weight:600;color:#FCA5A5;cursor:pointer;font-family:inherit;transition:all 0.2s;}
        .cancel-btn:hover{background:rgba(239,68,68,0.15);}
        .chat-btn{padding:0.6rem 1rem;background:linear-gradient(135deg,#7C3AED,#EC4899);border:none;border-radius:10px;font-size:0.82rem;font-weight:700;color:#fff;cursor:pointer;font-family:inherit;box-shadow:0 4px 12px rgba(124,58,237,0.3);text-decoration:none;display:inline-flex;align-items:center;gap:0.4rem;}
        .view-btn{padding:0.6rem 1rem;background:rgba(124,58,237,0.08);border:1px solid rgba(124,58,237,0.2);border-radius:10px;font-size:0.82rem;font-weight:600;color:#A78BFA;cursor:pointer;font-family:inherit;text-decoration:none;display:inline-flex;align-items:center;}
        .tab-btn{padding:0.7rem 1.25rem;background:none;border:none;cursor:pointer;font-size:0.9rem;font-family:inherit;transition:all 0.15s;border-bottom:2px solid transparent;margin-bottom:-1px;font-weight:500;color:var(--text-3);}
        .tab-btn.active{color:var(--text);border-bottom-color:#7C3AED;font-weight:700;}
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.3rem' }}>Buddy Requests</h1>
          <p style={{ color: 'var(--text-3)', fontSize: '0.9rem' }}>
            {pendingCount > 0 ? `${pendingCount} pending request${pendingCount > 1 ? 's' : ''} waiting` : 'Manage your buddy connections'}
          </p>
        </div>

        {/* Stats pills */}
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          {[
            { label: 'Pending', value: pendingCount, color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
            { label: 'Accepted', value: acceptedCount + sent.filter(r => r.status === 'accepted').length, color: '#10B981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' },
            { label: 'Sent', value: sent.length, color: 'var(--text-2)', bg: 'var(--bg-glass)', border: 'var(--border)' },
          ].map(({ label, value, color, bg, border }) => (
            <div key={label} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 12, padding: '0.6rem 1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color, letterSpacing: '-0.02em' }}>{value}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '1px solid var(--border)', marginBottom: '1.5rem', display: 'flex' }}>
        <button className={`tab-btn ${tab === 'received' ? 'active' : ''}`} onClick={() => setTab('received')}>
          Received
          {pendingCount > 0 && <span style={{ marginLeft: '0.5rem', background: 'linear-gradient(135deg,#7C3AED,#EC4899)', color: '#fff', borderRadius: 99, fontSize: '0.7rem', padding: '1px 7px', fontWeight: 700 }}>{pendingCount}</span>}
        </button>
        <button className={`tab-btn ${tab === 'sent' ? 'active' : ''}`} onClick={() => setTab('sent')}>
          Sent ({sent.length})
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2].map(i => <div key={i} style={{ height: 180, borderRadius: 20, background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', animation: 'pulse 1.5s ease-in-out infinite' }} />)}
        </div>
      ) : currentList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-glass)', border: '1px solid var(--bg-glass-hover)', borderRadius: 20 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{tab === 'received' ? '📭' : '📤'}</div>
          <p style={{ color: 'var(--text-3)', marginBottom: '1.25rem', fontSize: '0.95rem' }}>
            {tab === 'received' ? 'No buddy requests received yet.' : "You haven't sent any buddy requests yet."}
          </p>
          <Link to="/events"><button className="btn btn-primary">Browse Events</button></Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {currentList.map((req, idx) => {
            const otherUser = tab === 'received' ? req.sender : req.receiver;
            const matchPct = getMatchPct(otherUser, storedUser);
            const sharedInterests = getSharedInterests(otherUser, storedUser);
            const matchStyle = getMatchColor(matchPct);

            return (
              <div key={req._id} className={`req-card ${req.status === 'pending' ? 'pending-card' : ''}`} style={{ animationDelay: `${idx * 0.05}s` }}>
                {/* Top accent line */}
                {req.status === 'pending' && tab === 'received' && (
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,rgba(124,58,237,0.4),transparent)' }} />
                )}

                {/* Match badge top right */}
                {matchPct > 0 && (
                  <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: matchStyle.bg, border: `1px solid ${matchStyle.border}`, borderRadius: 99, padding: '0.2rem 0.75rem', fontSize: '0.78rem', fontWeight: 700, color: matchStyle.color }}>
                    {matchPct}% match
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                  {/* Avatar */}
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    {otherUser?.profilePhoto ? (
                      <img src={otherUser.profilePhoto} alt={otherUser.name} style={{ width: 48, height: 48, borderRadius: 14, objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: 48, height: 48, borderRadius: 14, background: `hsl(${otherUser?._id?.charCodeAt(0) * 7 % 360 || 240},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
                        {otherUser?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    {/* Online dot */}
                    {isOnline(otherUser?._id) && (
                      <div style={{ position: 'absolute', bottom: -2, right: -2, width: 12, height: 12, borderRadius: '50%', background: '#10B981', border: '2px solid #080812' }} />
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0, paddingRight: matchPct > 0 ? '5rem' : '0' }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.2rem' }}>{otherUser?.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginBottom: '0.3rem' }}>
                      {otherUser?.faculty || 'SLIIT'}{otherUser?.year ? ` · Year ${otherUser.year}` : ''}
                    </div>
                    {isOnline(otherUser?._id) && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.7rem', color: '#10B981', fontWeight: 600, marginBottom: '0.3rem' }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} />
                        Online now
                      </div>
                    )}
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginBottom: '0.6rem' }}>
                      For: <Link to={`/events/${req.event?._id}`} style={{ color: '#A78BFA', fontWeight: 600 }}>{req.event?.title}</Link>
                    </div>

                    {/* Interests — shared highlighted */}
                    <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                      {(otherUser?.interests || []).slice(0, 5).map(interest => {
                        const isShared = sharedInterests.includes(interest);
                        return (
                          <span key={interest} style={{ fontSize: '0.72rem', padding: '0.15rem 0.55rem', borderRadius: 99, background: isShared ? matchStyle.bg : 'var(--bg-glass-hover)', border: `1px solid ${isShared ? matchStyle.border : 'var(--border)'}`, color: isShared ? matchStyle.color : 'var(--text-3)', fontWeight: isShared ? 600 : 400 }}>
                            {isShared ? '✓ ' : ''}{interest}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Match bar */}
                {matchPct > 0 && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-3)', marginBottom: '0.3rem' }}>
                      <span>Compatibility</span>
                      <span style={{ color: matchStyle.color, fontWeight: 600 }}>{sharedInterests.length} shared interest{sharedInterests.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div style={{ height: 5, background: 'var(--bg-glass-hover)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${matchPct}%`, background: matchStyle.color, borderRadius: 99, transition: 'width 0.8s ease' }} />
                    </div>
                  </div>
                )}

                {/* Message */}
                {req.message && (
                  <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: '0 12px 12px 12px', borderLeft: '2px solid rgba(124,58,237,0.4)', padding: '0.6rem 0.9rem', marginBottom: '0.75rem' }}>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-2)', fontStyle: 'italic' }}>"{req.message}"</p>
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {tab === 'received' && req.status === 'pending' ? (
                    <>
                      <button className="accept-btn" onClick={() => respond(req._id, 'accepted', otherUser?.name)} disabled={!!actionLoading}>
                        {actionLoading === req._id + 'accepted' ? '...' : '✓ Accept'}
                      </button>
                      <button className="decline-btn" onClick={() => respond(req._id, 'rejected', otherUser?.name)} disabled={!!actionLoading}>
                        {actionLoading === req._id + 'rejected' ? '...' : 'Decline'}
                      </button>
                      <Link to={`/users/${otherUser?._id}`} className="view-btn">👤 Profile</Link>
                      <Link to={`/events/${req.event?._id}`} className="view-btn">View Event</Link>
                    </>
                  ) : tab === 'sent' && req.status === 'pending' ? (
                    <>
                      {statusBadge(req.status)}
                      <button className="cancel-btn" onClick={() => cancelRequest(req._id, otherUser?.name)} disabled={actionLoading === req._id + 'cancel'}>
                        {actionLoading === req._id + 'cancel' ? 'Cancelling...' : '✕ Cancel Request'}
                      </button>
                    </>
                  ) : req.status === 'accepted' ? (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      {statusBadge(req.status)}
                      <Link to={`/chat/${req._id}`} className="chat-btn">💬 Chat</Link>
                      <Link to={`/users/${otherUser?._id}`} className="view-btn">👤 Profile</Link>
                    </div>
                  ) : statusBadge(req.status)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
