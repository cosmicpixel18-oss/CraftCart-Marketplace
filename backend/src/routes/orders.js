import { Router } from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.post('/checkout', protect, async (req, res, next) => {
  try {
    const { customerName, deliveryAddress, phone } = req.body;
    if (!customerName?.trim() || !deliveryAddress?.trim() || !phone?.trim()) return res.status(400).json({ message: 'Name, delivery address and phone are required.' });
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || !cart.items.length) return res.status(400).json({ message: 'Your cart is empty.' });
    let total = 0;
    const items = [];
    for (const line of cart.items) {
      const p = line.product;
      if (!p || p.stock < line.quantity) return res.status(400).json({ message: `Insufficient stock for ${p?.name || 'a product'}.` });
      total += p.price * line.quantity;
      items.push({ product: p._id, name: p.name, imageUrl: p.imageUrl, artist: p.artist, quantity: line.quantity, price: p.price });
      p.stock -= line.quantity; await p.save();
    }
    const order = await Order.create({ user: req.user._id, items, customerName, deliveryAddress, phone, total });
    cart.items = []; await cart.save();
    res.status(201).json({ order, message: 'Order placed. This is a simulated checkout; no payment was taken.' });
  } catch (e) { next(e); }
});
router.get('/mine', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate('items.artist', 'name').sort({ createdAt: -1 });
  res.json({ orders });
});
router.get('/artist', protect, allowRoles('artist'), async (req, res) => {
  const orders = await Order.find({ 'items.artist': req.user._id }).populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ orders });
});
router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    const nextStatus = req.body.status;
    const valid = ['Processing','Shipped','Delivered','Cancelled'];
    if (req.user.role === 'admin') {
      if (!['Placed', ...valid].includes(nextStatus)) return res.status(400).json({ message: 'Invalid status.' });
    } else if (req.user.role === 'artist') {
      if (!order.items.some(i => i.artist.toString() === req.user._id.toString())) return res.status(403).json({ message: 'This order does not contain your products.' });
      if (!['Processing','Shipped'].includes(nextStatus)) return res.status(403).json({ message: 'Artists may move their orders to Processing or Shipped.' });
    } else return res.status(403).json({ message: 'Not authorized.' });
    order.status = nextStatus; await order.save(); res.json({ order });
  } catch (e) { next(e); }
});
export default router;
