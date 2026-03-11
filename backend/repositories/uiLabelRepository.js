const { UiLabel } = require('../models');

const uiLabelRepository = {
  async findAll(module) {
    const where = {};
    if (module) where.module = module;
    return UiLabel.findAll({ where, order: [['key', 'ASC']] });
  },

  async findByKey(key) {
    return UiLabel.findOne({ where: { key } });
  },

  async upsert(key, labelText, module, updatedBy) {
    const existing = await UiLabel.findOne({ where: { key } });
    if (existing) {
      return existing.update({ label_text: labelText, module, updated_by: updatedBy });
    }
    return UiLabel.create({ key, label_text: labelText, module, updated_by: updatedBy });
  },

  async bulkUpdate(labels, updatedBy) {
    const results = [];
    for (const { key, label_text, module } of labels) {
      const result = await this.upsert(key, label_text, module, updatedBy);
      results.push(result);
    }
    return results;
  },
};

module.exports = uiLabelRepository;
