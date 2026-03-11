const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClaimAttachment = sequelize.define('ClaimAttachment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  claim_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'claims', key: 'id' },
  },
  file_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  file_path: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  file_type: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },
  uploaded_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  uploaded_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'claim_attachments',
  timestamps: false,
  underscored: true,
});

module.exports = ClaimAttachment;
