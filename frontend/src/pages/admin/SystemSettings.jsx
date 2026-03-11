import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function SystemSettings() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { load(); }, []);
  const load = async () => { try { const {data}=await api.get('/settings'); setSettings(data); } catch(e){} finally { setLoading(false); } };

  const handleChange = (i, val) => {
    const updated = [...settings]; updated[i] = {...updated[i], value: val}; setSettings(updated);
  };

  const save = async () => {
    setSaving(true); setMsg('');
    try { await api.put('/settings', { settings: settings.map(s=>({key:s.key, value:s.value, description:s.description})) }); setMsg('Settings saved!'); }
    catch(e){ setMsg('Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="page-title">System Settings</h1>
      {msg && <div className={`p-3 rounded-xl text-sm ${msg.includes('saved') ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>{msg}</div>}
      <div className="glass-card p-6 space-y-4">
        {settings.map((s,i) => (
          <div key={s.key}>
            <label className="block text-sm font-medium text-dark-300 mb-1">{s.key}</label>
            {s.description && <p className="text-xs text-dark-500 mb-2">{s.description}</p>}
            <input value={s.value} onChange={e=>handleChange(i,e.target.value)} className="input-field" />
          </div>
        ))}
        <button onClick={save} disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Settings'}</button>
      </div>
    </div>
  );
}
