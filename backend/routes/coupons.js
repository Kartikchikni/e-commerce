const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const { protect, adminOnly } = require('../middleware/auth');

// Validate coupon (for checkout)
router.post('/validate', protect, async (req, res, next) => {
  try {
    const { code, orderAmount } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });

    const validation = coupon.isValid(orderAmount, req.user._id);
    if (!validation.valid) return res.status(400).json({ success: false, message: validation.message });

    const discount = coupon.calcDiscount(orderAmount);
    res.json({ success: true, discount, discountType: coupon.discountType, discountValue: coupon.discountValue, message: `Coupon applied! You save ₹${discount.toFixed(2)}` });
  } catch (err) { next(err); }
});

// Admin CRUD
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort('-createdAt');
    res.json({ success: true, coupons });
  } catch (err) { next(err); }
});

router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (err) { next(err); }
});

router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
