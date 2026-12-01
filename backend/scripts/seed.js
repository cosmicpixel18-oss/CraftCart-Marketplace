import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import Product from '../src/models/Product.js';
import Cart from '../src/models/Cart.js';
import Order from '../src/models/Order.js';
import Category from '../src/models/Category.js';

const photos = {
 pottery: ['photo-1578749556568-bc2c40e68b61','photo-1576021182211-9ea8d ಮೈ'.replace(' ಮೈ','')],
 jewellery: ['photo-1611652022419-a9419f74343d','photo-1535632066927-ab7c9ab60908','photo-1617038220319-276d3cfab638'],
 crochet: ['photo-1618354691373-d851c5c3a990','photo-1590736969955-71cc94901144','photo-1601924994987-69e26d50dc26'],
 painting: ['photo-1579783902614-a3fb3927b6a5','photo-1577083552431-6e5fd01aa342','photo-1541961017774-22349e4a1262'],
 candles: ['photo-1603006905003-be475563bc59','photo-1602874801007-bd458bb1b8b6','photo-1602523961358-f9f03dd557db']
};
const photoUrl = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const artists = [
 { name:'Ananya', email:'ananya@craftcart.demo', specialty:'Pottery', location:'Bengaluru, India', experience:4, bio:'Ananya shapes everyday clay into warm, functional pieces inspired by earthy textures and slow living.', profileImage:photoUrl('photo-1565193566173-7a0ee3dbe261'), password:'Artist123!', products:[['Earthbound Ceramic Mug','A hand-finished stoneware mug with a soft, natural glaze.',699,'Pottery'],['Sage Bud Vase','A petite sculptural vase for a single stem or a small bouquet.',849,'Pottery'],['Speckled Serving Bowl','A versatile handmade bowl with a gentle speckled finish.',1199,'Pottery']] },
 { name:'Meera', email:'meera@craftcart.demo', specialty:'Handmade jewellery', location:'Mysuru, India', experience:6, bio:'Meera creates expressive, lightweight jewellery using colour, texture and carefully assembled details.', profileImage:photoUrl('photo-1534528741775-53994a69daeb'), password:'Artist123!', products:[['Sunlit Bead Earrings','Colourful statement earrings made for everyday celebrations.',549,'Jewellery'],['Terracotta Bloom Necklace','A handcrafted necklace with warm terracotta-inspired tones.',899,'Jewellery'],['Moonstone Charm Bracelet','A delicate bracelet with a handmade charm detail.',649,'Jewellery']] },
 { name:'Riya', email:'riya@craftcart.demo', specialty:'Crochet', location:'Chennai, India', experience:3, bio:'Riya makes cheerful crochet companions and accessories, stitching each piece slowly by hand.', profileImage:photoUrl('photo-1544005313-94ddf0286df2'), password:'Artist123!', products:[['Weekend Crochet Tote','A roomy textured tote for books, markets and everyday essentials.',1299,'Crochet'],['Little Cloud Plushie','A soft crochet keepsake made with gentle colours.',799,'Crochet'],['Daisy Coaster Set','A set of four floral crochet coasters for a cosy table.',499,'Crochet']] },
 { name:'Kavya', email:'kavya@craftcart.demo', specialty:'Paintings', location:'Pune, India', experience:7, bio:'Kavya paints expressive botanicals and abstract landscapes that bring a little colour into a room.', profileImage:photoUrl('photo-1500648767791-00dcc994a43e'), password:'Artist123!', products:[['Monsoon Garden Print','A vibrant botanical artwork inspired by rainy-season gardens.',999,'Paintings'],['Quiet Coast Canvas','A calming original-style coastal composition for your wall.',1899,'Paintings'],['Wildflower Study','A small floral artwork with soft, layered colour.',799,'Paintings']] },
 { name:'Nisha', email:'nisha@craftcart.demo', specialty:'Handmade candles', location:'Kochi, India', experience:5, bio:'Nisha pours small-batch candles with thoughtful scents and simple, reusable vessels.', profileImage:photoUrl('photo-1531123897727-8f129e1688ce'), password:'Artist123!', products:[['Vanilla Sandalwood Candle','A cosy scented candle in a reusable glass vessel.',599,'Candles'],['Citrus Morning Candle','A bright candle designed to bring a fresh note to your space.',649,'Candles'],['Rosewood Calm Candle','A gentle floral-woody candle for a quiet evening.',749,'Candles']] }
];
await mongoose.connect(process.env.MONGODB_URI);
await Promise.all([User.deleteMany({}),Product.deleteMany({}),Cart.deleteMany({}),Order.deleteMany({}),Category.deleteMany({})]);
const categories = ['Pottery','Jewellery','Crochet','Paintings','Candles','Decor'];
await Category.insertMany(categories.map(name=>({name})));
const hash = await bcrypt.hash('Artist123!',10);
for (const a of artists) {
  const user = await User.create({name:a.name,email:a.email,password:hash,role:'artist',specialty:a.specialty,location:a.location,experience:a.experience,bio:a.bio,profileImage:a.profileImage});
  for (let i=0;i<a.products.length;i++) {
    const p=a.products[i];
    const key = a.specialty==='Handmade jewellery'?'jewellery':a.specialty==='Crochet'?'crochet':a.specialty==='Paintings'?'painting':a.specialty==='Handmade candles'?'candles':'pottery';
    const img = photos[key][i];
    await Product.create({name:p[0],description:p[1],price:p[2],category:p[3],imageUrl:photoUrl(img),stock:12,artist:user._id,featured:i===0});
  }
}
await User.create({name:'CraftCart Admin',email:'admin@craftcart.demo',password:await bcrypt.hash('Admin123!',10),role:'admin'});
await User.create({name:'Demo Customer',email:'customer@craftcart.demo',password:await bcrypt.hash('Customer123!',10),role:'customer'});
console.log('Seed complete: 5 fictional artists, 15 products, admin and customer accounts.');
await mongoose.disconnect();
