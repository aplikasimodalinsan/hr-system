const { Claim, ClaimAttachment } = require('../models');

const claimRepository = {
  async create(data) {
    return Claim.create(data);
  },

  async findById(id) {
    return Claim.findByPk(id, {
      include: [
        { association: 'staff', attributes: ['id', 'username', 'full_name'] },
        { association: 'attachments' },
        { association: 'batch' },
      ],
    });
  },

  async findByStaff(staffId, { status, page = 1, limit = 20 } = {}) {
    const where = { staff_id: staffId };
    if (status) where.status = status;
    const offset = (page - 1) * limit;
    return Claim.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [{ association: 'attachments' }],
    });
  },

  async findDraftsByStaff(staffId) {
    return Claim.findAll({
      where: { staff_id: staffId, status: 'DRAFT' },
      order: [['claim_date', 'ASC']],
      include: [{ association: 'attachments' }],
    });
  },

  async update(id, data) {
    const claim = await Claim.findByPk(id);
    if (!claim) return null;
    return claim.update(data);
  },

  async delete(id) {
    return Claim.destroy({ where: { id } });
  },

  async updateBatchClaims(claimIds, data) {
    return Claim.update(data, { where: { id: claimIds } });
  },

  async findByBatch(batchId) {
    return Claim.findAll({
      where: { batch_id: batchId },
      include: [
        { association: 'staff', attributes: ['id', 'username', 'full_name'] },
        { association: 'attachments' },
      ],
    });
  },

  async getStaffClaimStats(staffId) {
    const { fn, col } = require('sequelize');
    const stats = await Claim.findAll({
      where: { staff_id: staffId },
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count'],
      ],
      group: ['status'],
      raw: true,
    });
    return stats;
  },
};

module.exports = claimRepository;
