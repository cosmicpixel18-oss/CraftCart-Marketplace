import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.get('/profile', protect, async (req, res) => res.json({ user: req.user }));
router.put('/profile', protect, async (req, res, next) => {
  try {
    const fields = ['name','phone','address','profileImage','bio','specialty','location','experience','socialLinks'];
    fields.forEach(k => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
    await req.user.save();
    const user = req.user.toObject(); delete user.password;
    res.json({ user });
  } catch (e) { next(e); }
});
router.put('/password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const full = await User.findById(req.user._id);
    if (!(await bcrypt.compare(currentPassword || '', full.password))) return res.status(400).json({ message: 'Current password is incorrect.' });
    if (!newPassword || newPassword.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters.' });
    full.password = await bcrypt.hash(newPassword, 10); await full.save();
    res.json({ message: 'Password updated successfully.' });
  } catch (e) { next(e); }
});
router.get('/wishlist', protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate({ path: 'wishlist', populate: { path: 'artist', select: 'name' } });
  res.json({ products: user.wishlist });
});
router.post('/wishlist/:productId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const id = req.params.productId;
    const exists = user.wishlist.some(x => x.toString() === id);
    user.wishlist = exists ? user.wishlist.filter(x => x.toString() !== id) : [...user.wishlist, id];
    await user.save();
    res.json({ wishlist: user.wishlist, added: !exists });
  } catch (e) { next(e); }
});
export default router;
