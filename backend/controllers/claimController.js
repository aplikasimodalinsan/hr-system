const claimService = require('../services/claimService');
const claimRepository = require('../repositories/claimRepository');

const claimController = {
  async create(req, res, next) {
    try {
      const claim = await claimService.createDraft(req.user.id, req.body);
      res.status(201).json(claim);
    } catch (error) {
      next(error);
    }
  },

  async getMyDrafts(req, res, next) {
    try {
      const drafts = await claimRepository.findDraftsByStaff(req.user.id);
      res.json(drafts);
    } catch (error) {
      next(error);
    }
  },

  async getMyClaims(req, res, next) {
    try {
      const { status, page, limit } = req.query;
      const result = await claimRepository.findByStaff(req.user.id, {
        status,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
      });
      res.json({ claims: result.rows, total: result.count });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const claim = await claimRepository.findById(req.params.id);
      if (!claim) return res.status(404).json({ error: 'Claim not found' });
      res.json(claim);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const claim = await claimService.updateDraft(req.user.id, parseInt(req.params.id), req.body);
      res.json(claim);
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      await claimService.deleteDraft(req.user.id, parseInt(req.params.id));
      res.json({ message: 'Draft claim deleted.' });
    } catch (error) {
      next(error);
    }
  },

  async cancel(req, res, next) {
    try {
      const claim = await claimService.cancelClaim(req.user.id, parseInt(req.params.id));
      res.json(claim);
    } catch (error) {
      next(error);
    }
  },

  async copy(req, res, next) {
    try {
      const claim = await claimService.copyClaim(req.user.id, parseInt(req.params.id));
      res.status(201).json(claim);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = claimController;
