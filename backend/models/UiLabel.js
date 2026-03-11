const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UiLabel = sequelize.define('UiLabel', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  key: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
  },
  label_text: {
    type: DataTypes.STRING(255),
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
  tableName: 'ui_labels',
  timestamps: true,
  underscored: true,
});

module.exports = UiLabel;
