const Message = require('../models/Message');
const User = require('../models/User');
const { createNotification } = require('../utils/notificationHelper');

const buildConversationId = (id1, id2) => {
  return [id1.toString(), id2.toString()].sort().join('_');
};

exports.sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content, productId, orderId, messageType = 'text' } = req.body;
    if (!receiverId || !content) {
      return res.status(400).json({ success: false, message: 'Receiver and message content are required' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Recipient user not found' });
    }

    const conversationId = buildConversationId(req.user._id, receiverId);

    const msg = await Message.create({
      conversationId,
      sender: req.user._id,
      receiver: receiverId,
      product: productId || undefined,
      order: orderId || undefined,
      messageType,
      content,
    });

    const populated = await Message.findById(msg._id)
      .populate('sender', 'fullName role profileImage')
      .populate('receiver', 'fullName role profileImage')
      .populate('product', 'name pricePerKg');

    const io = req.app.get('io');
    if (io) {
      io.to(`user_${receiverId}`).emit('new_message', populated);
    }

    await createNotification({
      userId: receiverId,
      type: messageType === 'enquiry' ? 'product_enquiry' : 'new_message',
      title: messageType === 'enquiry' ? 'New Product Enquiry' : 'New Message',
      message: `${req.user.fullName}: ${content.slice(0, 80)}`,
      link: '/messages',
      io,
    });

    res.status(201).json({ success: true, message: populated });
  } catch (error) {
    next(error);
  }
};

exports.getConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender', 'fullName role district state profileImage mobile')
      .populate('receiver', 'fullName role district state profileImage mobile')
      .sort({ createdAt: -1 });

    const convMap = new Map();
    messages.forEach((m) => {
      if (!convMap.has(m.conversationId)) {
        const otherUser =
          m.sender._id.toString() === userId.toString() ? m.receiver : m.sender;
        convMap.set(m.conversationId, {
          conversationId: m.conversationId,
          otherUser,
          lastMessage: m.content,
          lastMessageAt: m.createdAt,
          unreadCount: 0,
        });
      }
      if (m.receiver._id.toString() === userId.toString() && !m.isRead) {
        const entry = convMap.get(m.conversationId);
        entry.unreadCount += 1;
      }
    });

    res.json({ success: true, conversations: Array.from(convMap.values()) });
  } catch (error) {
    next(error);
  }
};

exports.getMessagesWithUser = async (req, res, next) => {
  try {
    const otherUserId = req.params.userId;
    const conversationId = buildConversationId(req.user._id, otherUserId);

    await Message.updateMany(
      { conversationId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    const messages = await Message.find({ conversationId })
      .populate('sender', 'fullName role profileImage')
      .populate('receiver', 'fullName role profileImage')
      .populate('product', 'name pricePerKg images')
      .populate('order', 'orderNumber orderStatus finalAmount')
      .sort({ createdAt: 1 });

    const otherUser = await User.findById(otherUserId).select(
      'fullName role district state village mobile profileImage'
    );

    res.json({ success: true, conversationId, otherUser, messages });
  } catch (error) {
    next(error);
  }
};

exports.reportMessage = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const msg = await Message.findByIdAndUpdate(
      req.params.id,
      { isReported: true, reportReason: reason || 'Inappropriate content', reportedBy: req.user._id },
      { new: true }
    );
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });
    res.json({ success: true, message: 'Message reported to administrator', reportedMessage: msg });
  } catch (error) {
    next(error);
  }
};
