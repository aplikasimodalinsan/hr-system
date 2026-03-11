import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLabels } from '../store/LabelContext';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function DraftClaims() {
  const { getLabel, getMessage } = useLabels();
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { loadDrafts(); }, []);

  const loadDrafts = async () => {
    try {
      const { data } = await api.get('/claims/drafts');
      setDrafts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    setSelected(selected.length === drafts.length ? [] : drafts.map((d) => d.id));
  };

  const handleSubmitBatch = async () => {
    try {
      setError('');
      await api.post('/batches/submit', { claim_ids: selected });
      setShowSubmitModal(false);
      setSelected([]);
      loadDrafts();
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed');
      setShowSubmitModal(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/claims/${deleteId}`);
      setShowDeleteModal(false);
      setDeleteId(null);
      loadDrafts();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
      setShowDeleteModal(false);
    }
  };

  const handleCopy = async (id) => {
    try {
      await api.post(`/claims/${id}/copy`);
      loadDrafts();
    } catch (err) {
      setError(err.response?.data?.error || 'Copy failed');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="page-title">{getLabel('draft_claims_title', 'Draft Claims')}</h1>
        <div className="flex gap-3">
          <button onClick={() => navigate('/claims/new')} className="btn-secondary text-sm">+ New Claim</button>
          {selected.length > 0 && (
            <button onClick={() => setShowSubmitModal(true)} className="btn-primary text-sm">
              {getLabel('submit_button', 'Submit')} ({selected.length})
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm whitespace-pre-line">{error}</div>
      )}

      {drafts.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <svg className="w-16 h-16 mx-auto text-dark-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          <p className="text-dark-400">No draft claims yet.</p>
          <button onClick={() => navigate('/claims/new')} className="btn-primary mt-4 text-sm">Create your first claim</button>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead className="bg-dark-800/50">
              <tr>
                <th className="table-header w-10">
                  <input type="checkbox" checked={selected.length === drafts.length} onChange={toggleAll} className="rounded border-dark-500" />
                </th>
                <th className="table-header">Type</th>
                <th className="table-header">Date</th>
                <th className="table-header">Start</th>
                <th className="table-header">End</th>
                <th className="table-header">Hours</th>
                <th className="table-header">Remarks</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700/30">
              {drafts.map((d) => (
                <tr key={d.id} className={`transition-colors ${selected.includes(d.id) ? 'bg-primary-500/5' : 'hover:bg-dark-800/30'}`}>
                  <td className="table-cell">
                    <input type="checkbox" checked={selected.includes(d.id)} onChange={() => toggleSelect(d.id)} className="rounded border-dark-500" />
                  </td>
                  <td className="table-cell"><span className="font-semibold text-primary-400">{d.claim_type}</span></td>
                  <td className="table-cell">{d.claim_date}</td>
                  <td className="table-cell">{d.start_time}</td>
                  <td className="table-cell">{d.end_time}</td>
                  <td className="table-cell font-semibold">{d.total_hours}h</td>
                  <td className="table-cell text-dark-400 max-w-[200px] truncate">{d.remarks || '-'}</td>
                  <td className="table-cell">
                    <div className="flex gap-2">
                      <button onClick={() => navigate(`/claims/edit/${d.id}`)} className="text-xs text-primary-400 hover:text-primary-300 transition-colors">Edit</button>
                      <button onClick={() => handleCopy(d.id)} className="text-xs text-dark-400 hover:text-white transition-colors">Copy</button>
                      <button onClick={() => { setDeleteId(d.id); setShowDeleteModal(true); }} className="text-xs text-red-400 hover:text-red-300 transition-colors">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onConfirm={handleSubmitBatch}
        title="Submit Claims"
        message={getMessage('confirm_submit_claim', `Are you sure you want to submit ${selected.length} claim(s)?`)}
        confirmText={getLabel('submit_button', 'Submit')}
        type="info"
      />

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Draft"
        message={getMessage('confirm_delete_draft', 'Are you sure you want to delete this draft claim?')}
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
}
