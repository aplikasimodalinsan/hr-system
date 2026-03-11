const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ThemeSetting = sequelize.define('ThemeSetting', {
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
  value: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'theme_settings',
  timestamps: true,
  underscored: true,
});

module.exports = ThemeSetting;
