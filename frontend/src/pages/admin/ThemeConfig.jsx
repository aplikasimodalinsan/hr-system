import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useTheme } from '../../store/ThemeContext';

export default function ThemeConfig() {
  const { loadTheme } = useTheme();
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { load(); }, []);
  const load = async () => { try { const {data}=await api.get('/theme'); setSettings(data.settings); } catch(e){} finally { setLoading(false); } };

  const handleChange = (i, val) => { const u=[...settings]; u[i]={...u[i], value:val}; setSettings(u); };

  const save = async () => {
    setSaving(true); setMsg('');
    try { await api.put('/theme', { settings: settings.map(s=>({key:s.key, value:s.value})) }); setMsg('Theme saved!'); loadTheme(); }
    catch(e){ setMsg('Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="page-title">Theme Configuration</h1>
      {msg && <div className={`p-3 rounded-xl text-sm ${msg.includes('saved')?'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20':'bg-red-500/10 text-red-400 border border-red-500/20'}`}>{msg}</div>}
      <div className="glass-card p-6 space-y-4">
        {settings.map((s,i) => (
          <div key={s.key}>
            <label className="block text-sm font-medium text-dark-300 mb-2 capitalize">{s.key.replace(/_/g,' ')}</label>
            {s.key.includes('color') ? (
              <div className="flex gap-3 items-center">
                <input type="color" value={s.value||'#6366f1'} onChange={e=>handleChange(i,e.target.value)} className="w-12 h-10 rounded-lg border border-dark-600 cursor-pointer" />
                <input value={s.value} onChange={e=>handleChange(i,e.target.value)} className="input-field" />
              </div>
            ) : (
              <input value={s.value||''} onChange={e=>handleChange(i,e.target.value)} className="input-field" />
            )}
          </div>
        ))}
        <button onClick={save} disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Theme'}</button>
      </div>
    </div>
  );
}
