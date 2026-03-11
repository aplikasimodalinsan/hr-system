const { ThemeSetting } = require('../models');

const themeRepository = {
  async findAll() {
    return ThemeSetting.findAll({ order: [['key', 'ASC']] });
  },

  async getValue(key, defaultValue = null) {
    const setting = await ThemeSetting.findOne({ where: { key } });
    return setting ? setting.value : defaultValue;
  },

  async upsert(key, value) {
    const existing = await ThemeSetting.findOne({ where: { key } });
    if (existing) {
      return existing.update({ value });
    }
    return ThemeSetting.create({ key, value });
  },

  async bulkUpdate(settings) {
    const results = [];
    for (const { key, value } of settings) {
      const result = await this.upsert(key, value);
      results.push(result);
    }
    return results;
  },
};

module.exports = themeRepository;
