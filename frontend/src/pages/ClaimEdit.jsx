import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLabels } from '../store/LabelContext';
import api from '../services/api';

export default function ClaimEdit() {
  const { getLabel } = useLabels();
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ claim_type:'OT', claim_date:'', start_time:'', end_time:'', remarks:'' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [totalHours, setTotalHours] = useState(0);

  useEffect(() => { loadClaim(); }, [id]);
  const loadClaim = async () => {
    try {
      const { data } = await api.get(`/claims/${id}`);
      setForm({ claim_type:data.claim_type, claim_date:data.claim_date, start_time:data.start_time, end_time:data.end_time, remarks:data.remarks||'' });
      setTotalHours(parseFloat(data.total_hours));
    } catch (e) { setError('Claim not found'); }
    finally { setLoading(false); }
  };

  const calcHours = (s, e) => {
    if(!s||!e) return 0;
    const [sh,sm]=s.split(':').map(Number); const [eh,em]=e.split(':').map(Number);
    let m=(eh*60+em)-(sh*60+sm); if(m<0)m+=1440;
    return Math.round((m/60)*100)/100;
  };

  const handleChange = (e) => {
    const u = { ...form, [e.target.name]: e.target.value }; setForm(u);
    if (e.target.name==='start_time'||e.target.name==='end_time') setTotalHours(calcHours(u.start_time,u.end_time));
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try { await api.put(`/claims/${id}`, form); navigate('/claims/drafts'); }
    catch(err){ setError(err.response?.data?.error||'Update failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      <h1 className="page-title mb-8">Edit Draft Claim</h1>
      {error && <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
      <form onSubmit={handleSave} className="glass-card p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('claim_type_label','Type')}</label>
          <select name="claim_type" value={form.claim_type} onChange={handleChange} className="select-field">
            <option value="OT">Overtime (OT)</option><option value="OFFDAY">Offday</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('claim_date_label','Date')}</label>
          <input type="date" name="claim_date" value={form.claim_date} onChange={handleChange} className="input-field" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('start_time_label','Start')}</label>
            <input type="time" name="start_time" value={form.start_time} onChange={handleChange} className="input-field" required /></div>
          <div><label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('end_time_label','End')}</label>
            <input type="time" name="end_time" value={form.end_time} onChange={handleChange} className="input-field" required /></div>
        </div>
        {totalHours > 0 && (<div className="p-4 rounded-xl bg-primary-500/10 border border-primary-500/20">
          <p className="text-sm text-dark-300">{getLabel('total_hours_label','Total Hours')}</p>
          <p className="text-2xl font-bold gradient-text">{totalHours} hours</p></div>)}
        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('remarks_label','Remarks')}</label>
          <textarea name="remarks" value={form.remarks} onChange={handleChange} className="input-field h-24 resize-none" />
        </div>
        <div className="flex gap-3 pt-4">
          <button type="button" onClick={()=>navigate('/claims/drafts')} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">{saving?'Saving...':'Update Draft'}</button>
        </div>
      </form>
    </div>
  );
}
