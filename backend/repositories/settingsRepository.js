const { SystemSetting } = require('../models');

const settingsRepository = {
  async findAll() {
    return SystemSetting.findAll({ order: [['key', 'ASC']] });
  },

  async findByKey(key) {
    return SystemSetting.findOne({ where: { key } });
  },

  async getValue(key, defaultValue = null) {
    const setting = await SystemSetting.findOne({ where: { key } });
    return setting ? setting.value : defaultValue;
  },

  async upsert(key, value, description) {
    const existing = await SystemSetting.findOne({ where: { key } });
    if (existing) {
      return existing.update({ value, description });
    }
    return SystemSetting.create({ key, value, description });
  },

  async bulkUpdate(settings) {
    const results = [];
    for (const { key, value, description } of settings) {
      const result = await this.upsert(key, value, description);
      results.push(result);
    }
    return results;
  },
};

module.exports = settingsRepository;
