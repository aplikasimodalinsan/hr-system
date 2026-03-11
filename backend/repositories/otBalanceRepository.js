const { OtBalance } = require('../models');

const otBalanceRepository = {
  async findByStaffId(staffId) {
    return OtBalance.findOne({ where: { staff_id: staffId } });
  },

  async upsert(staffId, data) {
    const existing = await OtBalance.findOne({ where: { staff_id: staffId } });
    if (existing) {
      return existing.update(data);
    }
    return OtBalance.create({ staff_id: staffId, ...data });
  },

  async addOtHours(staffId, hours) {
    let balance = await OtBalance.findOne({ where: { staff_id: staffId } });
    if (!balance) {
      balance = await OtBalance.create({ staff_id: staffId, current_ot_hours: 0, total_offdays_earned: 0 });
    }
    const newHours = parseFloat(balance.current_ot_hours) + parseFloat(hours);
    return balance.update({ current_ot_hours: newHours });
  },

  async convertOtToOffdays(staffId, minOffdayHours) {
    let balance = await OtBalance.findOne({ where: { staff_id: staffId } });
    if (!balance) {
      return { offdays: 0, remaining: 0 };
    }
    const totalOt = parseFloat(balance.current_ot_hours);
    const offdays = Math.floor(totalOt / minOffdayHours);
    const remaining = totalOt % minOffdayHours;

    await balance.update({
      current_ot_hours: remaining,
      total_offdays_earned: balance.total_offdays_earned + offdays,
    });

    return { offdays, remaining };
  },
};

module.exports = otBalanceRepository;
