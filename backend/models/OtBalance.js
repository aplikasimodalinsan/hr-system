const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OtBalance = sequelize.define('OtBalance', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  staff_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: { model: 'users', key: 'id' },
  },
  current_ot_hours: {
    type: DataTypes.DECIMAL(7, 2),
    defaultValue: 0,
  },
  total_offdays_earned: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'ot_balance',
  timestamps: true,
  underscored: true,
});

module.exports = OtBalance;
