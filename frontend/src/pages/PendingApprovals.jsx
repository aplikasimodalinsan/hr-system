import { useState, useEffect } from 'react';
import { useLabels } from '../store/LabelContext';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function PendingApprovals() {
  const { getLabel, getMessage } = useLabels();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, type: '', batchId: '' });
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);
  const load = async () => {
    try { const { data } = await api.get('/batches/pending'); setBatches(data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleAction = async () => {
    try {
      const url = `/batches/${modal.batchId}/${modal.type}`;
      await api.put(url, { remarks });
      setModal({ open: false, type: '', batchId: '' });
      setRemarks('');
      load();
    } catch (err) { setError(err.response?.data?.error || 'Action failed'); setModal({ open: false, type: '', batchId: '' }); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-title">{getLabel('pending_approvals_title', 'Pending Approvals')}</h1>
      {error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
      {batches.length === 0 ? (
        <div className="glass-card p-12 text-center text-dark-400">No pending batches.</div>
      ) : (
        batches.map((batch) => (
          <div key={batch.batch_id} className="glass-card overflow-hidden animate-slide-up">
            <div className="p-6 border-b border-dark-700/50 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white">Batch #{batch.batch_id}</h3>
                <p className="text-sm text-dark-400">From: {batch.staff?.full_name} · {batch.claims?.length} claim(s)</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setModal({ open: true, type: 'approve', batchId: batch.batch_id })} className="btn-success text-sm">{getLabel('approve_button', 'Approve')}</button>
                <button onClick={() => setModal({ open: true, type: 'reject', batchId: batch.batch_id })} className="btn-danger text-sm">{getLabel('reject_button', 'Reject')}</button>
              </div>
            </div>
            <table className="w-full">
              <thead className="bg-dark-800/50"><tr>
                <th className="table-header">Type</th><th className="table-header">Date</th><th className="table-header">Start</th>
                <th className="table-header">End</th><th className="table-header">Hours</th><th className="table-header">Remarks</th>
              </tr></thead>
              <tbody className="divide-y divide-dark-700/30">
                {batch.claims?.map((c) => (
                  <tr key={c.id} className="hover:bg-dark-800/30">
                    <td className="table-cell font-semibold text-primary-400">{c.claim_type}</td>
                    <td className="table-cell">{c.claim_date}</td>
                    <td className="table-cell">{c.start_time}</td>
                    <td className="table-cell">{c.end_time}</td>
                    <td className="table-cell font-semibold">{c.total_hours}h</td>
                    <td className="table-cell text-dark-400">{c.remarks || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, type: '', batchId: '' })}
        onConfirm={handleAction}
        title={modal.type === 'approve' ? 'Approve Batch' : 'Reject Batch'}
        message={modal.type === 'approve' ? getMessage('confirm_approve_batch', 'Approve all claims?') : getMessage('confirm_reject_batch', 'Reject all claims?')}
        confirmText={modal.type === 'approve' ? 'Approve' : 'Reject'}
        type={modal.type === 'approve' ? 'success' : 'danger'}>
        <div className="mt-4">
          <label className="block text-sm text-dark-300 mb-2">Remarks (optional)</label>
          <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} className="input-field h-20 resize-none" placeholder="Add remarks..." />
        </div>
      </Modal>
    </div>
  );
}
