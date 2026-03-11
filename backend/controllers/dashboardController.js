const dashboardService = require('../services/dashboardService');

const dashboardController = {
  async getDashboard(req, res, next) {
    try {
      const role = req.user.role;
      let data = {};

      if (role === 'admin') {
        data = await dashboardService.getAdminDashboard();
      }

      if (role === 'staff' || role === 'supervisor') {
        data = await dashboardService.getStaffDashboard(req.user.id);
      }

      if (role === 'supervisor') {
        const supervisorData = await dashboardService.getSupervisorDashboard(req.user.id);
        data = { ...data, ...supervisorData };
      }

      res.json(data);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = dashboardController;
