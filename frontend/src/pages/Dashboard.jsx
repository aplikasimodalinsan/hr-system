import { useState, useEffect } from 'react';
import { useAuth } from '../store/AuthContext';
import { useLabels } from '../store/LabelContext';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const { user, isAdmin, isSupervisor } = useAuth();
  const { getLabel } = useLabels();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const { data } = await api.get('/dashboard');
      setData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="page-title">{getLabel('dashboard_title', 'Dashboard')}</h1>
        <p className="text-dark-400 mt-1">Welcome back, {user?.full_name}</p>
      </div>

      {/* Admin Dashboard */}
      {isAdmin && data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Total Users" value={data.totalUsers} icon="👥" gradient="from-blue-500 to-cyan-500" />
          <StatCard title="Total Claims" value={data.totalClaims} icon="📋" gradient="from-primary-500 to-secondary-500" />
          <StatCard title="Pending Claims" value={data.pendingClaims} icon="⏳" gradient="from-orange-500 to-amber-500" />
        </div>
      )}

      {/* Staff/Supervisor Dashboard */}
      {!isAdmin && data && (
        <>
          {/* Status Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatusCard label="Draft" count={data.statusCounts?.DRAFT || 0} color="text-dark-300" bg="bg-dark-600/20" />
            <StatusCard label="Submitted" count={data.statusCounts?.SUBMITTED || 0} color="text-blue-400" bg="bg-blue-500/10" />
            <StatusCard label="Approved" count={data.statusCounts?.APPROVED || 0} color="text-emerald-400" bg="bg-emerald-500/10" />
            <StatusCard label="Rejected" count={data.statusCounts?.REJECTED || 0} color="text-red-400" bg="bg-red-500/10" />
            <StatusCard label="Cancelled" count={data.statusCounts?.CANCELLED || 0} color="text-orange-400" bg="bg-orange-500/10" />
          </div>

          {/* OT Balance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="stat-card">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-500/10 to-transparent rounded-bl-full"></div>
              <p className="text-sm text-dark-400 mb-1">Current OT Hours</p>
              <p className="text-4xl font-bold gradient-text">{data.otBalance?.current_ot_hours || 0}</p>
              <p className="text-xs text-dark-500 mt-2">Hours accumulated</p>
            </div>
            <div className="stat-card">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-secondary-500/10 to-transparent rounded-bl-full"></div>
              <p className="text-sm text-dark-400 mb-1">Offdays Earned</p>
              <p className="text-4xl font-bold gradient-text">{data.otBalance?.total_offdays_earned || 0}</p>
              <p className="text-xs text-dark-500 mt-2">Total offdays from OT</p>
            </div>
          </div>

          {/* Supervisor Pending */}
          {isSupervisor && data.pendingCount > 0 && (
            <div className="stat-card border-orange-500/30">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center text-2xl">📥</div>
                <div>
                  <p className="text-lg font-bold text-white">{data.pendingCount} Batch(es) Pending</p>
                  <p className="text-sm text-dark-400">Requires your approval</p>
                </div>
              </div>
            </div>
          )}

          {/* Recent Claims */}
          {data.recentClaims && data.recentClaims.length > 0 && (
            <div className="glass-card overflow-hidden">
              <div className="p-6 border-b border-dark-700/50">
                <h2 className="section-title">Recent Activity</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-dark-800/50">
                    <tr>
                      <th className="table-header">Type</th>
                      <th className="table-header">Date</th>
                      <th className="table-header">Hours</th>
                      <th className="table-header">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-700/30">
                    {data.recentClaims.map((claim) => (
                      <tr key={claim.id} className="hover:bg-dark-800/30 transition-colors">
                        <td className="table-cell font-medium">{claim.claim_type}</td>
                        <td className="table-cell">{claim.claim_date}</td>
                        <td className="table-cell">{claim.total_hours}h</td>
                        <td className="table-cell"><StatusBadge status={claim.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, gradient }) {
  return (
    <div className="stat-card group hover:border-primary-500/30 transition-all duration-300">
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${gradient} opacity-10 rounded-bl-full group-hover:opacity-20 transition-opacity`}></div>
      <div className="text-3xl mb-3">{icon}</div>
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="text-sm text-dark-400 mt-1">{title}</p>
    </div>
  );
}

function StatusCard({ label, count, color, bg }) {
  return (
    <div className={`glass-card p-4 text-center ${bg} border-transparent`}>
      <p className={`text-3xl font-bold ${color}`}>{count}</p>
      <p className="text-xs text-dark-400 mt-1">{label}</p>
    </div>
  );
}
