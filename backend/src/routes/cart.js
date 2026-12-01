import { Router } from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';
const router = Router();
const populateCart = (id) => Cart.findOne({ user: id }).populate('items.product').lean();
router.get('/', protect, async (req, res) => res.json({ cart: await populateCart(req.user._id) || { items: [] } }));
router.post('/items', protect, async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (product.stock < 1) return res.status(400).json({ message: 'This product is out of stock.' });
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
    const line = cart.items.find(x => x.product.toString() === productId);
    if (line) line.quantity = Math.min(product.stock, line.quantity + Number(quantity));
    else cart.items.push({ product: productId, quantity: Math.min(product.stock, Math.max(1, Number(quantity))) });
    await cart.save(); res.json({ cart: await populateCart(req.user._id) });
  } catch (e) { next(e); }
});
router.put('/items/:productId', protect, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart is empty.' });
    const line = cart.items.find(x => x.product.toString() === req.params.productId);
    if (!line) return res.status(404).json({ message: 'Item not found in cart.' });
    const quantity = Number(req.body.quantity);
    if (quantity <= 0) cart.items = cart.items.filter(x => x.product.toString() !== req.params.productId);
    else {
      const product = await Product.findById(req.params.productId);
      line.quantity = Math.min(quantity, product?.stock ?? quantity);
    }
    await cart.save(); res.json({ cart: await populateCart(req.user._id) });
  } catch (e) { next(e); }
});
router.delete('/items/:productId', protect, async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) { cart.items = cart.items.filter(x => x.product.toString() !== req.params.productId); await cart.save(); }
  res.json({ cart: await populateCart(req.user._id) || { items: [] } });
});
export default router;
