const notificationRepository = require('../repositories/notificationRepository');

const notificationController = {
  async getMyNotifications(req, res, next) {
    try {
      const { page, limit } = req.query;
      const result = await notificationRepository.findByUserId(req.user.id, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
      });
      const unreadCount = await notificationRepository.getUnreadCount(req.user.id);
      res.json({ notifications: result.rows, total: result.count, unreadCount });
    } catch (error) {
      next(error);
    }
  },

  async markAsRead(req, res, next) {
    try {
      await notificationRepository.markAsRead(req.params.id);
      res.json({ message: 'Notification marked as read.' });
    } catch (error) {
      next(error);
    }
  },

  async markAllAsRead(req, res, next) {
    try {
      await notificationRepository.markAllAsRead(req.user.id);
      res.json({ message: 'All notifications marked as read.' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = notificationController;
