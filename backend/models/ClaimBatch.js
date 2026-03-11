const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClaimBatch = sequelize.define('ClaimBatch', {
  batch_id: {
    type: DataTypes.STRING(20),
    primaryKey: true,
  },
  staff_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  status: {
    type: DataTypes.ENUM('SUBMITTED', 'APPROVED', 'REJECTED'),
    defaultValue: 'SUBMITTED',
  },
  submitted_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  reviewed_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'users', key: 'id' },
  },
  reviewed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  review_remarks: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'claim_batches',
  timestamps: true,
  underscored: true,
});

module.exports = ClaimBatch;
