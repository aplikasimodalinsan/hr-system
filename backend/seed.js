require('dotenv').config();
const bcrypt = require('bcryptjs');
const sequelize = require('./config/database');
const {
  User, UserSupervisor, OtBalance, SystemSetting,
  UiLabel, UiMessage, ThemeSetting,
} = require('./models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced.');

    // ── Users ──
    const adminPassword = await bcrypt.hash('admin123', 12);
    const supervisorPassword = await bcrypt.hash('super123', 12);
    const staffPassword = await bcrypt.hash('staff123', 12);

    const [admin] = await User.findOrCreate({
      where: { username: 'admin' },
      defaults: {
        email: 'admin@hrsystem.com',
        password: adminPassword,
        full_name: 'System Administrator',
        role: 'admin',
        can_claim_ot: false,
      },
    });

    const [supervisor] = await User.findOrCreate({
      where: { username: 'supervisor' },
      defaults: {
        email: 'supervisor@hrsystem.com',
        password: supervisorPassword,
        full_name: 'John Supervisor',
        role: 'supervisor',
        can_claim_ot: true,
      },
    });

    const [staff] = await User.findOrCreate({
      where: { username: 'staff' },
      defaults: {
        email: 'staff@hrsystem.com',
        password: staffPassword,
        full_name: 'Jane Staff',
        role: 'staff',
        can_claim_ot: true,
      },
    });

    const [staff2] = await User.findOrCreate({
      where: { username: 'staff2' },
      defaults: {
        email: 'staff2@hrsystem.com',
        password: staffPassword,
        full_name: 'Bob Staff',
        role: 'staff',
        can_claim_ot: false,
      },
    });

    // Assign supervisor to staff
    await UserSupervisor.findOrCreate({
      where: { staff_id: staff.id, supervisor_id: supervisor.id },
    });
    await UserSupervisor.findOrCreate({
      where: { staff_id: staff2.id, supervisor_id: supervisor.id },
    });

    // OT Balance records
    for (const u of [staff, staff2, supervisor]) {
      await OtBalance.findOrCreate({
        where: { staff_id: u.id },
        defaults: { current_ot_hours: 0, total_offdays_earned: 0 },
      });
    }

    console.log('✅ Users seeded.');

    // ── System Settings ──
    const settings = [
      { key: 'system_name', value: 'HR Management System', description: 'Name of the system' },
      { key: 'min_ot_claim_hours', value: '1', description: 'Minimum hours for OT claim' },
      { key: 'min_offday_hours', value: '9', description: 'Minimum hours for offday claim' },
    ];
    for (const s of settings) {
      await SystemSetting.findOrCreate({ where: { key: s.key }, defaults: s });
    }
    console.log('✅ System settings seeded.');

    // ── UI Labels ──
    const labels = [
      { key: 'claim_form_title', label_text: 'OT / Offday Claim', module: 'claims' },
      { key: 'claim_type_label', label_text: 'Claim Type', module: 'claims' },
      { key: 'claim_date_label', label_text: 'Claim Date', module: 'claims' },
      { key: 'start_time_label', label_text: 'Start Time', module: 'claims' },
      { key: 'end_time_label', label_text: 'End Time', module: 'claims' },
      { key: 'total_hours_label', label_text: 'Total Hours', module: 'claims' },
      { key: 'remarks_label', label_text: 'Remarks', module: 'claims' },
      { key: 'attachments_label', label_text: 'Attachments', module: 'claims' },
      { key: 'submit_button', label_text: 'Submit', module: 'claims' },
      { key: 'save_draft_button', label_text: 'Save as Draft', module: 'claims' },
      { key: 'approve_button', label_text: 'Approve', module: 'claims' },
      { key: 'reject_button', label_text: 'Reject', module: 'claims' },
      { key: 'cancel_button', label_text: 'Cancel', module: 'claims' },
      { key: 'dashboard_title', label_text: 'Dashboard', module: 'general' },
      { key: 'draft_claims_title', label_text: 'Draft Claims', module: 'claims' },
      { key: 'claim_history_title', label_text: 'Claim History', module: 'claims' },
      { key: 'pending_approvals_title', label_text: 'Pending Approvals', module: 'claims' },
    ];
    for (const l of labels) {
      await UiLabel.findOrCreate({ where: { key: l.key }, defaults: l });
    }
    console.log('✅ UI labels seeded.');

    // ── UI Messages ──
    const messages = [
      { message_key: 'confirm_submit_claim', message_text: 'Are you sure you want to submit the selected claims?', module: 'claims' },
      { message_key: 'confirm_delete_draft', message_text: 'Are you sure you want to delete this draft claim?', module: 'claims' },
      { message_key: 'confirm_approve_batch', message_text: 'Are you sure you want to approve all claims in this batch?', module: 'claims' },
      { message_key: 'confirm_reject_batch', message_text: 'Are you sure you want to reject all claims in this batch?', module: 'claims' },
      { message_key: 'confirm_cancel_claim', message_text: 'Are you sure you want to cancel this claim?', module: 'claims' },
      { message_key: 'claim_submitted_success', message_text: 'Claims submitted successfully!', module: 'claims' },
      { message_key: 'claim_approved_success', message_text: 'Batch approved successfully!', module: 'claims' },
      { message_key: 'claim_rejected_success', message_text: 'Batch rejected.', module: 'claims' },
    ];
    for (const m of messages) {
      await UiMessage.findOrCreate({ where: { message_key: m.message_key }, defaults: m });
    }
    console.log('✅ UI messages seeded.');

    // ── Theme Settings ──
    const themeSettings = [
      { key: 'system_name', value: 'HR System' },
      { key: 'primary_color', value: '#6366f1' },
      { key: 'secondary_color', value: '#8b5cf6' },
      { key: 'logo_url', value: '' },
    ];
    for (const t of themeSettings) {
      await ThemeSetting.findOrCreate({ where: { key: t.key }, defaults: t });
    }
    console.log('✅ Theme settings seeded.');

    console.log('\n🎉 All seed data created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('  Admin:      admin / admin123');
    console.log('  Supervisor: supervisor / super123');
    console.log('  Staff:      staff / staff123');
    console.log('  Staff 2:    staff2 / staff123 (OT disabled)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seed();
