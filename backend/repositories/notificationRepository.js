const { Notification } = require('../models');

const notificationRepository = {
  async create(data) {
    return Notification.create(data);
  },

  async findByUserId(userId, { page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    return Notification.findAndCountAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });
  },

  async markAsRead(id) {
    return Notification.update({ is_read: true }, { where: { id } });
  },

  async markAllAsRead(userId) {
    return Notification.update({ is_read: true }, { where: { user_id: userId, is_read: false } });
  },

  async getUnreadCount(userId) {
    return Notification.count({ where: { user_id: userId, is_read: false } });
  },
};

module.exports = notificationRepository;
