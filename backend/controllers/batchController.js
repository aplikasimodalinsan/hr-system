const batchService = require('../services/batchService');
const batchRepository = require('../repositories/batchRepository');

const batchController = {
  async submit(req, res, next) {
    try {
      const { claim_ids } = req.body;
      if (!claim_ids || !Array.isArray(claim_ids) || claim_ids.length === 0) {
        return res.status(400).json({ error: 'claim_ids is required and must be a non-empty array.' });
      }
      const batch = await batchService.submitBatch(req.user.id, claim_ids);
      res.status(201).json(batch);
    } catch (error) {
      next(error);
    }
  },

  async approve(req, res, next) {
    try {
      const { remarks } = req.body;
      const batch = await batchService.approveBatch(req.user.id, req.params.batchId, remarks);
      res.json(batch);
    } catch (error) {
      next(error);
    }
  },

  async reject(req, res, next) {
    try {
      const { remarks } = req.body;
      const batch = await batchService.rejectBatch(req.user.id, req.params.batchId, remarks);
      res.json(batch);
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const batch = await batchRepository.findById(req.params.batchId);
      if (!batch) return res.status(404).json({ error: 'Batch not found' });
      res.json(batch);
    } catch (error) {
      next(error);
    }
  },

  async getMyBatches(req, res, next) {
    try {
      const batches = await batchRepository.findByStaff(req.user.id);
      res.json(batches);
    } catch (error) {
      next(error);
    }
  },

  async getPending(req, res, next) {
    try {
      const batches = await batchRepository.findPendingForSupervisor(req.user.id);
      res.json(batches);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = batchController;
