const batchRepository = require('../repositories/batchRepository');
const claimRepository = require('../repositories/claimRepository');
const otBalanceRepository = require('../repositories/otBalanceRepository');
const settingsRepository = require('../repositories/settingsRepository');
const auditRepository = require('../repositories/auditRepository');
const notificationRepository = require('../repositories/notificationRepository');
const claimService = require('./claimService');
const { User, UserSupervisor } = require('../models');

const batchService = {
  generateBatchId() {
    const now = new Date();
    const dateStr = now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0');
    const seq = String(Math.floor(Math.random() * 99) + 1).padStart(2, '0');
    return `${dateStr}-${seq}`;
  },

  async submitBatch(userId, claimIds) {
    // Get user
    const user = await User.findByPk(userId);
    if (!user) throw new Error('User not found');

    // Validate all claims
    const claims = [];
    const errors = [];
    for (const id of claimIds) {
      const claim = await claimRepository.findById(id);
      if (!claim) {
        errors.push(`Claim ${id} not found.`);
        continue;
      }
      if (claim.staff_id !== userId) {
        errors.push(`Claim ${id} does not belong to you.`);
        continue;
      }
      if (claim.status !== 'DRAFT') {
        errors.push(`Claim ${id} is not in DRAFT status.`);
        continue;
      }

      const validationErrors = await claimService.validateClaimForSubmission(claim, user);
      if (validationErrors.length > 0) {
        errors.push(`Claim ${id}: ${validationErrors.join(', ')}`);
      }
      claims.push(claim);
    }

    if (errors.length > 0) {
      throw new Error(errors.join('\n'));
    }

    // Create batch
    const batchId = this.generateBatchId();
    const batch = await batchRepository.create({
      batch_id: batchId,
      staff_id: userId,
      status: 'SUBMITTED',
      submitted_at: new Date(),
    });

    // Update all claims
    await claimRepository.updateBatchClaims(claimIds, {
      batch_id: batchId,
      status: 'SUBMITTED',
    });

    // Audit + notifications
    for (const claim of claims) {
      await auditRepository.create({
        user_id: userId,
        action: 'SUBMIT_CLAIM',
        entity_type: 'claim',
        entity_id: String(claim.id),
        old_value: { status: 'DRAFT' },
        new_value: { status: 'SUBMITTED', batch_id: batchId },
      });
    }

    await notificationRepository.create({
      user_id: userId,
      title: 'Batch Submitted',
      message: `Batch ${batchId} with ${claims.length} claim(s) has been submitted for approval.`,
    });

    // Notify supervisors
    const supervisorLinks = await UserSupervisor.findAll({ where: { staff_id: userId }, raw: true });
    for (const link of supervisorLinks) {
      await notificationRepository.create({
        user_id: link.supervisor_id,
        title: 'New Claims Pending Approval',
        message: `${user.full_name} submitted batch ${batchId} with ${claims.length} claim(s).`,
      });
    }

    return batch;
  },

  async approveBatch(supervisorId, batchId, remarks) {
    const batch = await batchRepository.findById(batchId);
    if (!batch) throw new Error('Batch not found');
    if (batch.status !== 'SUBMITTED') throw new Error('Batch is not pending approval');

    // Verify supervisor authority
    const link = await UserSupervisor.findOne({
      where: { staff_id: batch.staff_id, supervisor_id: supervisorId },
    });
    if (!link) throw new Error('You are not a supervisor of this staff member');

    // Update batch
    await batchRepository.update(batchId, {
      status: 'APPROVED',
      reviewed_by: supervisorId,
      reviewed_at: new Date(),
      review_remarks: remarks,
    });

    // Update all claims in batch
    const claims = await claimRepository.findByBatch(batchId);
    const claimIds = claims.map((c) => c.id);
    await claimRepository.updateBatchClaims(claimIds, { status: 'APPROVED' });

    // Process OT accumulation
    const minOffdayHours = parseFloat(await settingsRepository.getValue('min_offday_hours', '9'));
    for (const claim of claims) {
      if (claim.claim_type === 'OT') {
        await otBalanceRepository.addOtHours(batch.staff_id, parseFloat(claim.total_hours));
      }
    }

    // Convert accumulated OT to offdays
    await otBalanceRepository.convertOtToOffdays(batch.staff_id, minOffdayHours);

    // Audit
    for (const claim of claims) {
      await auditRepository.create({
        user_id: supervisorId,
        action: 'APPROVE_CLAIM',
        entity_type: 'claim',
        entity_id: String(claim.id),
        old_value: { status: 'SUBMITTED' },
        new_value: { status: 'APPROVED' },
      });
    }

    // Notify staff
    await notificationRepository.create({
      user_id: batch.staff_id,
      title: 'Batch Approved',
      message: `Your batch ${batchId} has been approved.${remarks ? ' Remarks: ' + remarks : ''}`,
    });

    return batch;
  },

  async rejectBatch(supervisorId, batchId, remarks) {
    const batch = await batchRepository.findById(batchId);
    if (!batch) throw new Error('Batch not found');
    if (batch.status !== 'SUBMITTED') throw new Error('Batch is not pending approval');

    const link = await UserSupervisor.findOne({
      where: { staff_id: batch.staff_id, supervisor_id: supervisorId },
    });
    if (!link) throw new Error('You are not a supervisor of this staff member');

    await batchRepository.update(batchId, {
      status: 'REJECTED',
      reviewed_by: supervisorId,
      reviewed_at: new Date(),
      review_remarks: remarks,
    });

    const claims = await claimRepository.findByBatch(batchId);
    const claimIds = claims.map((c) => c.id);
    await claimRepository.updateBatchClaims(claimIds, { status: 'REJECTED' });

    for (const claim of claims) {
      await auditRepository.create({
        user_id: supervisorId,
        action: 'REJECT_CLAIM',
        entity_type: 'claim',
        entity_id: String(claim.id),
        old_value: { status: 'SUBMITTED' },
        new_value: { status: 'REJECTED' },
      });
    }

    await notificationRepository.create({
      user_id: batch.staff_id,
      title: 'Batch Rejected',
      message: `Your batch ${batchId} has been rejected.${remarks ? ' Remarks: ' + remarks : ''}`,
    });

    return batch;
  },
};

module.exports = batchService;
