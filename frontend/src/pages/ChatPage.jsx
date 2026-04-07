import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const QUICK_REPLIES = ['Hey! 👋', 'Sure!', 'See you there! 🎉', "Can't wait!", 'Sounds good 👍'];

export default function ChatPage() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [buddy, setBuddy] = useState(null);
  const [event, setEvent] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  useEffect(() => {
    const loadChat = async () => {
      try {
        const [msgsRes, receivedRes, sentRes] = await Promise.all([
          api.get(`/chat/${roomId}/messages`),
          api.get('/buddy/requests/received'),
          api.get('/buddy/requests/sent'),
        ]);
        setMessages(msgsRes.data);
        const allRequests = [...receivedRes.data, ...sentRes.data];
        const request = allRequests.find(r => r._id?.toString() === roomId?.toString());
        if (request) {
          const currentUserId = user?._id?.toString();
          const senderId = request.sender?._id?.toString();
          const isSender = senderId === currentUserId;
          setBuddy(isSender ? request.receiver : request.sender);
          setEvent(request.event);
        }
      } catch (err) {
        if (err.response?.status === 403) navigate('/my-buddies');
      } finally {
        setLoading(false);
      }
    };
    loadChat();
  }, [roomId]);

  useEffect(() => {
    if (!user) return;
    socketRef.current = io('http://localhost:5000', { withCredentials: true });
    socketRef.current.emit('join', user._id);
    socketRef.current.emit('join_chat', roomId);
    socketRef.current.on('receive_message', (message) => {
      setMessages(prev => {
        if (prev.find(m => m._id?.toString() === message._id?.toString())) return prev;
        // Remove the matching optimistic placeholder so it isn't duplicated
        const isMine = message.sender?._id?.toString() === user?._id?.toString();
        let filtered = prev;
        if (isMine) {
          const idx = prev.findIndex(m => m.isOptimistic && m.content === message.content);
          if (idx !== -1) filtered = [...prev.slice(0, idx), ...prev.slice(idx + 1)];
        }
        return [...filtered, message];
      });
    });
    socketRef.current.on('user_typing', ({ userName, isTyping }) => {
      if (userName !== user.name) setIsTyping(isTyping);
    });
    return () => {
      socketRef.current?.emit('leave_chat', roomId);
      socketRef.current?.disconnect();
    };
  }, [roomId, user]);

  const handleSend = async (content = input) => {
    const text = content.trim();
    if (!text || sending || !buddy?._id) return;
    setInput('');
    setShowQuickReplies(false);
    setSending(true);
    const optimistic = {
      _id: `temp_${Date.now()}`,
      content: text,
      sender: { _id: user._id, name: user.name },
      createdAt: new Date().toISOString(),
      isOptimistic: true,
    };
    setMessages(prev => [...prev, optimistic]);
    try {
      socketRef.current?.emit('send_message', { roomId, senderId: user._id, receiverId: buddy?._id, content: text });
    } catch {
      setMessages(prev => prev.filter(m => m._id !== optimistic._id));
      setInput(text);
    } finally { setSending(false); }
    socketRef.current?.emit('typing', { roomId, userName: user.name, isTyping: false });
    inputRef.current?.focus();
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    socketRef.current?.emit('typing', { roomId, userName: user.name, isTyping: true });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('typing', { roomId, userName: user.name, isTyping: false });
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const isMyMessage = (msg) => {
    const senderId = msg.sender?._id?.toString() || msg.sender?.toString();
    return senderId === user?._id?.toString();
  };

  const formatTime = (dateStr) => new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const groupedMessages = messages.reduce((groups, msg) => {
    const date = formatDate(msg.createdAt);
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#080812' }}>
      <div style={{ textAlign: 'center', color: 'rgba(248,248,255,0.4)' }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid rgba(124,58,237,0.3)', borderTopColor: '#7C3AED', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        Loading chat...
        <style>{`@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}`}</style>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)', background: '#080812' }}>
      <style>{`
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
        @keyframes bounce{0%,80%,100%{transform:scale(0);}40%{transform:scale(1);}}
        @keyframes slideUp{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}
        .msg-input{flex:1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:14px;color:#F8F8FF;padding:0.85rem 1rem;font-size:0.95rem;outline:none;resize:none;font-family:inherit;transition:all 0.2s;max-height:120px;}
        .msg-input:focus{border-color:#7C3AED;background:rgba(124,58,237,0.08);box-shadow:0 0 0 3px rgba(124,58,237,0.12);}
        .msg-input::placeholder{color:rgba(248,248,255,0.25);}
        .send-btn{width:44px;height:44px;border-radius:12px;border:none;background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s;flex-shrink:0;box-shadow:0 4px 12px rgba(124,58,237,0.3);}
        .send-btn:hover:not(:disabled){transform:scale(1.08);}
        .send-btn:disabled{opacity:0.4;cursor:not-allowed;}
        .typing-dot{width:7px;height:7px;border-radius:50%;background:#A78BFA;display:inline-block;}
        .quick-reply-btn{padding:0.4rem 0.85rem;border-radius:99px;border:1px solid rgba(124,58,237,0.3);background:rgba(124,58,237,0.08);color:#A78BFA;font-size:0.82rem;cursor:pointer;font-family:inherit;transition:all 0.2s;white-space:nowrap;}
        .quick-reply-btn:hover{background:rgba(124,58,237,0.15);border-color:rgba(124,58,237,0.5);}
      `}</style>

      {/* Chat header */}
      <div style={{ background: 'rgba(15,15,26,0.95)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0.85rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', backdropFilter: 'blur(20px)' }}>
        <button onClick={() => navigate('/my-buddies')} style={{ background: 'none', border: 'none', color: 'rgba(248,248,255,0.4)', cursor: 'pointer', fontSize: '1.2rem', padding: '0.25rem', display: 'flex', alignItems: 'center' }}>←</button>

        {/* Buddy avatar */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          {buddy?.profilePhoto ? (
            <img src={buddy.profilePhoto} alt={buddy.name} style={{ width: 42, height: 42, borderRadius: 12, objectFit: 'cover', border: '2px solid rgba(124,58,237,0.4)' }} />
          ) : (
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem', color: '#fff' }}>
              {buddy?.name?.charAt(0).toUpperCase() || '?'}
            </div>
          )}
          <div style={{ position: 'absolute', bottom: -2, right: -2, width: 12, height: 12, borderRadius: '50%', background: '#10B981', border: '2px solid #080812' }} />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#F8F8FF' }}>{buddy?.name || 'Loading...'}</div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(248,248,255,0.35)', marginTop: '0.1rem' }}>
            {isTyping ? <span style={{ color: '#A78BFA' }}>typing...</span>
              : <span style={{ color: '#10B981' }}>● Online</span>}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {event && (
            <Link to={`/events/${event._id}`} style={{ fontSize: '0.78rem', color: '#A78BFA', fontWeight: 600, padding: '0.3rem 0.7rem', background: 'rgba(124,58,237,0.1)', borderRadius: 8, border: '1px solid rgba(124,58,237,0.2)' }}>
              📅 {event.title?.slice(0, 20)}{event.title?.length > 20 ? '...' : ''}
            </Link>
          )}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
        {messages.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
            <div style={{ width: 72, height: 72, borderRadius: 22, background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>💬</div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: '#F8F8FF', fontWeight: 700, marginBottom: '0.3rem', fontSize: '1.1rem' }}>Start chatting with {buddy?.name || 'your buddy'}!</p>
              <p style={{ color: 'rgba(248,248,255,0.35)', fontSize: '0.88rem' }}>You're event buddies — say hi! 👋</p>
            </div>
            {/* Quick reply suggestions for empty state */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
              {QUICK_REPLIES.map(qr => (
                <button key={qr} className="quick-reply-btn" onClick={() => handleSend(qr)}>{qr}</button>
              ))}
            </div>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date}>
              {/* Date separator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1rem 0' }}>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
                <span style={{ fontSize: '0.72rem', color: 'rgba(248,248,255,0.25)', fontWeight: 600, padding: '0.2rem 0.75rem', background: 'rgba(255,255,255,0.04)', borderRadius: 99 }}>{date}</span>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
              </div>

              {msgs.map((msg, i) => {
                const isMe = isMyMessage(msg);
                const prevMsg = msgs[i - 1];
                const nextMsg = msgs[i + 1];
                const prevSenderId = prevMsg?.sender?._id?.toString() || prevMsg?.sender?.toString();
                const nextSenderId = nextMsg?.sender?._id?.toString() || nextMsg?.sender?.toString();
                const currSenderId = msg.sender?._id?.toString() || msg.sender?.toString();
                const isFirstInGroup = prevSenderId !== currSenderId;
                const isLastInGroup = nextSenderId !== currSenderId;

                return (
                  <div key={msg._id} style={{ display: 'flex', flexDirection: isMe ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: '0.5rem', marginBottom: isLastInGroup ? '0.85rem' : '0.15rem', animation: 'fadeUp 0.2s ease forwards' }}>
                    {/* Avatar — only on last in group */}
                    {!isMe && (
                      <div style={{ width: 30, height: 30, borderRadius: 9, flexShrink: 0, visibility: isLastInGroup ? 'visible' : 'hidden', overflow: 'hidden' }}>
                        {buddy?.profilePhoto ? (
                          <img src={buddy.profilePhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#06B6D4,#7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, color: '#fff' }}>
                            {buddy?.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                    )}

                    <div style={{ maxWidth: '65%' }}>
                      {/* Sender name for first in group (not me) */}
                      {!isMe && isFirstInGroup && (
                        <div style={{ fontSize: '0.72rem', color: 'rgba(248,248,255,0.35)', marginBottom: '0.25rem', paddingLeft: '0.5rem' }}>{buddy?.name}</div>
                      )}
                      <div style={{
                        padding: '0.7rem 1rem',
                        borderRadius: isMe ? (isFirstInGroup ? '18px 18px 4px 18px' : '18px 4px 4px 18px') : (isFirstInGroup ? '18px 18px 18px 4px' : '4px 18px 18px 4px'),
                        background: isMe ? 'linear-gradient(135deg,#7C3AED,#EC4899)' : 'rgba(255,255,255,0.08)',
                        border: isMe ? 'none' : '1px solid rgba(255,255,255,0.09)',
                        color: '#F8F8FF',
                        fontSize: '0.92rem',
                        lineHeight: 1.5,
                        wordBreak: 'break-word',
                        opacity: msg.isOptimistic ? 0.7 : 1,
                        boxShadow: isMe ? '0 4px 16px rgba(124,58,237,0.3)' : 'none',
                      }}>
                        {msg.content}
                      </div>
                      {isLastInGroup && (
                        <div style={{ fontSize: '0.65rem', color: 'rgba(248,248,255,0.2)', marginTop: '0.25rem', textAlign: isMe ? 'right' : 'left', paddingLeft: isMe ? 0 : '0.5rem' }}>
                          {formatTime(msg.createdAt)}
                          {isMe && msg.isOptimistic && ' · Sending...'}
                          {isMe && !msg.isOptimistic && ' · Sent'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <div style={{ width: 30, height: 30, borderRadius: 9, background: 'linear-gradient(135deg,#06B6D4,#7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
              {buddy?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ padding: '0.65rem 1rem', borderRadius: '18px 18px 18px 4px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.09)', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
              {[0, 0.2, 0.4].map((delay, i) => (
                <div key={i} className="typing-dot" style={{ animation: `bounce 1.4s ${delay}s ease-in-out infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick replies */}
      {showQuickReplies && (
        <div style={{ padding: '0.6rem 1.5rem', background: 'rgba(15,15,26,0.95)', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '0.5rem', overflowX: 'auto', animation: 'slideUp 0.2s ease' }}>
          {QUICK_REPLIES.map(qr => (
            <button key={qr} className="quick-reply-btn" onClick={() => handleSend(qr)}>{qr}</button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '1rem 1.5rem', background: 'rgba(15,15,26,0.95)', borderTop: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)' }}>
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-end', maxWidth: 900, margin: '0 auto' }}>
          {/* Quick reply toggle */}
          <button onClick={() => setShowQuickReplies(!showQuickReplies)} style={{ width: 44, height: 44, borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: showQuickReplies ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.04)', color: showQuickReplies ? '#A78BFA' : 'rgba(248,248,255,0.4)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0, transition: 'all 0.2s' }}>
            ⚡
          </button>
          <textarea
            ref={inputRef}
            className="msg-input"
            placeholder={`Message ${buddy?.name || 'your buddy'}...`}
            value={input}
            onChange={handleTyping}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button className="send-btn" onClick={() => handleSend()} disabled={!input.trim() || sending}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
        <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'rgba(248,248,255,0.15)', marginTop: '0.4rem' }}>Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
