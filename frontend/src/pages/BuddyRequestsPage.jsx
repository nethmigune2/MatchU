import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function BuddyRequestsPage() {
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [tab, setTab] = useState('received');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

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

  const respond = async (requestId, status) => {
    setActionLoading(requestId + status);
    try {
      await api.patch(`/buddy/request/${requestId}/respond`, { status });
      await fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally { setActionLoading(''); }
  };

  const statusBadge = (status) => {
    const styles = {
      pending: { color: 'var(--warning)', bg: 'rgba(245,158,11,0.1)' },
      accepted: { color: 'var(--success)', bg: 'rgba(34,197,94,0.1)' },
      rejected: { color: 'var(--text-muted)', bg: 'rgba(255,255,255,0.05)' },
    };
    const s = styles[status] || styles.pending;
    return (
      <span style={{ fontSize: '0.78rem', padding: '0.2rem 0.6rem', borderRadius: '99px', background: s.bg, color: s.color, fontWeight: 600, textTransform: 'capitalize' }}>
        {status}
      </span>
    );
  };

  const currentList = tab === 'received' ? received : sent;

  return (
    <div className="page fade-in">
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem' }}>Buddy Requests</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0' }}>
        {[{ key: 'received', label: `Received (${received.filter(r => r.status === 'pending').length})` },
          { key: 'sent', label: `Sent (${sent.length})` }].map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)}
            style={{
              padding: '0.65rem 1.2rem', background: 'none', border: 'none', cursor: 'pointer',
              color: tab === key ? 'var(--text)' : 'var(--text-muted)', fontWeight: tab === key ? 700 : 400,
              borderBottom: `2px solid ${tab === key ? 'var(--primary)' : 'transparent'}`,
              fontSize: '0.9rem', transition: 'all 0.15s', marginBottom: -1,
            }}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
      ) : currentList.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            {tab === 'received' ? 'No buddy requests received yet.' : 'You haven\'t sent any buddy requests yet.'}
          </p>
          <Link to="/events" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Events</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {currentList.map((req) => {
            const otherUser = tab === 'received' ? req.sender : req.receiver;
            return (
              <div key={req._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                {/* Avatar */}
                <div className="avatar">{otherUser?.name?.charAt(0).toUpperCase()}</div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>{otherUser?.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                    For event: <Link to={`/events/${req.event?._id}`} style={{ color: 'var(--primary-light)' }}>{req.event?.title}</Link>
                  </div>
                  <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                    {otherUser?.interests?.slice(0, 4).map(i => (
                      <span key={i} className="tag" style={{ fontSize: '0.7rem' }}>{i}</span>
                    ))}
                  </div>
                  {req.message && (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.4rem', fontStyle: 'italic' }}>"{req.message}"</p>
                  )}
                </div>

                {/* Status / Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexShrink: 0 }}>
                  {tab === 'received' && req.status === 'pending' ? (
                    <>
                      <button onClick={() => respond(req._id, 'accepted')}
                        className="btn btn-success btn-sm"
                        disabled={!!actionLoading}>
                        {actionLoading === req._id + 'accepted' ? '...' : '✓ Accept'}
                      </button>
                      <button onClick={() => respond(req._id, 'rejected')}
                        className="btn btn-outline btn-sm"
                        disabled={!!actionLoading}>
                        {actionLoading === req._id + 'rejected' ? '...' : 'Decline'}
                      </button>
                    </>
                  ) : (
                    statusBadge(req.status)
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
