const { AuditLog } = require('../models');

const auditRepository = {
  async create(data) {
    return AuditLog.create(data);
  },

  async findAll({ page = 1, limit = 50, userId, action, entityType }) {
    const where = {};
    if (userId) where.user_id = userId;
    if (action) where.action = action;
    if (entityType) where.entity_type = entityType;

    const offset = (page - 1) * limit;
    return AuditLog.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [{ association: 'user', attributes: ['id', 'username', 'full_name'] }],
    });
  },
};

module.exports = auditRepository;
