const uiLabelRepository = require('../repositories/uiLabelRepository');

const uiLabelController = {
  async getAll(req, res, next) {
    try {
      const { module } = req.query;
      const labels = await uiLabelRepository.findAll(module);
      // Return as key-value map for frontend
      const labelMap = {};
      labels.forEach((l) => { labelMap[l.key] = l.label_text; });
      res.json({ labels, labelMap });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { labels } = req.body;
      if (!labels || !Array.isArray(labels)) {
        return res.status(400).json({ error: 'labels must be an array.' });
      }
      const result = await uiLabelRepository.bulkUpdate(labels, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = uiLabelController;
