const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// @route   POST /api/orders
// @desc    Save a new order to the database
router.post('/', async (req, res) => {
  try {
    const { orderItems, shippingAddress, itemsPrice, shippingPrice, totalPrice, user } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }

    const order = new Order({
      orderItems,
      shippingAddress,
      itemsPrice,
      shippingPrice,
      totalPrice,
      user: user || 'Guest',
      isPaid: true, // Mocking that the payment was successful
      paidAt: Date.now()
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    console.error("Order Error:", error);
    res.status(500).json({ message: 'Failed to save order' });
  }
});

module.exports = router;