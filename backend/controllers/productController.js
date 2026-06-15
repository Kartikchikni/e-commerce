const Product = require('../models/Product');
const Category = require('../models/Category');

// ─── Get All Products (with search, filter, sort, paginate) ─────────────────
exports.getProducts = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, rating, sort, page = 1, limit = 12, flashSale } = req.query;

    const query = { isActive: true };

    // Text search
    if (search) query.$text = { $search: search };

    // Category filter
    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) query.category = cat._id;
    }

    // Price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Rating filter
    if (rating) query.ratings = { $gte: Number(rating) };

    // Flash sale only
    if (flashSale === 'true') {
      query.isFlashSale = true;
      query.flashSaleEndsAt = { $gt: new Date() };
    }

    // Sort options
    const sortOptions = {
      newest: '-createdAt',
      price_asc: 'price',
      price_desc: '-price',
      rating: '-ratings',
      popular: '-numReviews',
    };
    const sortBy = sortOptions[sort] || '-createdAt';

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .sort(sortBy)
      .skip(skip)
      .limit(Number(limit))
      .populate('category', 'name slug');

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      products,
    });
  } catch (err) {
    next(err);
  }
};

// ─── Get Single Product ───────────────────────────────────────────────────────
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { slug: req.params.id }],
      isActive: true,
    }).populate('category', 'name slug');

    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// ─── Get Related Products ─────────────────────────────────────────────────────
exports.getRelated = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true,
    })
      .limit(8)
      .populate('category', 'name slug');

    res.json({ success: true, products: related });
  } catch (err) {
    next(err);
  }
};

// ─── Admin: Create Product ────────────────────────────────────────────────────
exports.createProduct = async (req, res, next) => {
  try {
    req.body.seller = req.user._id;
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// ─── Admin: Update Product ────────────────────────────────────────────────────
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// ─── Admin: Delete Product ────────────────────────────────────────────────────
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── Get Flash Sale Products ──────────────────────────────────────────────────
exports.getFlashSales = async (req, res, next) => {
  try {
    const products = await Product.find({
      isFlashSale: true,
      flashSaleEndsAt: { $gt: new Date() },
      isActive: true,
    })
      .sort('-flashSaleDiscount')
      .limit(8)
      .populate('category', 'name slug');
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

// ─── Get Featured Products ────────────────────────────────────────────────────
exports.getFeatured = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true })
      .limit(8)
      .populate('category', 'name slug');
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

// ─── Admin: Dashboard Stats ───────────────────────────────────────────────────
exports.getAdminStats = async (req, res, next) => {
  try {
    const Order = require('../models/Order');
    const User = require('../models/User');

    const [totalProducts, totalOrders, totalUsers, revenueData, topProducts] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.aggregate([
        { $match: { 'paymentInfo.status': 'paid' } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$totalPrice' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
      Order.aggregate([
        { $unwind: '$orderItems' },
        { $group: { _id: '$orderItems.product', name: { $first: '$orderItems.name' }, totalSold: { $sum: '$orderItems.quantity' }, revenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } } } },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);

    res.json({ success: true, stats: { totalProducts, totalOrders, totalUsers, totalRevenue, revenueData, topProducts } });
  } catch (err) {
    next(err);
  }
};
