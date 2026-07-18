import { Router } from 'express';
import Clinic from '../models/Clinic';
import User from '../models/User';
import { authenticate, requireSuperAdmin, AuthRequest } from '../middleware/auth';
import crypto from 'crypto';

const router = Router();
router.use(authenticate);
router.use(requireSuperAdmin);

// Get all clinics
router.get('/clinics', async (req: AuthRequest, res) => {
  try {
    const clinics = await Clinic.find().sort({ createdAt: -1 });
    
    // Count users for each clinic
    const clinicsWithStats = await Promise.all(clinics.map(async (clinic) => {
      const staffCount = await User.countDocuments({ clinicId: clinic._id });
      return {
        ...clinic.toObject(),
        staffCount
      };
    }));

    res.json(clinicsWithStats);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Create new clinic
router.post('/clinics', async (req: AuthRequest, res) => {
  try {
    const { name, address } = req.body;
    
    // Generate a unique 6-character access code
    const accessCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    const clinic = await Clinic.create({
      name,
      address,
      accessCode
    });

    res.status(201).json(clinic);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Delete clinic
router.delete('/clinics/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    await Clinic.findByIdAndDelete(id);
    await User.deleteMany({ clinicId: id });
    res.json({ message: 'Clinic deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
