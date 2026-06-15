const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');

// ─── Create Payment Intent ────────────────────────────────────────────────────
exports.createPaymentIntent = async (req, res, next) => {
  try {
    const { amount, currency = 'inr', orderId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    // Amount in paise (INR smallest unit)
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: {
        orderId: orderId || '',
        userId: req.user._id.toString(),
      },
      automatic_payment_methods: { enabled: true },
    });

    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (err) {
    next(err);
  }
};

// ─── Confirm Payment (after Stripe confirms) ──────────────────────────────────
exports.confirmPayment = async (req, res, next) => {
  try {
    const { paymentIntentId, orderId } = req.body;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ success: false, message: `Payment not successful. Status: ${paymentIntent.status}` });
    }

    // Update order
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    order.paymentInfo.stripePaymentIntentId = paymentIntentId;
    order.paymentInfo.status = 'paid';
    order.paymentInfo.paidAt = new Date();
    order.status = 'confirmed';
    await order.save();

    res.json({ success: true, order, message: 'Payment confirmed successfully' });
  } catch (err) {
    next(err);
  }
};

// ─── Stripe Webhook ───────────────────────────────────────────────────────────
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const pi = event.data.object;
      if (pi.metadata.orderId) {
        await Order.findByIdAndUpdate(pi.metadata.orderId, {
          'paymentInfo.status': 'paid',
          'paymentInfo.paidAt': new Date(),
          'paymentInfo.stripePaymentIntentId': pi.id,
          status: 'confirmed',
        });
      }
      break;
    }
    case 'payment_intent.payment_failed': {
      const pi = event.data.object;
      if (pi.metadata.orderId) {
        await Order.findByIdAndUpdate(pi.metadata.orderId, { 'paymentInfo.status': 'failed' });
      }
      break;
    }
    case 'charge.refunded': {
      const charge = event.data.object;
      if (charge.payment_intent) {
        await Order.findOneAndUpdate(
          { 'paymentInfo.stripePaymentIntentId': charge.payment_intent },
          { 'paymentInfo.status': 'refunded', status: 'refunded' }
        );
      }
      break;
    }
  }

  res.json({ received: true });
};

// ─── Admin: Refund Order ──────────────────────────────────────────────────────
exports.refundOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.paymentInfo.status !== 'paid') {
      return res.status(400).json({ success: false, message: 'Order is not paid. Cannot refund.' });
    }

    const refund = await stripe.refunds.create({
      payment_intent: order.paymentInfo.stripePaymentIntentId,
      amount: Math.round(order.totalPrice * 100),
    });

    order.paymentInfo.status = 'refunded';
    order.status = 'refunded';
    await order.save();

    res.json({ success: true, refund, message: 'Refund initiated successfully' });
  } catch (err) {
    next(err);
  }
};
