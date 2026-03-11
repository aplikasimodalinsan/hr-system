import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function UiMessageManager() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { load(); }, []);
  const load = async () => { try { const {data}=await api.get('/ui-messages'); setMessages(data.messages); } catch(e){} finally { setLoading(false); } };

  const handleChange = (i, val) => { const u=[...messages]; u[i]={...u[i], message_text:val}; setMessages(u); };

  const save = async () => {
    setSaving(true); setMsg('');
    try { await api.put('/ui-messages', { messages: messages.map(m=>({message_key:m.message_key, message_text:m.message_text, module:m.module})) }); setMsg('Messages saved!'); }
    catch(e){ setMsg('Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="page-title">UI Message Manager</h1>
        <button onClick={save} disabled={saving} className="btn-primary text-sm">{saving?'Saving...':'Save All'}</button>
      </div>
      {msg && <div className={`p-3 rounded-xl text-sm ${msg.includes('saved')?'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20':'bg-red-500/10 text-red-400 border border-red-500/20'}`}>{msg}</div>}
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-dark-800/50"><tr><th className="table-header">Key</th><th className="table-header">Message Text</th><th className="table-header">Module</th></tr></thead>
          <tbody className="divide-y divide-dark-700/30">
            {messages.map((m,i)=>(
              <tr key={m.message_key} className="hover:bg-dark-800/30">
                <td className="table-cell font-mono text-xs text-dark-400">{m.message_key}</td>
                <td className="table-cell"><input value={m.message_text} onChange={e=>handleChange(i,e.target.value)} className="input-field py-2 text-sm" /></td>
                <td className="table-cell text-dark-400 text-sm">{m.module}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
