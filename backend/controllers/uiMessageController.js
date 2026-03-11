const uiMessageRepository = require('../repositories/uiMessageRepository');

const uiMessageController = {
  async getAll(req, res, next) {
    try {
      const { module } = req.query;
      const messages = await uiMessageRepository.findAll(module);
      const messageMap = {};
      messages.forEach((m) => { messageMap[m.message_key] = m.message_text; });
      res.json({ messages, messageMap });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'messages must be an array.' });
      }
      const result = await uiMessageRepository.bulkUpdate(messages, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = uiMessageController;
