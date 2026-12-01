import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { makeToken, publicUser } from '../utils/token.js';
import { protect } from '../middleware/auth.js';
const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'customer' } = req.body;
    if (!name?.trim() || !email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a name and valid email.' });
    if (!password || password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
    if (!['customer', 'artist'].includes(role)) return res.status(400).json({ message: 'Choose customer or artist registration.' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email: email.toLowerCase(), password: hash, role });
    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (e) { next(e); }
});
router.post('/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (e) { next(e); }
});
router.get('/me', protect, async (req, res) => res.json({ user: req.user }));
export default router;
