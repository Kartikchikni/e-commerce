require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Coupon = require('./models/Coupon');
const Order = require('./models/Order');
const Review = require('./models/Review');

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  await User.deleteMany({});
  await Category.deleteMany({});
  await Product.deleteMany({});
  await Coupon.deleteMany({});
  await Order.deleteMany({});
  await Review.deleteMany({});

  // ── Users ──────────────────────────────────────────────────────────────────
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@nexcart.com',
    password: 'Admin@1234',
    role: 'admin',
  });
  const user1 = await User.create({
    name: 'Rahul Sharma',
    email: 'rahul@test.com',
    password: 'Test@1234',
    role: 'user',
  });

  // ── Categories ─────────────────────────────────────────────────────────────
  const categories = await Category.create([
    { name: 'Electronics', image: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-x/1.webp', description: 'Latest gadgets and electronics' },
    { name: 'Fashion', image: 'https://cdn.dummyjson.com/product-images/womens-bags/blue-women\'s-handbag/1.webp', description: 'Trending fashion and apparel' },
    { name: 'Home & Kitchen', image: 'https://cdn.dummyjson.com/product-images/kitchen-accessories/lunch-box/1.webp', description: 'Home decor and kitchen essentials' },
    { name: 'Sports', image: 'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/1.webp', description: 'Sports equipment and fitness gear' },
    { name: 'Books', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', description: 'Books and educational material' },
    { name: 'Beauty', image: 'https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp', description: 'Beauty and personal care' },
  ]);

  const [electronics, fashion, home, sports, books, beauty] = categories;

  // ── Products ───────────────────────────────────────────────────────────────
  const products = [
    {
      name: 'Sony WH-1000XM5 Wireless Headphones',
      description: 'Industry-leading noise canceling with Auto NC Optimizer, Exceptional call quality with 8 microphones using AI-based noise reduction. Up to 30-hour battery life.',
      price: 29990,
      discountPrice: 24990,
      category: electronics._id,
      brand: 'Sony',
      images: [
        { url: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp', alt: 'Sony Headphones' },
      ],
      stock: 50,
      ratings: 4.7,
      numReviews: 234,
      isFeatured: true,
      isFlashSale: true,
      flashSaleEndsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      flashSaleDiscount: 20,
      tags: ['headphones', 'wireless', 'noise-canceling', 'sony'],
      specifications: [{ key: 'Battery', value: '30 hours' }, { key: 'Connectivity', value: 'Bluetooth 5.2' }],
    },
    {
      name: 'Apple iPhone 15 Pro Max 256GB',
      description: 'The most powerful iPhone ever. A17 Pro chip. 48MP main camera. Titanium design. USB 3 speed. Action button.',
      price: 159900,
      discountPrice: 149900,
      category: electronics._id,
      brand: 'Apple',
      images: [
        { url: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp', alt: 'iPhone 15 Pro' },
        { url: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/2.webp', alt: 'iPhone 15 Pro Back' },
        { url: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/3.webp', alt: 'iPhone 15 Pro Side' },
      ],
      stock: 30,
      ratings: 4.9,
      numReviews: 891,
      isFeatured: true,
      variants: [{ name: 'Color', options: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium'] }, { name: 'Storage', options: ['256GB', '512GB', '1TB'] }],
      tags: ['iphone', 'apple', 'smartphone', '5g'],
      specifications: [{ key: 'Chip', value: 'A17 Pro' }, { key: 'Camera', value: '48MP Triple' }],
    },
    {
      name: 'Samsung 4K QLED Smart TV 55"',
      description: 'Quantum Dot technology for over a billion shades of brilliant colour. Quantum HDR. Smart Hub with Apple TV, Netflix, Prime Video.',
      price: 89990,
      discountPrice: 74990,
      category: electronics._id,
      brand: 'Samsung',
      images: [
        { url: 'https://images.unsplash.com/photo-1593359671507-d87a21205442?w=800', alt: 'Samsung TV' },
      ],
      stock: 15,
      ratings: 4.6,
      numReviews: 156,
      isFeatured: true,
      isFlashSale: true,
      flashSaleEndsAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      flashSaleDiscount: 15,
      tags: ['tv', 'samsung', '4k', 'qled'],
    },
    {
      name: 'Men\'s Premium Slim Fit Suit',
      description: 'Crafted from premium wool-blend fabric. Perfect for business and formal occasions. Available in multiple colors.',
      price: 8999,
      discountPrice: 5999,
      category: fashion._id,
      brand: 'Raymond',
      images: [
        { url: 'https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/1.webp', alt: 'Men Suit' },
        { url: 'https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/2.webp', alt: 'Men Suit Side' },
      ],
      stock: 100,
      ratings: 4.4,
      numReviews: 78,
      isFeatured: true,
      variants: [{ name: 'Size', options: ['S', 'M', 'L', 'XL', 'XXL'] }, { name: 'Color', options: ['Navy Blue', 'Charcoal', 'Black'] }],
      tags: ['suit', 'formal', 'mens', 'premium'],
    },
    {
      name: 'Women\'s Floral Maxi Dress',
      description: 'Elegant floral print maxi dress perfect for summer. Made from breathable cotton-blend fabric. Flattering A-line silhouette.',
      price: 2499,
      discountPrice: 1799,
      category: fashion._id,
      brand: 'FabIndia',
      images: [
        { url: 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp', alt: 'Floral Dress' },
        { url: 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/2.webp', alt: 'Floral Dress Side' },
      ],
      stock: 200,
      ratings: 4.5,
      numReviews: 145,
      isFlashSale: true,
      flashSaleEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      flashSaleDiscount: 30,
      variants: [{ name: 'Size', options: ['XS', 'S', 'M', 'L', 'XL'] }],
      tags: ['dress', 'womens', 'floral', 'summer'],
    },
    {
      name: 'Instant Pot Duo 7-in-1',
      description: 'Replace 7 kitchen appliances: pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer. 5.7L capacity.',
      price: 12999,
      discountPrice: 9999,
      category: home._id,
      brand: 'Instant Pot',
      images: [
        { url: 'https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp', alt: 'Instant Pot' },
      ],
      stock: 75,
      ratings: 4.8,
      numReviews: 432,
      isFeatured: true,
      tags: ['kitchen', 'cooking', 'pressure-cooker', 'instant-pot'],
    },
    {
      name: 'Yoga Mat Premium Non-Slip 6mm',
      description: 'Extra thick 6mm yoga mat with superior grip. Eco-friendly TPE material. Includes carrying strap. Perfect for all yoga styles.',
      price: 1999,
      discountPrice: 1399,
      category: sports._id,
      brand: 'Boldfit',
      images: [
        { url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800', alt: 'Yoga Mat' },
      ],
      stock: 300,
      ratings: 4.3,
      numReviews: 267,
      tags: ['yoga', 'fitness', 'mat', 'sports'],
    },
    {
      name: 'Atomic Habits by James Clear',
      description: 'The #1 New York Times bestseller. Tiny Changes, Remarkable Results. An easy and proven way to build good habits and break bad ones.',
      price: 799,
      discountPrice: 499,
      category: books._id,
      brand: 'Penguin',
      images: [
        { url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', alt: 'Atomic Habits Book' },
      ],
      stock: 500,
      ratings: 4.9,
      numReviews: 1205,
      isFeatured: true,
      tags: ['book', 'self-help', 'habits', 'james-clear'],
    },
    {
      name: 'L\'Oreal Paris Revitalift Serum',
      description: '1.5% Pure Hyaluronic Acid + Vitamin C. Reduces wrinkles and fine lines. Skin feels instantly plumped. 30ml bottle.',
      price: 1499,
      discountPrice: 999,
      category: beauty._id,
      brand: "L'Oreal",
      images: [
        { url: 'https://cdn.dummyjson.com/product-images/skin-care/vaseline-men-body-and-face-lotion/1.webp', alt: 'Serum' },
      ],
      stock: 150,
      ratings: 4.6,
      numReviews: 389,
      isFlashSale: true,
      flashSaleEndsAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
      flashSaleDiscount: 35,
      tags: ['serum', 'skincare', 'hyaluronic-acid', 'beauty'],
    },
    {
      name: 'MacBook Air M3 13-inch',
      description: 'Supercharged by M3. Up to 18 hours battery life. 13.6-inch Liquid Retina display. 8GB unified memory. Fanless design.',
      price: 114900,
      discountPrice: 109900,
      category: electronics._id,
      brand: 'Apple',
      images: [
        { url: 'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp', alt: 'MacBook Air' },
      ],
      stock: 20,
      ratings: 4.9,
      numReviews: 567,
      isFeatured: true,
      variants: [{ name: 'Color', options: ['Midnight', 'Starlight', 'Space Gray', 'Sky Blue'] }, { name: 'Storage', options: ['256GB', '512GB', '1TB'] }],
      tags: ['macbook', 'apple', 'laptop', 'm3'],
    },
    {
      name: 'Nike Air Max 270 Sneakers',
      description: 'The Nike Air Max 270 delivers all-day comfort. Inspired by the Air Max 180 and 93. Large Max Air unit for incredible cushioning.',
      price: 12995,
      discountPrice: 8995,
      category: sports._id,
      brand: 'Nike',
      images: [
        { url: 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/1.webp', alt: 'Nike Air Max' },
        { url: 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/2.webp', alt: 'Nike Air Max Side' },
        { url: 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/3.webp', alt: 'Nike Air Max Back' },
      ],
      stock: 80,
      ratings: 4.7,
      numReviews: 312,
      isFeatured: true,
      isFlashSale: true,
      flashSaleEndsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      flashSaleDiscount: 25,
      variants: [{ name: 'Size', options: ['6', '7', '8', '9', '10', '11', '12'] }, { name: 'Color', options: ['White/Black', 'Black/White', 'Blue/White'] }],
      tags: ['nike', 'shoes', 'sneakers', 'airmax'],
    },
    {
      name: 'Dyson V15 Detect Cordless Vacuum',
      description: 'Laser reveals invisible dust. Intelligent suction auto-adapts to floor type. 60-minute run time. HEPA filtration.',
      price: 52900,
      discountPrice: 44900,
      category: home._id,
      brand: 'Dyson',
      images: [
        { url: 'https://images.unsplash.com/photo-1558317374-067fb5f30029?w=800', alt: 'Dyson Vacuum' },
      ],
      stock: 25,
      ratings: 4.8,
      numReviews: 198,
      tags: ['vacuum', 'dyson', 'cordless', 'home'],
    },
  ];

  await Product.create(products);

  // ── Coupons ────────────────────────────────────────────────────────────────
  await Coupon.create([
    {
      code: 'NEXCART10',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 500,
      maxDiscountAmount: 500,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      usageLimit: 1000,
    },
    {
      code: 'WELCOME200',
      discountType: 'fixed',
      discountValue: 200,
      minOrderAmount: 999,
      expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      usageLimit: 500,
    },
    {
      code: 'SAVE500',
      discountType: 'fixed',
      discountValue: 500,
      minOrderAmount: 5000,
      expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      usageLimit: 200,
    },
    {
      code: 'FLASH25',
      discountType: 'percentage',
      discountValue: 25,
      minOrderAmount: 2000,
      maxDiscountAmount: 2000,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      usageLimit: 100,
    },
  ]);

  console.log(`
✅ Seed complete!
👤 Admin: admin@nexcart.com / Admin@1234
👤 User:  rahul@test.com / Test@1234
📦 ${products.length} products
🏷️ ${categories.length} categories
💳 4 coupons: NEXCART10, WELCOME200, SAVE500, FLASH25
  `);
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
