export default function StatusBadge({ status }) {
  const classMap = {
    DRAFT: 'badge-draft',
    SUBMITTED: 'badge-submitted',
    APPROVED: 'badge-approved',
    REJECTED: 'badge-rejected',
    CANCELLED: 'badge-cancelled',
  };

  return (
    <span className={classMap[status] || 'badge-draft'}>
      {status}
    </span>
  );
}
