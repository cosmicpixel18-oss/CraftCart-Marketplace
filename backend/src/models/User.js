import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8 },
  role: { type: String, enum: ['customer', 'artist', 'admin'], default: 'customer' },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  profileImage: { type: String, default: '' },
  bio: { type: String, default: '' },
  specialty: { type: String, default: '' },
  location: { type: String, default: '' },
  experience: { type: Number, default: 0 },
  socialLinks: { type: String, default: '' },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }]
}, { timestamps: true });
export default mongoose.model('User', userSchema);
