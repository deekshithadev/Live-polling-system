const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

// Initialize Express app
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL, // React dev server
    methods: ["GET", "POST"]
  }
});

// Enable CORS
app.use(cors());

// Enable JSON body parsing
app.use(express.json());

// Import polls router
const pollsRouter = require('./polls');

// Make io instance available to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Use polls router
app.use('/api', pollsRouter);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Server listening on port 5000
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Export io instance for use in routes
module.exports = { io };
