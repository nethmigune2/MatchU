import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../utils/api';

const TABS = ['overview', 'users', 'events', 'buddies'];

const categoryColors = {
  sports: '#10B981', music: '#EC4899', tech: '#06B6D4',
  art: '#F59E0B', gaming: '#A78BFA', photography: '#F87171',
  food: '#FB923C', other: '#888',
};

function Avatar({ user, size = 32 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0, overflow: 'hidden',
      background: user?.profilePhoto ? 'transparent' : 'linear-gradient(135deg,#7C3AED,#EC4899)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 600, fontSize: size * 0.4,
    }}>
      {user?.profilePhoto
        ? <img src={user.profilePhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : user?.name?.[0]?.toUpperCase()}
    </div>
  );
}

export default function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [buddies, setBuddies] = useState({ pending: [], accepted: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [buddyView, setBuddyView] = useState('pending');

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/dashboard'); return; }
    fetchAll();
  }, [user]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [s, u, e, b] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/events'),
        api.get('/admin/buddies'),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setEvents(e.data);
      setBuddies(b.data);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This also removes their events and buddy connections.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success(`${name} deleted`);
      setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const deleteEvent = async (id, title) => {
    if (!window.confirm(`Delete event "${title}"?`)) return;
    try {
      await api.delete(`/admin/events/${id}`);
      setEvents(prev => prev.filter(e => e._id !== id));
      toast.success(`"${title}" deleted`);
      setStats(prev => ({ ...prev, totalEvents: prev.totalEvents - 1 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete event');
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const filteredEvents = events.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    (e.createdBy?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  const shownBuddies = buddyView === 'pending' ? buddies.pending : buddies.accepted;
  const filteredBuddies = shownBuddies.filter(r =>
    r.sender?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.receiver?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.event?.title?.toLowerCase().includes(search.toLowerCase())
  );

  if (!user?.isAdmin) return null;

  const cell = { padding: '12px 16px' };
  const th = { padding: '12px 16px', textAlign: 'left', fontSize: 12, color: 'var(--text-3)', fontWeight: 600, whiteSpace: 'nowrap' };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '24px 20px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>⚡</div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Admin Panel</h1>
          </div>
          <p style={{ color: 'var(--text-2)', fontSize: 14 }}>Manage users, events and buddy connections</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 28, borderBottom: '1px solid var(--border)' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => { setTab(t); setSearch(''); }} style={{
              padding: '8px 20px', background: 'none', border: 'none',
              borderBottom: tab === t ? '2px solid #7C3AED' : '2px solid transparent',
              color: tab === t ? '#A78BFA' : 'var(--text-2)',
              cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 14,
              fontWeight: tab === t ? 600 : 400, textTransform: 'capitalize',
              marginBottom: -1, transition: 'color 0.2s',
            }}>
              {t}
              {t === 'buddies' && stats && (
                <span style={{ marginLeft: 6, fontSize: 11, padding: '1px 6px', borderRadius: 20, background: 'rgba(245,158,11,0.2)', color: '#F59E0B' }}>
                  {stats.pendingRequests} pending
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', color: 'var(--text-3)', padding: 60, fontSize: 15 }}>Loading…</div>
        ) : (
          <>
            {/* OVERVIEW */}
            {tab === 'overview' && stats && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, marginBottom: 32 }}>
                  {[
                    { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: '#7C3AED' },
                    { label: 'Total Events', value: stats.totalEvents, icon: '📅', color: '#06B6D4' },
                    { label: 'Active Buddies', value: stats.totalBuddies, icon: '🤝', color: '#10B981' },
                    { label: 'Pending Requests', value: stats.pendingRequests, icon: '⏳', color: '#F59E0B' },
                  ].map(({ label, value, icon, color }) => (
                    <div key={label} style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{icon}</div>
                      <div>
                        <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>{value}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>{label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {/* Recent Users */}
                  <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 20 }}>
                    <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 14, fontSize: 15 }}>Recent Users</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {users.slice(0, 5).map(u => (
                        <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <Avatar user={u} size={34} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ color: 'var(--text)', fontSize: 14, fontWeight: 500 }}>{u.name}</div>
                            <div style={{ color: 'var(--text-3)', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>{new Date(u.createdAt).toLocaleDateString()}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pending requests preview */}
                  <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 20 }}>
                    <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 14, fontSize: 15 }}>Pending Buddy Requests</h3>
                    {buddies.pending.length === 0 ? (
                      <p style={{ color: 'var(--text-3)', fontSize: 13 }}>No pending requests</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {buddies.pending.slice(0, 5).map(r => (
                          <div key={r._id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Avatar user={r.sender} size={28} />
                            <span style={{ color: 'var(--text-3)', fontSize: 12 }}>→</span>
                            <Avatar user={r.receiver} size={28} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ color: 'var(--text)', fontSize: 13 }}>{r.sender?.name} → {r.receiver?.name}</div>
                              <div style={{ color: 'var(--text-3)', fontSize: 11 }}>{r.event?.title}</div>
                            </div>
                          </div>
                        ))}
                        {buddies.pending.length > 5 && (
                          <button onClick={() => setTab('buddies')} style={{ background: 'none', border: 'none', color: '#A78BFA', cursor: 'pointer', fontSize: 13, textAlign: 'left', padding: 0 }}>
                            +{buddies.pending.length - 5} more — view all →
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* USERS */}
            {tab === 'users' && (
              <div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                  <input type="text" placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 'var(--r-sm)', background: 'var(--bg-1)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 14, outline: 'none' }} />
                  <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-3)', fontSize: 13 }}>{filteredUsers.length} result{filteredUsers.length !== 1 ? 's' : ''}</div>
                </div>
                <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        {['User', 'Email', 'Faculty / Year', 'Verified', 'Joined', ''].map(h => <th key={h} style={th}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u, i) => (
                        <tr key={u._id} style={{ borderBottom: i < filteredUsers.length - 1 ? '1px solid var(--border)' : 'none' }}>
                          <td style={cell}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <Avatar user={u} size={32} />
                              <div>
                                <div style={{ color: 'var(--text)', fontSize: 14, fontWeight: 500 }}>{u.name}</div>
                                {u.isAdmin && <span style={{ fontSize: 10, color: '#A78BFA' }}>admin</span>}
                              </div>
                            </div>
                          </td>
                          <td style={{ ...cell, color: 'var(--text-2)', fontSize: 13 }}>{u.email}</td>
                          <td style={{ ...cell, color: 'var(--text-2)', fontSize: 13 }}>{u.faculty || '—'}{u.year ? ` · Y${u.year}` : ''}</td>
                          <td style={cell}>
                            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: u.isVerified ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.12)', color: u.isVerified ? '#10B981' : '#EF4444' }}>
                              {u.isVerified ? 'Verified' : 'Unverified'}
                            </span>
                          </td>
                          <td style={{ ...cell, color: 'var(--text-3)', fontSize: 12, whiteSpace: 'nowrap' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td style={{ ...cell, textAlign: 'right' }}>
                            {!u.isAdmin && (
                              <button onClick={() => deleteUser(u._id, u.name)} style={{ padding: '5px 12px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#EF4444', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 12 }}>Delete</button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredUsers.length === 0 && <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center', color: 'var(--text-3)', fontSize: 14 }}>No users found</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* EVENTS */}
            {tab === 'events' && (
              <div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                  <input type="text" placeholder="Search by title or creator…" value={search} onChange={e => setSearch(e.target.value)}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 'var(--r-sm)', background: 'var(--bg-1)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 14, outline: 'none' }} />
                  <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-3)', fontSize: 13 }}>{filteredEvents.length} result{filteredEvents.length !== 1 ? 's' : ''}</div>
                </div>
                <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        {['Event', 'Category', 'Date', 'Participants', 'Created by', ''].map(h => <th key={h} style={th}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEvents.map((e, i) => (
                        <tr key={e._id} style={{ borderBottom: i < filteredEvents.length - 1 ? '1px solid var(--border)' : 'none' }}>
                          <td style={cell}>
                            <div style={{ color: 'var(--text)', fontSize: 14, fontWeight: 500 }}>{e.title}</div>
                            <div style={{ color: 'var(--text-3)', fontSize: 12, marginTop: 2 }}>{e.location}</div>
                          </td>
                          <td style={cell}>
                            <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, background: `${categoryColors[e.category] || '#888'}22`, color: categoryColors[e.category] || '#888' }}>{e.category}</span>
                          </td>
                          <td style={{ ...cell, color: 'var(--text-2)', fontSize: 13, whiteSpace: 'nowrap' }}>{new Date(e.date).toLocaleDateString()}</td>
                          <td style={{ ...cell, color: 'var(--text-2)', fontSize: 13 }}>{e.participants?.length || 0} / {e.maxParticipants}</td>
                          <td style={{ ...cell, color: 'var(--text-2)', fontSize: 13 }}>{e.createdBy?.name || '—'}</td>
                          <td style={{ ...cell, textAlign: 'right' }}>
                            <button onClick={() => deleteEvent(e._id, e.title)} style={{ padding: '5px 12px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#EF4444', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 12 }}>Delete</button>
                          </td>
                        </tr>
                      ))}
                      {filteredEvents.length === 0 && <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center', color: 'var(--text-3)', fontSize: 14 }}>No events found</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BUDDIES */}
            {tab === 'buddies' && (
              <div>
                {/* Sub-toggle */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                  {['pending', 'accepted'].map(v => (
                    <button key={v} onClick={() => { setBuddyView(v); setSearch(''); }} style={{
                      padding: '7px 18px', borderRadius: 20, border: '1px solid',
                      borderColor: buddyView === v ? '#7C3AED' : 'var(--border)',
                      background: buddyView === v ? 'rgba(124,58,237,0.15)' : 'transparent',
                      color: buddyView === v ? '#A78BFA' : 'var(--text-2)',
                      cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500,
                      textTransform: 'capitalize',
                    }}>
                      {v === 'pending' ? `⏳ Pending (${buddies.pending.length})` : `🤝 Active Buddies (${buddies.accepted.length})`}
                    </button>
                  ))}
                  <input type="text" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
                    style={{ marginLeft: 'auto', padding: '7px 14px', borderRadius: 'var(--r-sm)', background: 'var(--bg-1)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13, outline: 'none', width: 200 }} />
                </div>

                <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        {['From', 'To', 'Event', buddyView === 'pending' ? 'Requested' : 'Connected', 'Message'].map(h => <th key={h} style={th}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBuddies.map((r, i) => (
                        <tr key={r._id} style={{ borderBottom: i < filteredBuddies.length - 1 ? '1px solid var(--border)' : 'none' }}>
                          <td style={cell}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <Avatar user={r.sender} size={30} />
                              <span style={{ color: 'var(--text)', fontSize: 13 }}>{r.sender?.name}</span>
                            </div>
                          </td>
                          <td style={cell}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <Avatar user={r.receiver} size={30} />
                              <span style={{ color: 'var(--text)', fontSize: 13 }}>{r.receiver?.name}</span>
                            </div>
                          </td>
                          <td style={cell}>
                            <div style={{ color: 'var(--text)', fontSize: 13 }}>{r.event?.title || '—'}</div>
                            {r.event?.category && (
                              <span style={{ fontSize: 10, padding: '1px 7px', borderRadius: 20, background: `${categoryColors[r.event.category] || '#888'}22`, color: categoryColors[r.event.category] || '#888' }}>{r.event.category}</span>
                            )}
                          </td>
                          <td style={{ ...cell, color: 'var(--text-3)', fontSize: 12, whiteSpace: 'nowrap' }}>
                            {new Date(buddyView === 'pending' ? r.createdAt : r.updatedAt).toLocaleDateString()}
                          </td>
                          <td style={{ ...cell, color: 'var(--text-2)', fontSize: 12, maxWidth: 180 }}>
                            {r.message || <span style={{ color: 'var(--text-3)' }}>—</span>}
                          </td>
                        </tr>
                      ))}
                      {filteredBuddies.length === 0 && (
                        <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)', fontSize: 14 }}>
                          {buddyView === 'pending' ? 'No pending requests' : 'No active buddy connections yet'}
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
