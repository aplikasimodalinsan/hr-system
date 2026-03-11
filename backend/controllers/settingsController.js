const settingsRepository = require('../repositories/settingsRepository');

const settingsController = {
  async getAll(req, res, next) {
    try {
      const settings = await settingsRepository.findAll();
      res.json(settings);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { settings } = req.body;
      if (!settings || !Array.isArray(settings)) {
        return res.status(400).json({ error: 'settings must be an array.' });
      }
      const result = await settingsRepository.bulkUpdate(settings);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = settingsController;
