const express = require('express');
const cors = require('cors');
const http = require('http'); // Built-in Node module
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Create standard HTTP Server wrapped around Express
const server = http.createServer(app);

// Initialize Socket.io with CORS configuration matching Vite's port
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Attach Socket.io instance globally to the request object 
// so we can access it inside our separate route files!
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));

// Listen for WebSocket connection events
io.on('connection', (socket) => {
  console.log(`📡 A user connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log('🔌 User disconnected');
  });
});

const PORT = process.env.PORT || 5000;
// CRITICAL: Change app.listen to server.listen so sockets are supported!
server.listen(PORT, () => console.log(`Server blasting off on port ${PORT}`));