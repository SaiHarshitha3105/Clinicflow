import { Router } from 'express';
import Doctor from '../models/Doctor';
import { io } from '../index';
import { authenticate, requireClinic, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.use(requireClinic);

router.get('/status', async (req: AuthRequest, res) => {
  try {
    let doctor = await Doctor.findOne({ clinicId: req.user?.clinicId });
    if (!doctor) {
      doctor = await Doctor.create({ clinicId: req.user?.clinicId, doctorId: req.user?.id, name: req.user?.name || 'Doctor', status: 'AVAILABLE' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.put('/status', async (req: AuthRequest, res) => {
  try {
    const { status } = req.body;
    let doctor = await Doctor.findOne({ clinicId: req.user?.clinicId });
    if (doctor) {
      doctor.status = status;
      await doctor.save();
      io.emit('doctor_status_changed', doctor);
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.put('/profile', async (req: AuthRequest, res) => {
  try {
    const { name, specialty } = req.body;
    let doctor = await Doctor.findOne({ clinicId: req.user?.clinicId });
    if (doctor) {
      if (name) doctor.name = name;
      if (specialty) doctor.specialty = specialty;
      await doctor.save();
    }
    
    // Update User model as well if the name changes
    import('../models/User').then(async ({ default: User }) => {
      await User.findByIdAndUpdate(req.user?.id, { name });
    });

    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
