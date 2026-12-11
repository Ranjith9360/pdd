import express from 'express';
import http from 'http';
<<<<<<< HEAD
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
=======
>>>>>>> 0e07aaab44ed0a43a38a07b7c52f8f589445ca2c
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import rideRoutes from './routes/rideRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for dev
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/users', userRoutes);

// Basic Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'success', message: 'GoRide API is running' });
});

<<<<<<< HEAD
// Serve built frontend from the same HTTP server when available
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
const frontendIndexPath = path.join(frontendDistPath, 'index.html');

if (fs.existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(frontendIndexPath);
  });
}

=======
>>>>>>> 0e07aaab44ed0a43a38a07b7c52f8f589445ca2c
// Socket.io Connection
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('join', (data) => {
    socket.join(data.room);
    console.log(`User ${socket.id} joined room ${data.room}`);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

// Global flag for demo mode
global.isDemoMode = false;

// DB Connection
if (process.env.MONGO_URI && process.env.MONGO_URI.trim() !== '') {
  mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000
  })
    .then(() => {
      console.log('MongoDB connected');
      global.isDemoMode = false;
    })
    .catch(err => {
      console.log('--- WARNING: MongoDB connection failed ---');
      console.log('Running in DEMO MODE (In-Memory Storage)');
      global.isDemoMode = true;
    });
} else {
  console.log('No MONGO_URI provided. Running in DEMO MODE (In-Memory Storage) permanently.');
  global.isDemoMode = true;
}

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
