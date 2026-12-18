const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const { createNotification } = require('../utils/notificationHelper');

// Safe atomic stock deduction helper preventing overselling
const deductOrderStockAtomically = async (items) => {
  const deducted = [];
  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      {
        _id: item.product,
        availableQuantity: { $gte: item.quantity },
      },
      { $inc: { availableQuantity: -item.quantity } },
      { new: true }
    );

    if (!updated) {
      // Rollback any already-deducted items in this batch
      for (const prev of deducted) {
        await Product.findByIdAndUpdate(prev.product, { $inc: { availableQuantity: prev.quantity } });
      }
      const prodDoc = await Product.findById(item.product);
      const avail = prodDoc ? prodDoc.availableQuantity : 0;
      throw new Error(`Insufficient stock for "${item.name}". Available: ${avail}`);
    }

    // Trigger pre-save availability status sync
    await updated.save();
    deducted.push(item);
  }
};

const restoreOrderStock = async (items) => {
  for (const item of items) {
    const prod = await Product.findByIdAndUpdate(
      item.product,
      { $inc: { availableQuantity: item.quantity } },
      { new: true }
    );
    if (prod) await prod.save();
  }
};

exports.placeOrder = async (req, res, next) => {
  try {
    const { items: directItems, deliveryAddress, paymentMethod = 'Razorpay', discountCode } = req.body;

    let orderSourceItems = [];
    if (Array.isArray(directItems) && directItems.length > 0) {
      orderSourceItems = directItems;
    } else {
      const cart = await Cart.findOne({ user: req.user._id });
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ success: false, message: 'Your cart is empty' });
      }
      orderSourceItems = cart.items.map((i) => ({ productId: i.product, quantity: i.quantity }));
    }

    const builtItems = [];
    let totalAmount = 0;
    let dealSavings = 0;

    for (const entry of orderSourceItems) {
      const prod = await Product.findById(entry.productId || entry.product);
      if (!prod || prod.isRemovedByAdmin) {
        return res.status(404).json({ success: false, message: 'One of the selected products is unavailable' });
      }
      const qty = Number(entry.quantity);
      if (qty < 1 || prod.availableQuantity < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${prod.name}. Available: ${prod.availableQuantity} ${prod.unit}`,
        });
      }

      const activeDeal =
        prod.deal?.isActive && prod.deal?.expiryDate && new Date(prod.deal.expiryDate) > new Date();
      const effectivePrice = activeDeal ? prod.deal.discountedPrice : prod.pricePerKg;
      const originalPrice = activeDeal ? prod.deal.originalPrice || prod.pricePerKg : prod.pricePerKg;

      const subtotal = effectivePrice * qty;
      totalAmount += originalPrice * qty;
      dealSavings += Math.max(0, (originalPrice - effectivePrice) * qty);

      builtItems.push({
        product: prod._id,
        farmer: prod.farmer,
        name: prod.name,
        image: prod.images?.[0] || '',
        unit: prod.unit,
        quantity: qty,
        unitPrice: effectivePrice,
        originalUnitPrice: originalPrice,
        subtotal,
      });
    }

    let extraDiscount = 0;
    if (discountCode && discountCode.trim().toUpperCase() === 'AGRI5' && totalAmount >= 500) {
      extraDiscount = Math.round((totalAmount - dealSavings) * 0.05);
    }

    const discountAmount = dealSavings + extraDiscount;
    const finalAmount = Math.max(1, totalAmount - discountAmount);

    // For Cash on Delivery, deduct stock immediately upon Order Placed; for online payment, deduct upon verification (or confirm)
    let stockDeducted = false;
    if (paymentMethod === 'Cash on Delivery') {
      try {
        await deductOrderStockAtomically(builtItems);
        stockDeducted = true;
      } catch (stockErr) {
        return res.status(400).json({ success: false, message: stockErr.message });
      }
    }

    const orderNumber = `AGRI-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const order = await Order.create({
      orderNumber,
      buyer: req.user._id,
      items: builtItems,
      totalAmount,
      discountAmount,
      finalAmount,
      deliveryAddress,
      paymentMethod,
      paymentStatus: 'Pending',
      orderStatus: 'Order Placed',
      stockDeducted,
      statusHistory: [
        {
          status: 'Order Placed',
          updatedBy: req.user._id,
          note: `Order placed via ${paymentMethod}`,
        },
      ],
    });

    // Clear cart if ordered from cart
    if (!directItems || directItems.length === 0) {
      await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    }

    // Notify unique farmers
    const io = req.app.get('io');
    const uniqueFarmerIds = [...new Set(builtItems.map((i) => i.farmer.toString()))];
    for (const fId of uniqueFarmerIds) {
      await createNotification({
        userId: fId,
        type: 'new_order',
        title: 'New Order Received',
        message: `Order ${orderNumber} placed by ${req.user.fullName} (₹${finalAmount}).`,
        link: '/dashboard/farmer/orders',
        metadata: { orderId: order._id },
        io,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('items.farmer', 'fullName mobile district state')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

exports.getFarmerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ 'items.farmer': req.user._id })
      .populate('buyer', 'fullName mobile email state district address')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('buyer', 'fullName email mobile state district address')
      .populate('items.farmer', 'fullName mobile state district');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const isBuyer = order.buyer._id.toString() === req.user._id.toString();
    const isFarmer = order.items.some((i) => i.farmer._id.toString() === req.user._id.toString());
    if (!isBuyer && !isFarmer && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    const payment = await Payment.findOne({ order: order._id }).sort({ createdAt: -1 });
    res.json({ success: true, order, payment });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const isFarmer = order.items.some((i) => i.farmer.toString() === req.user._id.toString());
    if (!isFarmer && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this order' });
    }

    // Deduct stock safely when moving into Confirmed if not already deducted
    if (orderStatus === 'Order Confirmed' && !order.stockDeducted) {
      try {
        await deductOrderStockAtomically(order.items);
        order.stockDeducted = true;
      } catch (stockErr) {
        return res.status(400).json({ success: false, message: stockErr.message });
      }
    }

    // Restore stock if cancelled/refunded after deduction
    if (['Cancelled', 'Refund Initiated'].includes(orderStatus) && order.stockDeducted) {
      await restoreOrderStock(order.items);
      order.stockDeducted = false;
      if (order.paymentStatus === 'Paid') {
        order.paymentStatus = 'Refund Initiated';
      }
    }

    order.orderStatus = orderStatus;
    order.statusHistory.push({
      status: orderStatus,
      updatedBy: req.user._id,
      note: note || `Status updated to ${orderStatus}`,
    });
    await order.save();

    const io = req.app.get('io');
    await createNotification({
      userId: order.buyer,
      type: 'order_status',
      title: `Order ${order.orderNumber} Updated`,
      message: `Your order status is now "${orderStatus}".`,
      link: '/orders',
      metadata: { orderId: order._id },
      io,
    });

    res.json({ success: true, message: 'Order status updated', order });
  } catch (error) {
    next(error);
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.buyer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
    }

    if (['Shipped', 'Delivered', 'Cancelled'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Orders in "${order.orderStatus}" stage cannot be cancelled`,
      });
    }

    if (order.stockDeducted) {
      await restoreOrderStock(order.items);
      order.stockDeducted = false;
    }

    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refund Initiated';
      order.orderStatus = 'Refund Initiated';
      await Payment.findOneAndUpdate(
        { order: order._id, status: 'Paid' },
        { status: 'Refund Initiated', refundAmount: order.finalAmount }
      );
    } else {
      order.orderStatus = 'Cancelled';
    }

    order.cancellationReason = reason || 'Cancelled by buyer';
    order.statusHistory.push({
      status: order.orderStatus,
      updatedBy: req.user._id,
      note: order.cancellationReason,
    });

    await order.save();
    res.json({ success: true, message: 'Order cancelled successfully', order });
  } catch (error) {
    next(error);
  }
};

exports.getFarmerDashboardStats = async (req, res, next) => {
  try {
    const farmerId = req.user._id;
    const [products, orders] = await Promise.all([
      Product.find({ farmer: farmerId, isRemovedByAdmin: false }),
      Order.find({ 'items.farmer': farmerId }),
    ]);

    const totalProducts = products.length;
    const availableStock = products.reduce((s, p) => s + (p.availableQuantity || 0), 0);

    let pendingOrders = 0;
    let completedOrders = 0;
    let totalSales = 0;

    orders.forEach((order) => {
      const farmerItemsSum = order.items
        .filter((i) => i.farmer.toString() === farmerId.toString())
        .reduce((s, i) => s + i.subtotal, 0);

      if (['Order Placed', 'Order Confirmed', 'Processing', 'Ready for Dispatch', 'Shipped'].includes(order.orderStatus)) {
        pendingOrders += 1;
      }
      if (order.orderStatus === 'Delivered') {
        completedOrders += 1;
      }
      if (order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Refund Initiated') {
        totalSales += farmerItemsSum;
      }
    });

    res.json({
      success: true,
      stats: {
        totalProducts,
        availableStock,
        totalOrders: orders.length,
        pendingOrders,
        completedOrders,
        totalSales,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.deductOrderStockAtomically = deductOrderStockAtomically;
