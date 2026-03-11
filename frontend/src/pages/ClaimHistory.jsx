import { useState, useEffect } from 'react';
import { useLabels } from '../store/LabelContext';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function ClaimHistory() {
  const { getLabel } = useLabels();
  const [claims, setClaims] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadClaims(); }, [page, statusFilter]);

  const loadClaims = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/claims/my', { params });
      setClaims(data.claims);
      setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const totalPages = Math.ceil(total / 20);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="page-title">{getLabel('claim_history_title', 'Claim History')}</h1>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="select-field w-48">
          <option value="">All Status</option>
          <option value="DRAFT">Draft</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : claims.length === 0 ? (
          <div className="p-12 text-center text-dark-400">No claims found.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-dark-800/50"><tr>
              <th className="table-header">ID</th><th className="table-header">Type</th><th className="table-header">Date</th>
              <th className="table-header">Start</th><th className="table-header">End</th><th className="table-header">Hours</th>
              <th className="table-header">Status</th><th className="table-header">Batch</th>
            </tr></thead>
            <tbody className="divide-y divide-dark-700/30">
              {claims.map((c) => (
                <tr key={c.id} className="hover:bg-dark-800/30 transition-colors">
                  <td className="table-cell font-mono text-xs text-dark-400">#{c.id}</td>
                  <td className="table-cell font-semibold text-primary-400">{c.claim_type}</td>
                  <td className="table-cell">{c.claim_date}</td>
                  <td className="table-cell">{c.start_time}</td>
                  <td className="table-cell">{c.end_time}</td>
                  <td className="table-cell font-semibold">{c.total_hours}h</td>
                  <td className="table-cell"><StatusBadge status={c.status} /></td>
                  <td className="table-cell text-xs text-dark-400">{c.batch_id || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="btn-secondary text-sm disabled:opacity-30">Prev</button>
          <span className="text-sm text-dark-400">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} className="btn-secondary text-sm disabled:opacity-30">Next</button>
        </div>
      )}
    </div>
  );
}
