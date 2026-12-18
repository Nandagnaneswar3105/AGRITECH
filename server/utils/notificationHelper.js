const Notification = require('../models/Notification');

const createNotification = async ({ userId, type, title, message, link = '', metadata = {}, io = null }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
      metadata,
    });

    if (io) {
      io.to(`user_${userId.toString()}`).emit('notification', notification);
    }
    return notification;
  } catch (err) {
    console.error('Failed to create notification:', err.message);
    return null;
  }
};

module.exports = { createNotification };
