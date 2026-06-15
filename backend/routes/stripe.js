const express = require('express');
const router = express.Router();
const stripeController = require('../controllers/stripeController');
const { protect, adminOnly } = require('../middleware/auth');

// Webhook must use raw body — mount BEFORE express.json()
router.post('/webhook', express.raw({ type: 'application/json' }), stripeController.stripeWebhook);

router.post('/create-payment-intent', protect, stripeController.createPaymentIntent);
router.post('/confirm-payment', protect, stripeController.confirmPayment);
router.post('/refund/:orderId', protect, adminOnly, stripeController.refundOrder);

module.exports = router;
