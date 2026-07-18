import { Router } from 'express';
import Notification from '../models/Notification';
import { io } from '../index';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(10);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, message, type } = req.body;
    const notification = new Notification({ title, message, type });
    await notification.save();
    io.emit('new_notification', notification);
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
