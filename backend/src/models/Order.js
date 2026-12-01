import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String, imageUrl: String, artist: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    quantity: Number, price: Number
  }],
  customerName: { type: String, required: true },
  deliveryAddress: { type: String, required: true },
  phone: { type: String, required: true },
  total: { type: Number, required: true },
  status: { type: String, enum: ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Placed' }
}, { timestamps: true });
export default mongoose.model('Order', schema);
