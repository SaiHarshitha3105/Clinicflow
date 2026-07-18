import { Router } from 'express';
import EmergencyEvent from '../models/EmergencyEvent';
import Doctor from '../models/Doctor';
import { io } from '../index';
import { authenticate, requireClinic, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.use(requireClinic);

router.post('/start', async (req: AuthRequest, res) => {
  try {
    const { reason, estimatedDelay } = req.body;
    const event = new EmergencyEvent({ 
      clinicId: req.user?.clinicId,
      eventType: 'OTHER',
      location: 'Consultation Room',
      estimatedDelay, 
      active: true 
    });
    await event.save();

    let doctor = await Doctor.findOne({ clinicId: req.user?.clinicId });
    if (doctor) {
      doctor.status = 'EMERGENCY';
      await doctor.save();
    }

    io.emit('emergency_alert', event);
    io.emit('doctor_status_changed', doctor);
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.post('/end', async (req: AuthRequest, res) => {
  try {
    const event = await EmergencyEvent.findOne({ clinicId: req.user?.clinicId, active: true });
    if (event) {
      event.active = false;
      event.endedAt = new Date();
      await event.save();
    }

    let doctor = await Doctor.findOne({ clinicId: req.user?.clinicId });
    if (doctor) {
      doctor.status = 'AVAILABLE';
      await doctor.save();
    }

    io.emit('emergency_alert', { active: false });
    io.emit('doctor_status_changed', doctor);
    res.json({ message: 'Emergency ended' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
