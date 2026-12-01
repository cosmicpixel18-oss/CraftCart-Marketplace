import { Router } from 'express';
import Product from '../models/Product.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.get('/', async (req, res) => {
  const { search = '', category = '', sort = '', artist = '' } = req.query;
  const query = {};
  if (search) query.name = { $regex: search, $options: 'i' };
  if (category && category !== 'All') query.category = category;
  if (artist) query.artist = artist;
  let db = Product.find(query).populate('artist', 'name specialty location profileImage');
  if (sort === 'low') db = db.sort({ price: 1 });
  if (sort === 'high') db = db.sort({ price: -1 });
  if (sort === 'new') db = db.sort({ createdAt: -1 });
  res.json({ products: await db });
});
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('artist', 'name specialty location profileImage bio experience socialLinks');
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product });
  } catch (e) { next(e); }
});
router.post('/', protect, allowRoles('artist','admin'), async (req, res, next) => {
  try {
    const { name, description, price, category, imageUrl, stock } = req.body;
    if (!name || !description || Number(price) < 0 || !category) return res.status(400).json({ message: 'Name, description, valid price and category are required.' });
    const product = await Product.create({ name, description, price: Number(price), category, imageUrl, stock: Number(stock ?? 10), artist: req.user._id });
    res.status(201).json({ product });
  } catch (e) { next(e); }
});
router.put('/:id', protect, allowRoles('artist','admin'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (req.user.role !== 'admin' && product.artist.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'You can only edit your own products.' });
    ['name','description','price','category','imageUrl','stock'].forEach(k => { if (req.body[k] !== undefined) product[k] = req.body[k]; });
    await product.save(); res.json({ product });
  } catch (e) { next(e); }
});
router.delete('/:id', protect, allowRoles('artist','admin'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (req.user.role !== 'admin' && product.artist.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'You can only delete your own products.' });
    await product.deleteOne(); res.json({ message: 'Product deleted.' });
  } catch (e) { next(e); }
});
export default router;
