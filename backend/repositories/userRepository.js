const { User, UserSupervisor, OtBalance } = require('../models');

const userRepository = {
  async create(data) {
    return User.create(data);
  },

  async findById(id) {
    return User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        { association: 'supervisors', attributes: ['id', 'username', 'full_name'], through: { attributes: [] } },
      ],
    });
  },

  async findByUsername(username) {
    return User.findOne({ where: { username } });
  },

  async findByEmail(email) {
    return User.findOne({ where: { email } });
  },

  async findAll({ page = 1, limit = 20, role } = {}) {
    const where = {};
    if (role) where.role = role;
    const offset = (page - 1) * limit;
    return User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [
        { association: 'supervisors', attributes: ['id', 'username', 'full_name'], through: { attributes: [] } },
      ],
    });
  },

  async update(id, data) {
    const user = await User.findByPk(id);
    if (!user) return null;
    return user.update(data);
  },

  async assignSupervisors(staffId, supervisorIds) {
    // Remove existing
    await UserSupervisor.destroy({ where: { staff_id: staffId } });
    // Insert new (max 3)
    const records = supervisorIds.slice(0, 3).map((sid) => ({
      staff_id: staffId,
      supervisor_id: sid,
    }));
    return UserSupervisor.bulkCreate(records);
  },

  async getSupervisors(staffId) {
    return UserSupervisor.findAll({ where: { staff_id: staffId } });
  },

  async getSubordinates(supervisorId) {
    return User.findAll({
      attributes: { exclude: ['password'] },
      include: [{
        association: 'supervisors',
        where: { id: supervisorId },
        attributes: [],
        through: { attributes: [] },
      }],
    });
  },
};

module.exports = userRepository;
