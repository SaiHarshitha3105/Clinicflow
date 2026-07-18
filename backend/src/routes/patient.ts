import { Router } from 'express';
import Token from '../models/Token';
import Doctor from '../models/Doctor';

const router = Router();

router.get('/token/:tokenNumber', async (req, res) => {
  try {
    const { tokenNumber } = req.params;
    const token = await Token.findOne({ tokenNumber });
    if (!token) return res.status(404).json({ message: 'Token not found' });

    let position = 0;
    let patientsAhead = 0;
    if (token.status === 'WAITING') {
      patientsAhead = await Token.countDocuments({ status: 'WAITING', createdAt: { $lt: token.createdAt } });
      position = patientsAhead + 1;
    }

    const doctor = await Doctor.findOne();

    res.json({
      token,
      position,
      patientsAhead,
      estimatedWaitTime: patientsAhead * 15,
      doctorStatus: doctor?.status || 'AVAILABLE'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.post('/token/:tokenNumber/subscribe', async (req, res) => {
  try {
    const { tokenNumber } = req.params;
    const { phoneNumber } = req.body;
    const token = await Token.findOne({ tokenNumber });
    if (!token) return res.status(404).json({ message: 'Token not found' });
    
    token.phoneNumber = phoneNumber;
    await token.save();
    res.json({ message: 'Subscribed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
