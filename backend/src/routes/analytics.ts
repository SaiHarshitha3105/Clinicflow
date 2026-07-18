import { Router } from 'express';
import Analytics from '../models/Analytics';
import { authenticate, requireClinic, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.use(requireClinic);

router.get('/', async (req: AuthRequest, res) => {
  try {
    const analytics = await Analytics.find({ clinicId: req.user?.clinicId }).sort({ date: -1 }).limit(7);
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
