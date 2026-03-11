const { UiMessage } = require('../models');

const uiMessageRepository = {
  async findAll(module) {
    const where = {};
    if (module) where.module = module;
    return UiMessage.findAll({ where, order: [['message_key', 'ASC']] });
  },

  async findByKey(key) {
    return UiMessage.findOne({ where: { message_key: key } });
  },

  async upsert(key, text, module, updatedBy) {
    const existing = await UiMessage.findOne({ where: { message_key: key } });
    if (existing) {
      return existing.update({ message_text: text, module, updated_by: updatedBy });
    }
    return UiMessage.create({ message_key: key, message_text: text, module, updated_by: updatedBy });
  },

  async bulkUpdate(messages, updatedBy) {
    const results = [];
    for (const { message_key, message_text, module } of messages) {
      const result = await this.upsert(message_key, message_text, module, updatedBy);
      results.push(result);
    }
    return results;
  },
};

module.exports = uiMessageRepository;
