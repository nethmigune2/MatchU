const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);

// ── FIX: More permissive CORS for Socket.io ──
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.set('io', io);

// Routes
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/users',         require('./routes/users'));
app.use('/api/events',        require('./routes/events'));
app.use('/api/buddy',         require('./routes/buddy'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/chat',          require('./routes/chat'));

app.get('/', (req, res) => res.json({ message: 'MatchU API is running 🚀' }));

// ── Socket.io ──────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  // Join personal notification room
  socket.on('join', (userId) => {
    if (!userId) return;
    socket.join(userId.toString());
    console.log(`User ${userId} joined personal room`);
  });

  // Join a chat room
  socket.on('join_chat', (roomId) => {
    if (!roomId) return;
    socket.join(`chat_${roomId}`);
    console.log(`Socket joined chat room: chat_${roomId}`);
  });

  // Leave a chat room
  socket.on('leave_chat', (roomId) => {
    if (roomId) socket.leave(`chat_${roomId}`);
  });

  // Send chat message
  socket.on('send_message', async (data) => {
    try {
      const Message = require('./models/Message');
      const BuddyRequest = require('./models/BuddyRequest');
      const User = require('./models/User');

      const { roomId, senderId, receiverId, content } = data;

      if (!roomId || !senderId || !receiverId || !content?.trim()) {
        console.log('Missing message data:', { roomId, senderId, receiverId, hasContent: !!content });
        return;
      }

      if (content.trim().length > 1000) return;

      // Verify buddy relationship
      const request = await BuddyRequest.findById(roomId);
      if (!request) {
        console.log('Buddy request not found:', roomId);
        return;
      }
      if (request.status !== 'accepted') {
        console.log('Buddy request not accepted:', request.status);
        return;
      }

      const isParticipant =
        request.sender.toString() === senderId.toString() ||
        request.receiver.toString() === senderId.toString();

      if (!isParticipant) {
        console.log('User not participant of this buddy request');
        return;
      }

      // Save message to DB
      const message = await Message.create({
        roomId,
        sender: senderId,
        receiver: receiverId,
        content: content.trim(),
      });

      await message.populate('sender', 'name profilePhoto');

      console.log(`Message saved and emitting to chat_${roomId}`);

      // Emit to everyone in the chat room (both sender and receiver)
      io.to(`chat_${roomId}`).emit('receive_message', message);

      // Also send chat notification to receiver's personal room
      const sender = await User.findById(senderId).select('name');
      io.to(receiverId.toString()).emit('chat_notification', {
        roomId,
        senderName: sender?.name,
        preview: content.trim().slice(0, 50),
      });

    } catch (err) {
      console.error('❌ Socket message error:', err.message);
    }
  });

  // Typing indicator
  socket.on('typing', ({ roomId, userName, isTyping }) => {
    if (roomId) {
      socket.to(`chat_${roomId}`).emit('user_typing', { userName, isTyping });
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    server.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
