const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const cartoonRoutes = require('./routes/cartoons');

app.use('/api/auth', authRoutes);
app.use('/api/cartoons', cartoonRoutes);

// Socket.io for Watch Together feature
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  
  // Room joining logic for Watch Together
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('leave_room', (roomId) => {
    socket.leave(roomId);
    console.log(`User ${socket.id} left room ${roomId}`);
  });

  socket.on('play', (data) => {
    socket.to(data.roomId).emit('sync_play', data.time);
  });

  socket.on('pause', (data) => {
    socket.to(data.roomId).emit('sync_pause', data.time);
  });

  socket.on('sync_time', (data) => {
    socket.to(data.roomId).emit('receive_sync_time', data.time);
  });

  socket.on('change_video', (data) => {
    socket.to(data.roomId).emit('sync_video', data.cartoon);
  });
  
  socket.on('request_sync', (roomId) => {
    socket.to(roomId).emit('send_sync');
  });
  
  socket.on('chat_message', (data) => {
    io.to(data.roomId).emit('receive_message', data);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// DB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
