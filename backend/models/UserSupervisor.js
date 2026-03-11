const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserSupervisor = sequelize.define('UserSupervisor', {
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
  supervisor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
}, {
  tableName: 'user_supervisors',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['staff_id', 'supervisor_id'],
    },
  ],
});

module.exports = UserSupervisor;
