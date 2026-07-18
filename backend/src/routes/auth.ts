import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Clinic from '../models/Clinic';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password, accessCode } = req.body;

    const user = await User.findOne({ email }).populate('clinicId');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password!);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // Validate access code
    if (!accessCode) {
      return res.status(400).json({ message: 'Access Code is required' });
    }

    if (user.role === 'SUPERADMIN') {
      if (accessCode !== '12345') {
        return res.status(401).json({ message: 'Invalid Admin Access Code' });
      }
    } else {
      if (!user.clinicId || (user.clinicId as any).accessCode !== accessCode) {
        return res.status(401).json({ message: 'Invalid Clinic Access Code' });
      }
    }

    const token = jwt.sign({ id: user._id, role: user.role, clinicId: user.clinicId?._id, name: user.name }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role, clinic: user.clinicId } });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, accessCode } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    let clinicId = undefined;

    if (!accessCode) {
      return res.status(400).json({ message: 'Access Code is required' });
    }

    if (role === 'SUPERADMIN') {
      if (accessCode !== '12345') {
        return res.status(401).json({ message: 'Invalid Admin Access Code' });
      }
    } else {
      const clinic = await Clinic.findOne({ accessCode });
      if (!clinic) {
        return res.status(404).json({ message: 'Invalid Clinic Access Code' });
      }
      clinicId = clinic._id;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      clinicId
    });

    // Generate token
    const token = jwt.sign({ id: user._id, role: user.role, clinicId, name: user.name }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    
    res.status(201).json({ token, user: { id: user._id, name: user.name, role: user.role, clinicId } });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: 'Server Error during registration' });
  }
});

export default router;
