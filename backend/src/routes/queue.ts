import { Router } from 'express';
import Token from '../models/Token';
import { io } from '../index';
import { authenticate, requireClinic, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.use(requireClinic);

// Doctor Daily Analytics
router.get('/analytics/today', async (req: AuthRequest, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0,0,0,0);
    const tokens = await Token.find({ clinicId: req.user?.clinicId, status: 'COMPLETED', updatedAt: { $gte: startOfDay } });
    const count = tokens.length;
    let totalDurationMs = 0;
    let validTokens = 0;
    
    tokens.forEach(t => {
      if (t.consultationStartTime) {
        totalDurationMs += (new Date(t.updatedAt).getTime() - new Date(t.consultationStartTime).getTime());
        validTokens++;
      }
    });
    
    const avgDurationMs = validTokens > 0 ? Math.floor(totalDurationMs / validTokens) : 0;
    res.json({ patientsSeen: count, avgDurationMs });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Silent Alerts
router.post('/alerts', (req, res) => {
  const { message } = req.body;
  console.log('Triggered /alerts endpoint. Message:', message);
  if (io) {
    console.log('io is defined. Emitting silent_alert');
    io.emit('silent_alert', { message, timestamp: new Date() });
  } else {
    console.log('CRITICAL ERROR: io is undefined inside alerts route');
  }
  res.json({ success: true });
});

// Get queue
router.get('/', async (req: AuthRequest, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0,0,0,0);
    const tokens = await Token.find({ 
      clinicId: req.user?.clinicId,
      $or: [
        { status: { $in: ['WAITING', 'CONSULTING', 'MISSED'] } },
        { status: 'COMPLETED', updatedAt: { $gte: startOfDay } }
      ]
    }).sort('createdAt');
    res.json(tokens);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Generate New Token
router.post('/token', async (req: AuthRequest, res) => {
  try {
    const { patientName, phoneNumber, paymentStatus, amount } = req.body;
    const count = await Token.countDocuments({ clinicId: req.user?.clinicId });
    const tokenNumber = `A${(count + 1).toString().padStart(3, '0')}`;
    
    const token = new Token({ 
      clinicId: req.user?.clinicId,
      tokenNumber, 
      patientName, 
      phoneNumber,
      status: 'WAITING',
      paymentStatus: paymentStatus || 'UNPAID',
      amount: amount || 0
    });
    await token.save();
    io.emit('queue_updated');
    res.json(token);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Call Next Patient
router.post('/next', async (req: AuthRequest, res) => {
  try {
    // End current consulting
    await Token.updateMany({ clinicId: req.user?.clinicId, status: 'CONSULTING' }, { status: 'COMPLETED' });
    // Find next waiting
    const nextToken = await Token.findOne({ clinicId: req.user?.clinicId, status: 'WAITING' }).sort('createdAt');
    if (nextToken) {
      nextToken.status = 'CONSULTING';
      nextToken.consultationStartTime = new Date();
      await nextToken.save();
      
      if (nextToken.phoneNumber) {
        fetch('https://textbelt.com/text', {
          method: 'post',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: nextToken.phoneNumber,
            message: `ClinicFlow Alert: It is your turn! Please proceed to the consultation room for token ${nextToken.tokenNumber}.`,
            key: 'textbelt',
          }),
        }).then(response => response.json())
          .then(data => console.log('Textbelt SMS response:', data))
          .catch(err => console.error('SMS Error:', err));
      }
    }
    io.emit('queue_updated');
    res.json({ message: 'Next patient called', token: nextToken });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Update Token Status (Missed/Cancelled)
router.put('/token/:id/status', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const token = await Token.findOne({ _id: id, clinicId: req.user?.clinicId });
    if (!token) return res.status(404).json({ message: 'Token not found' });
    
    token.status = status;
    await token.save();
    
    io.emit('queue_updated');
    res.json(token);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Update Token Clinical Data (Notes, Vitals, Labs)
router.put('/token/:id/clinical', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { consultationNotes, vitals, labRequests, followUpNeeded } = req.body;
    
    const token = await Token.findOne({ _id: id, clinicId: req.user?.clinicId });
    if (!token) return res.status(404).json({ message: 'Token not found' });
    
    if (consultationNotes !== undefined) token.consultationNotes = consultationNotes;
    if (vitals !== undefined) token.vitals = vitals;
    if (labRequests !== undefined) token.labRequests = labRequests;
    if (followUpNeeded !== undefined) token.followUpNeeded = followUpNeeded;
    
    await token.save();
    
    io.emit('queue_updated');
    res.json(token);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Update Token Payment Status
router.put('/token/:id/payment', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, paymentMethod } = req.body;
    
    const token = await Token.findOne({ _id: id, clinicId: req.user?.clinicId });
    if (!token) return res.status(404).json({ message: 'Token not found' });
    
    token.paymentStatus = paymentStatus;
    if (paymentMethod) {
      token.paymentMethod = paymentMethod;
    }
    await token.save();
    
    io.emit('queue_updated');
    res.json(token);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Get Patient History by Phone
router.get('/history/:phone', async (req: AuthRequest, res) => {
  try {
    const { phone } = req.params;
    // Decode URL component in case it has a + sign
    const decodedPhone = decodeURIComponent(phone as string);
    const history = await Token.find({ 
      clinicId: req.user?.clinicId,
      phoneNumber: decodedPhone, 
      status: 'COMPLETED',
      consultationNotes: { $exists: true, $ne: '' }
    }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Get All Historical Records for Receptionist
router.get('/records', async (req: AuthRequest, res) => {
  try {
    const history = await Token.find({ 
      clinicId: req.user?.clinicId,
      status: 'COMPLETED'
    }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Toggle Lab Completion Status
router.put('/token/:id/lab', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { labName, completed } = req.body;
    
    const token = await Token.findOne({ _id: id, clinicId: req.user?.clinicId });
    if (!token) return res.status(404).json({ message: 'Token not found' });

    if (!token.completedLabs) {
      token.completedLabs = [];
    }

    if (completed && !token.completedLabs.includes(labName)) {
      token.completedLabs.push(labName);
    } else if (!completed && token.completedLabs.includes(labName)) {
      token.completedLabs = token.completedLabs.filter(l => l !== labName);
    }

    await token.save();
    
    // Notify clients that queue data has changed
    io.emit('queue_updated');
    
    res.json(token);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Toggle Follow-up Booking Status
router.put('/token/:id/followup', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { booked } = req.body;
    
    const token = await Token.findOne({ _id: id, clinicId: req.user?.clinicId });
    if (!token) return res.status(404).json({ message: 'Token not found' });

    token.followUpBooked = booked;
    await token.save();
    
    io.emit('queue_updated');
    
    res.json(token);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
