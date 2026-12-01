import { Router } from 'express';
import User from '../models/User.js';
import Product from '../models/Product.js';
const router = Router();
router.get('/', async (req, res) => {
  const artists = await User.find({ role: 'artist' }).select('name bio specialty location experience profileImage socialLinks');
  res.json({ artists });
});
router.get('/:id', async (req, res, next) => {
  try {
    const artist = await User.findOne({ _id: req.params.id, role: 'artist' }).select('name bio specialty location experience profileImage socialLinks createdAt');
    if (!artist) return res.status(404).json({ message: 'Artist not found.' });
    const products = await Product.find({ artist: artist._id }).sort({ createdAt: -1 });
    res.json({ artist, products });
  } catch (e) { next(e); }
});
export default router;
