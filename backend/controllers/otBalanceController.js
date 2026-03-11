const otBalanceRepository = require('../repositories/otBalanceRepository');

const otBalanceController = {
  async getMyBalance(req, res, next) {
    try {
      let balance = await otBalanceRepository.findByStaffId(req.user.id);
      if (!balance) {
        balance = { current_ot_hours: 0, total_offdays_earned: 0 };
      }
      res.json(balance);
    } catch (error) {
      next(error);
    }
  },

  async getByStaffId(req, res, next) {
    try {
      let balance = await otBalanceRepository.findByStaffId(req.params.staffId);
      if (!balance) {
        balance = { current_ot_hours: 0, total_offdays_earned: 0 };
      }
      res.json(balance);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = otBalanceController;
