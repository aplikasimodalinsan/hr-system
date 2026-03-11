const userRepository = require('../repositories/userRepository');
const bcrypt = require('bcryptjs');
const auditRepository = require('../repositories/auditRepository');
const { OtBalance } = require('../models');

const userController = {
  async getAll(req, res, next) {
    try {
      const { page, limit, role } = req.query;
      const result = await userRepository.findAll({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        role,
      });
      res.json({ users: result.rows, total: result.count });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const user = await userRepository.findById(req.params.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json(user);
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const hashedPassword = await bcrypt.hash(req.body.password, 12);
      const user = await userRepository.create({ ...req.body, password: hashedPassword });
      // Create OT Balance record
      await OtBalance.create({ staff_id: user.id, current_ot_hours: 0, total_offdays_earned: 0 });
      const { password, ...userWithout } = user.toJSON();
      res.status(201).json(userWithout);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { password, ...data } = req.body;
      if (password) {
        data.password = await bcrypt.hash(password, 12);
      }
      const user = await userRepository.update(req.params.id, data);
      if (!user) return res.status(404).json({ error: 'User not found' });
      const { password: _, ...userWithout } = user.toJSON();
      res.json(userWithout);
    } catch (error) {
      next(error);
    }
  },

  async assignSupervisors(req, res, next) {
    try {
      const { supervisor_ids } = req.body;
      if (!supervisor_ids || !Array.isArray(supervisor_ids)) {
        return res.status(400).json({ error: 'supervisor_ids must be an array.' });
      }
      if (supervisor_ids.length > 3) {
        return res.status(400).json({ error: 'Maximum 3 supervisors allowed.' });
      }
      await userRepository.assignSupervisors(req.params.id, supervisor_ids);
      const user = await userRepository.findById(req.params.id);
      res.json(user);
    } catch (error) {
      next(error);
    }
  },

  async getSupervisors(req, res, next) {
    try {
      const result = await userRepository.findAll({ role: 'supervisor', limit: 100 });
      res.json(result.rows);
    } catch (error) {
      next(error);
    }
  },

  async getSubordinates(req, res, next) {
    try {
      const subordinates = await userRepository.getSubordinates(req.user.id);
      res.json(subordinates);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = userController;
