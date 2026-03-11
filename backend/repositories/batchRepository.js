const { ClaimBatch, Claim } = require('../models');

const batchRepository = {
  async create(data) {
    return ClaimBatch.create(data);
  },

  async findById(batchId) {
    return ClaimBatch.findByPk(batchId, {
      include: [
        { association: 'staff', attributes: ['id', 'username', 'full_name'] },
        { association: 'reviewer', attributes: ['id', 'username', 'full_name'] },
        {
          association: 'claims',
          include: [{ association: 'attachments' }],
        },
      ],
    });
  },

  async findPendingForSupervisor(supervisorId) {
    // Get subordinate IDs first
    const { UserSupervisor } = require('../models');
    const subs = await UserSupervisor.findAll({
      where: { supervisor_id: supervisorId },
      attributes: ['staff_id'],
      raw: true,
    });
    const staffIds = subs.map((s) => s.staff_id);
    if (staffIds.length === 0) return [];

    return ClaimBatch.findAll({
      where: { staff_id: staffIds, status: 'SUBMITTED' },
      order: [['submitted_at', 'ASC']],
      include: [
        { association: 'staff', attributes: ['id', 'username', 'full_name'] },
        {
          association: 'claims',
          include: [{ association: 'attachments' }],
        },
      ],
    });
  },

  async update(batchId, data) {
    const batch = await ClaimBatch.findByPk(batchId);
    if (!batch) return null;
    return batch.update(data);
  },

  async findByStaff(staffId) {
    return ClaimBatch.findAll({
      where: { staff_id: staffId },
      order: [['submitted_at', 'DESC']],
      include: [
        { association: 'claims' },
        { association: 'reviewer', attributes: ['id', 'username', 'full_name'] },
      ],
    });
  },
};

module.exports = batchRepository;
