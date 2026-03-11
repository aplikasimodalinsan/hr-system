import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);
  const load = async () => {
    try { const { data } = await api.get('/notifications'); setNotifications(data.notifications); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    load();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    load();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Notifications</h1>
        <button onClick={markAllRead} className="btn-secondary text-sm">Mark all read</button>
      </div>
      {notifications.length === 0 ? (
        <div className="glass-card p-12 text-center text-dark-400">No notifications.</div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
              className={`glass-card p-4 cursor-pointer transition-all duration-200 ${n.is_read ? 'opacity-60' : 'border-primary-500/30 hover:border-primary-500/50'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold text-white text-sm">{n.title}</h4>
                  <p className="text-sm text-dark-300 mt-1">{n.message}</p>
                </div>
                {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-2"></span>}
              </div>
              <p className="text-xs text-dark-500 mt-2">{new Date(n.created_at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
