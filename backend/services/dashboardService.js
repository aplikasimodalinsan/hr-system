const claimRepository = require('../repositories/claimRepository');
const otBalanceRepository = require('../repositories/otBalanceRepository');
const notificationRepository = require('../repositories/notificationRepository');
const { Claim } = require('../models');

const dashboardService = {
  async getStaffDashboard(userId) {
    // Claim stats by status
    const stats = await claimRepository.getStaffClaimStats(userId);
    const statusCounts = {
      DRAFT: 0,
      SUBMITTED: 0,
      APPROVED: 0,
      REJECTED: 0,
      CANCELLED: 0,
    };
    stats.forEach((s) => {
      statusCounts[s.status] = parseInt(s.count, 10);
    });

    // OT Balance
    const balance = await otBalanceRepository.findByStaffId(userId);

    // Recent claims
    const recentClaims = await Claim.findAll({
      where: { staff_id: userId },
      order: [['updated_at', 'DESC']],
      limit: 10,
      include: [{ association: 'batch' }],
    });

    // Unread notification count
    const unreadCount = await notificationRepository.getUnreadCount(userId);

    return {
      statusCounts,
      otBalance: balance ? {
        current_ot_hours: parseFloat(balance.current_ot_hours),
        total_offdays_earned: balance.total_offdays_earned,
      } : { current_ot_hours: 0, total_offdays_earned: 0 },
      recentClaims,
      unreadNotifications: unreadCount,
    };
  },

  async getSupervisorDashboard(userId) {
    const batchRepository = require('../repositories/batchRepository');
    const pendingBatches = await batchRepository.findPendingForSupervisor(userId);

    return {
      pendingBatches,
      pendingCount: pendingBatches.length,
    };
  },

  async getAdminDashboard() {
    const { User } = require('../models');
    const totalUsers = await User.count();
    const totalClaims = await Claim.count();
    const pendingClaims = await Claim.count({ where: { status: 'SUBMITTED' } });

    return {
      totalUsers,
      totalClaims,
      pendingClaims,
    };
  },
};

module.exports = dashboardService;
