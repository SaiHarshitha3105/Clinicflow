import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import User from './models/User';
import bcrypt from 'bcrypt';

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

connectDB().then(async () => {
  // Seed Users
  const receptionistExists = await User.findOne({ email: 'reception@clinic.com' });
  if (!receptionistExists) {
    const hashed = await bcrypt.hash('password123', 10);
    await User.create({ name: 'Front Desk', email: 'reception@clinic.com', password: hashed, role: 'RECEPTIONIST' });
  }
  const doctorExists = await User.findOne({ email: 'doctor@clinic.com' });
  if (!doctorExists) {
    const hashed = await bcrypt.hash('password123', 10);
    await User.create({ name: 'Dr. Smith', email: 'doctor@clinic.com', password: hashed, role: 'DOCTOR' });
  }
});

export const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

import authRoutes from './routes/auth';
import queueRoutes from './routes/queue';
import doctorRoutes from './routes/doctor';
import emergencyRoutes from './routes/emergency';
import notificationRoutes from './routes/notification';
import analyticsRoutes from './routes/analytics';
import patientRoutes from './routes/patient';
import adminRoutes from './routes/admin';

app.use('/api/auth', authRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/admin', adminRoutes);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
