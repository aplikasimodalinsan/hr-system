const claimRepository = require('../repositories/claimRepository');
const settingsRepository = require('../repositories/settingsRepository');
const auditRepository = require('../repositories/auditRepository');
const notificationRepository = require('../repositories/notificationRepository');
const { User } = require('../models');

const claimService = {
  calculateTotalHours(startTime, endTime) {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    let totalMinutes = (eh * 60 + em) - (sh * 60 + sm);
    if (totalMinutes < 0) totalMinutes += 24 * 60; // crosses midnight
    return Math.round((totalMinutes / 60) * 100) / 100;
  },

  async createDraft(userId, data) {
    const totalHours = this.calculateTotalHours(data.start_time, data.end_time);

    const claim = await claimRepository.create({
      staff_id: userId,
      claim_type: data.claim_type,
      claim_date: data.claim_date,
      start_time: data.start_time,
      end_time: data.end_time,
      total_hours: totalHours,
      remarks: data.remarks,
      status: 'DRAFT',
    });

    await auditRepository.create({
      user_id: userId,
      action: 'CREATE_CLAIM',
      entity_type: 'claim',
      entity_id: String(claim.id),
      new_value: claim.toJSON(),
    });

    await notificationRepository.create({
      user_id: userId,
      title: 'Draft Created',
      message: `Draft ${data.claim_type} claim for ${data.claim_date} has been created.`,
    });

    return claim;
  },

  async updateDraft(userId, claimId, data) {
    const claim = await claimRepository.findById(claimId);
    if (!claim) throw new Error('Claim not found');
    if (claim.staff_id !== userId) throw new Error('Not authorized');
    if (claim.status !== 'DRAFT') throw new Error('Only draft claims can be edited');

    const oldValue = claim.toJSON();
    const totalHours = data.start_time && data.end_time
      ? this.calculateTotalHours(data.start_time, data.end_time)
      : claim.total_hours;

    const updated = await claimRepository.update(claimId, {
      ...data,
      total_hours: totalHours,
    });

    await auditRepository.create({
      user_id: userId,
      action: 'UPDATE_CLAIM',
      entity_type: 'claim',
      entity_id: String(claimId),
      old_value: oldValue,
      new_value: updated.toJSON(),
    });

    return updated;
  },

  async deleteDraft(userId, claimId) {
    const claim = await claimRepository.findById(claimId);
    if (!claim) throw new Error('Claim not found');
    if (claim.staff_id !== userId) throw new Error('Not authorized');
    if (claim.status !== 'DRAFT') throw new Error('Only draft claims can be deleted');

    await auditRepository.create({
      user_id: userId,
      action: 'DELETE_CLAIM',
      entity_type: 'claim',
      entity_id: String(claimId),
      old_value: claim.toJSON(),
    });

    await claimRepository.delete(claimId);
    return true;
  },

  async cancelClaim(userId, claimId) {
    const claim = await claimRepository.findById(claimId);
    if (!claim) throw new Error('Claim not found');
    if (claim.staff_id !== userId) throw new Error('Not authorized');
    if (!['DRAFT', 'SUBMITTED'].includes(claim.status)) throw new Error('Claim cannot be cancelled');

    const updated = await claimRepository.update(claimId, { status: 'CANCELLED' });

    await auditRepository.create({
      user_id: userId,
      action: 'CANCEL_CLAIM',
      entity_type: 'claim',
      entity_id: String(claimId),
      old_value: { status: claim.status },
      new_value: { status: 'CANCELLED' },
    });

    await notificationRepository.create({
      user_id: userId,
      title: 'Claim Cancelled',
      message: `Your ${claim.claim_type} claim for ${claim.claim_date} has been cancelled.`,
    });

    return updated;
  },

  async validateClaimForSubmission(claim, user) {
    const errors = [];

    if (claim.claim_type === 'OT') {
      if (!user.can_claim_ot) {
        errors.push('You are not eligible to claim OT.');
      }
      const minOtHours = parseFloat(await settingsRepository.getValue('min_ot_claim_hours', '1'));
      if (parseFloat(claim.total_hours) < minOtHours) {
        errors.push(`OT claim must be at least ${minOtHours} hour(s).`);
      }
    }

    if (claim.claim_type === 'OFFDAY') {
      const minOffdayHours = parseFloat(await settingsRepository.getValue('min_offday_hours', '9'));
      if (parseFloat(claim.total_hours) < minOffdayHours) {
        errors.push(`Offday claim must be at least ${minOffdayHours} hours.`);
      }
    }

    return errors;
  },

  async copyClaim(userId, claimId) {
    const original = await claimRepository.findById(claimId);
    if (!original) throw new Error('Claim not found');
    if (original.staff_id !== userId) throw new Error('Not authorized');

    const copy = await claimRepository.create({
      staff_id: userId,
      claim_type: original.claim_type,
      claim_date: original.claim_date,
      start_time: original.start_time,
      end_time: original.end_time,
      total_hours: original.total_hours,
      remarks: original.remarks,
      status: 'DRAFT',
    });

    return copy;
  },
};

module.exports = claimService;
