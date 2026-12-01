import { Router } from 'express';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.use(protect, allowRoles('admin'));
router.get('/overview', async (req, res) => {
  const [users, artists, products, orders, revenue] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'artist' }), Product.countDocuments(),
    Order.countDocuments(), Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }])
  ]);
  res.json({ stats: { users, artists, products, orders, orderValue: revenue[0]?.total || 0 } });
});
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json({ users });
});
router.patch('/users/:id/role', async (req, res, next) => {
  try {
    if (!['customer','artist','admin'].includes(req.body.role)) return res.status(400).json({ message: 'Invalid role.' });
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (e) { next(e); }
});
router.delete('/users/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    await User.findByIdAndDelete(req.params.id); res.json({ message: 'User deleted.' });
  } catch (e) { next(e); }
});
router.get('/orders', async (req, res) => res.json({ orders: await Order.find().populate('user','name email').sort({ createdAt: -1 }) }));
export default router;
