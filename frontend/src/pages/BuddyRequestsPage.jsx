import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';
import { useConfirmModal } from "../components/layout/ConfirmModal";

export default function BuddyRequestsPage() {
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [tab, setTab] = useState('received');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const toast = useToast();
  const { confirm, ConfirmModal } = useConfirmModal();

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
      if (status === 'accepted') {
        toast.success(`You and ${senderName} are now buddies! 🎉`);
      } else {
        toast.info(`Request from ${senderName} declined`);
      }
      await fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setActionLoading(''); }
  };

  const cancelRequest = async (requestId, receiverName) => {
    const confirmed = await confirm({
      title: 'Cancel buddy request?',
      message: `Your request to ${receiverName} will be removed. You can send a new one later.`,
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

  const statusBadge = (status) => {
    const styles = {
      pending:  { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.2)',  label: 'Pending'     },
      accepted: { color: '#10B981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.2)',  label: 'Accepted ✓'  },
      rejected: { color: 'rgba(248,248,255,0.3)', bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.08)', label: 'Declined' },
    };
    const s = styles[status] || styles.pending;
    return (
      <span style={{ fontSize: '0.78rem', padding: '0.25rem 0.7rem', borderRadius: 99, background: s.bg, color: s.color, border: `1px solid ${s.border}`, fontWeight: 600 }}>
        {s.label}
      </span>
    );
  };

  const pendingCount = received.filter(r => r.status === 'pending').length;
  const currentList = tab === 'received' ? received : sent;

  return (
    <div className="page fade-up">
      <ConfirmModal />
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
        .request-card{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.07);border-radius:18px;padding:1.25rem;transition:border-color 0.2s;animation:fadeUp 0.4s ease forwards;}
        .request-card:hover{border-color:rgba(124,58,237,0.2);}
        .accept-btn{flex:1;background:linear-gradient(135deg,#10B981,#059669);border:none;border-radius:10px;padding:0.7rem;font-size:0.88rem;font-weight:700;color:#fff;cursor:pointer;font-family:inherit;transition:all 0.2s;box-shadow:0 4px 12px rgba(16,185,129,0.3);}
        .accept-btn:hover{transform:translateY(-1px);}
        .decline-btn{flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:0.7rem;font-size:0.88rem;font-weight:600;color:rgba(248,248,255,0.5);cursor:pointer;font-family:inherit;transition:all 0.2s;}
        .decline-btn:hover{background:rgba(239,68,68,0.08);border-color:rgba(239,68,68,0.2);color:#FCA5A5;}
        .cancel-btn{padding:0.6rem 1rem;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;font-size:0.82rem;font-weight:600;color:#FCA5A5;cursor:pointer;font-family:inherit;transition:all 0.2s;}
        .cancel-btn:hover{background:rgba(239,68,68,0.15);}
        .chat-btn{padding:0.6rem 1rem;background:linear-gradient(135deg,#7C3AED,#EC4899);border:none;border-radius:10px;font-size:0.82rem;font-weight:700;color:#fff;cursor:pointer;font-family:inherit;transition:all 0.2s;box-shadow:0 4px 12px rgba(124,58,237,0.3);text-decoration:none;display:inline-flex;align-items:center;gap:0.4rem;}
        .chat-btn:hover{transform:translateY(-1px);}
        .tab-btn{padding:0.7rem 1.25rem;background:none;border:none;cursor:pointer;font-size:0.9rem;font-family:inherit;transition:all 0.15s;border-bottom:2px solid transparent;margin-bottom:-1px;font-weight:500;color:rgba(248,248,255,0.4);}
        .tab-btn.active{color:#F8F8FF;border-bottom-color:#7C3AED;font-weight:700;}
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.3rem' }}>Buddy Requests</h1>
        <p style={{ color: 'rgba(248,248,255,0.4)', fontSize: '0.9rem' }}>
          {pendingCount > 0 ? `${pendingCount} pending request${pendingCount > 1 ? 's' : ''} waiting` : 'Manage your buddy connections'}
        </p>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', marginBottom: '1.5rem', display: 'flex' }}>
        <button className={`tab-btn ${tab === 'received' ? 'active' : ''}`} onClick={() => setTab('received')}>
          Received
          {pendingCount > 0 && (
            <span style={{ marginLeft: '0.5rem', background: 'linear-gradient(135deg,#7C3AED,#EC4899)', color: '#fff', borderRadius: 99, fontSize: '0.7rem', padding: '1px 7px', fontWeight: 700 }}>
              {pendingCount}
            </span>
          )}
        </button>
        <button className={`tab-btn ${tab === 'sent' ? 'active' : ''}`} onClick={() => setTab('sent')}>
          Sent ({sent.length})
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2].map(i => (
            <div key={i} style={{ height: 100, borderRadius: 18, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : currentList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{tab === 'received' ? '📭' : '📤'}</div>
          <p style={{ color: 'rgba(248,248,255,0.35)', marginBottom: '1.25rem', fontSize: '0.95rem' }}>
            {tab === 'received' ? 'No buddy requests received yet.' : "You haven't sent any buddy requests yet."}
          </p>
          <Link to="/events"><button className="btn btn-primary">Browse Events</button></Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {currentList.map((req, idx) => {
            const otherUser = tab === 'received' ? req.sender : req.receiver;
            return (
              <div key={req._id} className="request-card" style={{ animationDelay: `${idx * 0.05}s` }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  {/* Avatar */}
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `hsl(${otherUser?._id?.charCodeAt(0) * 7 % 360 || 240},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                    {otherUser?.name?.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.2rem' }}>{otherUser?.name}</div>
                    <div style={{ fontSize: '0.82rem', color: 'rgba(248,248,255,0.35)', marginBottom: '0.5rem' }}>
                      For:{' '}
                      <Link to={`/events/${req.event?._id}`} style={{ color: '#A78BFA', fontWeight: 600 }}>
                        {req.event?.title}
                      </Link>
                    </div>
                    <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                      {otherUser?.interests?.slice(0, 4).map(i => (
                        <span key={i} style={{ fontSize: '0.72rem', padding: '0.15rem 0.55rem', borderRadius: 99, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(248,248,255,0.4)' }}>{i}</span>
                      ))}
                    </div>
                    {req.message && (
                      <p style={{ fontSize: '0.82rem', color: 'rgba(248,248,255,0.4)', marginTop: '0.5rem', fontStyle: 'italic', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 8, borderLeft: '2px solid rgba(124,58,237,0.4)' }}>
                        "{req.message}"
                      </p>
                    )}
                  </div>

                  {/* Status / Actions */}
                  <div style={{ flexShrink: 0 }}>
                    {tab === 'received' && req.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: '0.5rem', minWidth: 200 }}>
                        <button className="accept-btn" onClick={() => respond(req._id, 'accepted', otherUser?.name)} disabled={!!actionLoading}>
                          {actionLoading === req._id + 'accepted' ? '...' : '✓ Accept'}
                        </button>
                        <button className="decline-btn" onClick={() => respond(req._id, 'rejected', otherUser?.name)} disabled={!!actionLoading}>
                          {actionLoading === req._id + 'rejected' ? '...' : 'Decline'}
                        </button>
                      </div>
                    ) : tab === 'sent' && req.status === 'pending' ? (
                      <button className="cancel-btn" onClick={() => cancelRequest(req._id, otherUser?.name)} disabled={actionLoading === req._id + 'cancel'}>
                        {actionLoading === req._id + 'cancel' ? 'Cancelling...' : '✕ Cancel Request'}
                      </button>
                    ) : req.status === 'accepted' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                        {statusBadge(req.status)}
                        <Link to={`/chat/${req._id}`} className="chat-btn">
                          💬 Chat
                        </Link>
                      </div>
                    ) : (
                      statusBadge(req.status)
                    )}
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
