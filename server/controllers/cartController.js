const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      populate: { path: 'farmer', select: 'fullName district state' },
    });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // Filter out removed/deleted products cleanly
    const validItems = cart.items.filter((i) => i.product && !i.product.isRemovedByAdmin);
    if (validItems.length !== cart.items.length) {
      cart.items = validItems;
      await cart.save();
    }

    res.json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product || product.isRemovedByAdmin) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    if (product.availableQuantity < Number(quantity)) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.availableQuantity} ${product.unit} available in stock`,
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIdx = cart.items.findIndex((i) => i.product.toString() === productId);
    if (existingIdx > -1) {
      const nextQty = cart.items[existingIdx].quantity + Number(quantity);
      if (nextQty > product.availableQuantity) {
        return res.status(400).json({
          success: false,
          message: `Maximum available stock is ${product.availableQuantity} ${product.unit}`,
        });
      }
      cart.items[existingIdx].quantity = nextQty;
    } else {
      cart.items.push({ product: productId, quantity: Number(quantity) });
    }

    await cart.save();
    const populated = await Cart.findById(cart._id).populate({
      path: 'items.product',
      populate: { path: 'farmer', select: 'fullName district state' },
    });

    res.json({ success: true, message: 'Added to cart', cart: populated });
  } catch (error) {
    next(error);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const qty = Number(quantity);

    if (qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    if (qty > product.availableQuantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.availableQuantity} ${product.unit} available`,
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not in cart' });
    }

    item.quantity = qty;
    await cart.save();

    const populated = await Cart.findById(cart._id).populate({
      path: 'items.product',
      populate: { path: 'farmer', select: 'fullName district state' },
    });

    res.json({ success: true, cart: populated });
  } catch (error) {
    next(error);
  }
};

exports.removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ success: true, cart: { items: [] } });

    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();

    const populated = await Cart.findById(cart._id).populate({
      path: 'items.product',
      populate: { path: 'farmer', select: 'fullName district state' },
    });

    res.json({ success: true, message: 'Removed from cart', cart: populated });
  } catch (error) {
    next(error);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};
