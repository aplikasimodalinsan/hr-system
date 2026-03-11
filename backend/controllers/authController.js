const authService = require('../services/authService');

const authController = {
  async login(req, res, next) {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
      }
      const result = await authService.login(username, password);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async register(req, res, next) {
    try {
      const user = await authService.register(req.body);
      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  },

  async me(req, res, next) {
    try {
      const userRepository = require('../repositories/userRepository');
      const user = await userRepository.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json(user);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = authController;
