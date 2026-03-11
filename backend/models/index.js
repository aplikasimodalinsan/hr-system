const User = require('./User');
const UserSupervisor = require('./UserSupervisor');
const Claim = require('./Claim');
const ClaimBatch = require('./ClaimBatch');
const ClaimAttachment = require('./ClaimAttachment');
const OtBalance = require('./OtBalance');
const Notification = require('./Notification');
const AuditLog = require('./AuditLog');
const SystemSetting = require('./SystemSetting');
const UiLabel = require('./UiLabel');
const UiMessage = require('./UiMessage');
const ThemeSetting = require('./ThemeSetting');

// ── Associations ──

// User <-> Supervisors (many-to-many through UserSupervisor)
User.belongsToMany(User, {
  through: UserSupervisor,
  as: 'supervisors',
  foreignKey: 'staff_id',
  otherKey: 'supervisor_id',
});
User.belongsToMany(User, {
  through: UserSupervisor,
  as: 'subordinates',
  foreignKey: 'supervisor_id',
  otherKey: 'staff_id',
});

// User -> Claims
User.hasMany(Claim, { foreignKey: 'staff_id', as: 'claims' });
Claim.belongsTo(User, { foreignKey: 'staff_id', as: 'staff' });

// User -> ClaimBatches
User.hasMany(ClaimBatch, { foreignKey: 'staff_id', as: 'batches' });
ClaimBatch.belongsTo(User, { foreignKey: 'staff_id', as: 'staff' });
ClaimBatch.belongsTo(User, { foreignKey: 'reviewed_by', as: 'reviewer' });

// ClaimBatch -> Claims
ClaimBatch.hasMany(Claim, { foreignKey: 'batch_id', as: 'claims' });
Claim.belongsTo(ClaimBatch, { foreignKey: 'batch_id', as: 'batch' });

// Claim -> Attachments
Claim.hasMany(ClaimAttachment, { foreignKey: 'claim_id', as: 'attachments' });
ClaimAttachment.belongsTo(Claim, { foreignKey: 'claim_id', as: 'claim' });

// User -> OtBalance
User.hasOne(OtBalance, { foreignKey: 'staff_id', as: 'otBalance' });
OtBalance.belongsTo(User, { foreignKey: 'staff_id', as: 'staff' });

// User -> Notifications
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User -> AuditLogs
User.hasMany(AuditLog, { foreignKey: 'user_id', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  User,
  UserSupervisor,
  Claim,
  ClaimBatch,
  ClaimAttachment,
  OtBalance,
  Notification,
  AuditLog,
  SystemSetting,
  UiLabel,
  UiMessage,
  ThemeSetting,
};
