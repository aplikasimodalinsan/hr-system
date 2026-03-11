const { ClaimAttachment } = require('../models');

const attachmentRepository = {
  async create(data) {
    return ClaimAttachment.create(data);
  },

  async findByClaimId(claimId) {
    return ClaimAttachment.findAll({ where: { claim_id: claimId } });
  },

  async findById(id) {
    return ClaimAttachment.findByPk(id);
  },

  async delete(id) {
    return ClaimAttachment.destroy({ where: { id } });
  },

  async deleteByClaimId(claimId) {
    return ClaimAttachment.destroy({ where: { claim_id: claimId } });
  },
};

module.exports = attachmentRepository;
