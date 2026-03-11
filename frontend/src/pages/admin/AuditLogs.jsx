import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [page]);
  const load = async () => {
    setLoading(true);
    try { const {data}=await api.get('/audit-logs', { params:{page, limit:30} }); setLogs(data.logs); setTotal(data.total); }
    catch(e){ console.error(e); }
    finally { setLoading(false); }
  };

  const totalPages = Math.ceil(total / 30);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-title">Audit Logs</h1>
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : (
          <table className="w-full">
            <thead className="bg-dark-800/50"><tr>
              <th className="table-header">Time</th><th className="table-header">User</th><th className="table-header">Action</th>
              <th className="table-header">Entity</th><th className="table-header">Entity ID</th>
            </tr></thead>
            <tbody className="divide-y divide-dark-700/30">
              {logs.map(l=>(
                <tr key={l.id} className="hover:bg-dark-800/30">
                  <td className="table-cell text-xs text-dark-400">{new Date(l.created_at).toLocaleString()}</td>
                  <td className="table-cell text-sm">{l.user?.full_name||'System'}</td>
                  <td className="table-cell"><span className="badge bg-primary-500/20 text-primary-400 border border-primary-500/30">{l.action}</span></td>
                  <td className="table-cell text-dark-400 text-sm">{l.entity_type}</td>
                  <td className="table-cell font-mono text-xs text-dark-500">{l.entity_id||'-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="btn-secondary text-sm disabled:opacity-30">Prev</button>
          <span className="text-sm text-dark-400">Page {page} of {totalPages}</span>
          <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages} className="btn-secondary text-sm disabled:opacity-30">Next</button>
        </div>
      )}
    </div>
  );
}
