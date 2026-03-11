const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UiMessage = sequelize.define('UiMessage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  message_key: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
  },
  message_text: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  module: {
    type: DataTypes.STRING(50),
    defaultValue: 'claims',
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'users', key: 'id' },
  },
}, {
  tableName: 'ui_messages',
  timestamps: true,
  underscored: true,
});

module.exports = UiMessage;
