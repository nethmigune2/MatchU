import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function GroupChatPage() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState(null);
  const [sending, setSending] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    const load = async () => {
      try {
        const [msgsRes, eventRes] = await Promise.all([
          api.get(`/groupchat/${eventId}/messages`),
          api.get(`/events/${eventId}`),
        ]);
        setMessages(msgsRes.data);
        setEvent(eventRes.data);
      } catch (err) {
        if (err.response?.status === 403) navigate(`/events/${eventId}`);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [eventId]);

  useEffect(() => {
    socketRef.current = io('http://localhost:5000', { withCredentials: true });
    socketRef.current.emit('join', user._id);
    socketRef.current.emit('join_group_chat', eventId);

    socketRef.current.on('receive_group_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    return () => {
      socketRef.current?.emit('leave_group_chat', eventId);
      socketRef.current?.disconnect();
    };
  }, [eventId]);

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setSending(true);
    socketRef.current?.emit('send_group_message', {
      eventId,
      senderId: user._id,
      content: trimmed,
    });
    setInput('');
    setSending(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const categoryColors = {
    sports: '#10B981', music: '#EC4899', tech: '#06B6D4',
    art: '#F59E0B', gaming: '#A78BFA', photography: '#F87171',
    food: '#FB923C', other: '#A78BFA',
  };
  const catColor = categoryColors[event?.category] || '#A78BFA';

  const formatTime = (d) => new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const formatDate = (d) => {
    const date = new Date(d);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return 'Today';
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Group messages by date
  const grouped = messages.reduce((acc, msg) => {
    const key = new Date(msg.createdAt).toDateString();
    if (!acc[key]) acc[key] = [];
    acc[key].push(msg);
    return acc;
  }, {});

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', overflow: 'hidden' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
        .msg-bubble{max-width:72%;padding:0.65rem 0.9rem;border-radius:16px;font-size:0.9rem;line-height:1.5;word-break:break-word;animation:fadeUp 0.2s ease;}
        .msg-mine{background:linear-gradient(135deg,#7C3AED,#6D28D9);color:#fff;border-radius:16px 4px 16px 16px;}
        .msg-other{background:var(--bg-glass);border:1px solid var(--border);color:var(--text);border-radius:4px 16px 16px 16px;}
        .chat-input{flex:1;background:var(--bg-glass);border:1px solid var(--border);border-radius:12px;color:var(--text);padding:0.75rem 1rem;font-size:0.95rem;outline:none;font-family:inherit;resize:none;max-height:120px;}
        .chat-input:focus{border-color:#7C3AED;background:rgba(124,58,237,0.08);}
        .chat-input::placeholder{color:var(--text-3);}
        .send-btn{width:44px;height:44px;border-radius:12px;border:none;background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all 0.2s;box-shadow:0 4px 12px rgba(124,58,237,0.3);}
        .send-btn:hover:not(:disabled){transform:scale(1.05);box-shadow:0 6px 20px rgba(124,58,237,0.45);}
        .send-btn:disabled{opacity:0.4;cursor:not-allowed;}
      `}</style>

      {/* Header */}
      <div style={{ background: 'var(--bg-1)', borderBottom: '1px solid var(--border)', padding: '0.85rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.85rem', flexShrink: 0 }}>
        <button onClick={() => navigate(`/events/${eventId}`)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', padding: '0.3rem', borderRadius: 8, display: 'flex', alignItems: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: `${catColor}20`, border: `1px solid ${catColor}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
          🏟️
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {event?.title || 'Group Chat'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
            {event?.participants?.length || 0} participants · Event group chat
          </div>
        </div>
        <div style={{ display: 'flex' }}>
          {event?.participants?.slice(0, 4).map((p, i) => (
            <div key={p._id || i} style={{ width: 26, height: 26, borderRadius: '50%', background: `hsl(${i * 70 + 200},60%,50%)`, border: '2px solid var(--bg-1)', marginLeft: i > 0 ? -8 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 700, color: '#fff', zIndex: 4 - i }}>
              {(p.name || '?').charAt(0).toUpperCase()}
            </div>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-3)', fontSize: '0.9rem', gap: '0.5rem' }}>
            <div style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid rgba(124,58,237,0.3)', borderTopColor: '#7C3AED', animation: 'spin 0.8s linear infinite' }} />
            Loading messages...
            <style>{`@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}`}</style>
          </div>
        ) : messages.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '0.75rem', color: 'var(--text-3)' }}>
            <div style={{ fontSize: '2.5rem' }}>💬</div>
            <p style={{ fontSize: '0.9rem', textAlign: 'center' }}>No messages yet.<br />Be the first to say something!</p>
          </div>
        ) : (
          Object.entries(grouped).map(([dateKey, msgs]) => (
            <div key={dateKey}>
              {/* Date separator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '1rem 0 0.75rem' }}>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', fontWeight: 600, whiteSpace: 'nowrap' }}>{formatDate(msgs[0].createdAt)}</span>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              </div>
              {msgs.map((msg, i) => {
                const isMe = msg.sender?._id === user?._id;
                const showAvatar = !isMe && (i === 0 || msgs[i - 1]?.sender?._id !== msg.sender?._id);
                return (
                  <div key={msg._id} style={{ display: 'flex', flexDirection: isMe ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    {!isMe && (
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: `hsl(${msg.sender?._id?.charCodeAt(0) * 7 % 360},60%,50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: '#fff', flexShrink: 0, visibility: showAvatar ? 'visible' : 'hidden' }}>
                        {msg.sender?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', maxWidth: '72%' }}>
                      {showAvatar && !isMe && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: '0.2rem', paddingLeft: '0.25rem' }}>{msg.sender?.name}</span>
                      )}
                      <div className={`msg-bubble ${isMe ? 'msg-mine' : 'msg-other'}`}>{msg.content}</div>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-3)', marginTop: '0.2rem', paddingLeft: isMe ? 0 : '0.25rem', paddingRight: isMe ? '0.25rem' : 0 }}>{formatTime(msg.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div style={{ background: 'var(--bg-1)', borderTop: '1px solid var(--border)', padding: '0.85rem 1.25rem', display: 'flex', gap: '0.6rem', alignItems: 'flex-end', flexShrink: 0 }}>
        <textarea
          className="chat-input"
          rows={1}
          placeholder="Message the group..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          maxLength={1000}
        />
        <button className="send-btn" onClick={sendMessage} disabled={!input.trim() || sending}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
    </div>
  );
}
