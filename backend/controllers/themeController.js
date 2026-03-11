const themeRepository = require('../repositories/themeRepository');

const themeController = {
  async getAll(req, res, next) {
    try {
      const settings = await themeRepository.findAll();
      const themeMap = {};
      settings.forEach((s) => { themeMap[s.key] = s.value; });
      res.json({ settings, themeMap });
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
      const result = await themeRepository.bulkUpdate(settings);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = themeController;
