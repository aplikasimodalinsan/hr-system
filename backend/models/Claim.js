const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Claim = sequelize.define('Claim', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  staff_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  claim_type: {
    type: DataTypes.ENUM('OT', 'OFFDAY'),
    allowNull: false,
  },
  claim_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  start_time: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  end_time: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  total_hours: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'CANCELLED'),
    defaultValue: 'DRAFT',
  },
  batch_id: {
    type: DataTypes.STRING(20),
    allowNull: true,
    references: { model: 'claim_batches', key: 'batch_id' },
  },
}, {
  tableName: 'claims',
  timestamps: true,
  underscored: true,
});

module.exports = Claim;
