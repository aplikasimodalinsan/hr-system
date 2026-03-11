const auditRepository = require('../repositories/auditRepository');

const auditController = {
  async getAll(req, res, next) {
    try {
      const { page, limit, userId, action, entityType } = req.query;
      const result = await auditRepository.findAll({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 50,
        userId: userId ? parseInt(userId) : undefined,
        action,
        entityType,
      });
      res.json({ logs: result.rows, total: result.count });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = auditController;
