import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import api from '../utils/api';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  // Load existing notifications from DB on login
  useEffect(() => {
    if (!user) return;
    api.get('/notifications').then(({ data }) => {
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.isRead).length);
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;

    socketRef.current = io('http://localhost:5000', { withCredentials: true });
    socketRef.current.emit('join', user._id);

    socketRef.current.on('notification', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    socketRef.current.on('online_users', (userIds) => {
      setOnlineUsers(new Set(userIds));
    });

    socketRef.current.on('user_online', (userId) => {
      setOnlineUsers((prev) => new Set([...prev, userId]));
    });

    socketRef.current.on('user_offline', (userId) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [user]);

  const markAllRead = () => {
    setUnreadCount(0);
    api.patch('/notifications/read-all');
  };

  const isOnline = (userId) => onlineUsers.has(userId?.toString());

  return (
    <SocketContext.Provider value={{ notifications, unreadCount, markAllRead, setNotifications, onlineUsers, isOnline }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
