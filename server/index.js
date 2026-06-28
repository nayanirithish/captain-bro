require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');

const app = express();
const server = http.createServer(app);

// Configure CORS for the React frontend
app.use(cors({
  origin: '*', // For development. In production, set to your actual frontend URL.
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

app.use(express.json());

// Set up Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Socket.io for Real-Time Location Tracking
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Rider joins their specific order room to broadcast location
  socket.on('join_delivery', (orderId) => {
    socket.join(`order_${orderId}`);
    console.log(`Socket ${socket.id} joined room order_${orderId}`);
  });

  // Rider emits live location
  socket.on('rider_location_update', (data) => {
    // data should contain { orderId, lat, lng }
    io.to(`order_${data.orderId}`).emit('location_updated', {
      lat: data.lat,
      lng: data.lng,
      timestamp: Date.now()
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// API Routes
app.use('/api/auth', authRoutes);

// Basic health check
app.get('/', (req, res) => {
  res.send('CaptainBro Express API is running!');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
