import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLabels } from '../store/LabelContext';
import { useAuth } from '../store/AuthContext';
import api from '../services/api';

export default function ClaimForm() {
  const { getLabel } = useLabels();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    claim_type: 'OT',
    claim_date: '',
    start_time: '',
    end_time: '',
    remarks: '',
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalHours, setTotalHours] = useState(0);

  const calculateHours = (start, end) => {
    if (!start || !end) return 0;
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    let mins = (eh * 60 + em) - (sh * 60 + sm);
    if (mins < 0) mins += 24 * 60;
    return Math.round((mins / 60) * 100) / 100;
  };

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value };
    setForm(updated);
    if (e.target.name === 'start_time' || e.target.name === 'end_time') {
      setTotalHours(calculateHours(updated.start_time, updated.end_time));
    }
  };

  const handleFileChange = (e) => {
    setFiles([...e.target.files]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data: claim } = await api.post('/claims', form);

      // Upload attachments
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('claim_id', claim.id);
        await api.post('/attachments', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      navigate('/claims/drafts');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create claim');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      <h1 className="page-title mb-8">{getLabel('claim_form_title', 'New Claim')}</h1>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('claim_type_label', 'Claim Type')}</label>
          <select name="claim_type" value={form.claim_type} onChange={handleChange} className="select-field">
            <option value="OT">Overtime (OT)</option>
            <option value="OFFDAY">Offday</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('claim_date_label', 'Claim Date')}</label>
          <input type="date" name="claim_date" value={form.claim_date} onChange={handleChange} className="input-field" required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('start_time_label', 'Start Time')}</label>
            <input type="time" name="start_time" value={form.start_time} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('end_time_label', 'End Time')}</label>
            <input type="time" name="end_time" value={form.end_time} onChange={handleChange} className="input-field" required />
          </div>
        </div>

        {totalHours > 0 && (
          <div className="p-4 rounded-xl bg-primary-500/10 border border-primary-500/20">
            <p className="text-sm text-dark-300">{getLabel('total_hours_label', 'Total Hours')}</p>
            <p className="text-2xl font-bold gradient-text">{totalHours} hours</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('remarks_label', 'Remarks')}</label>
          <textarea name="remarks" value={form.remarks} onChange={handleChange} className="input-field h-24 resize-none" placeholder="Add any notes..."></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-300 mb-2">{getLabel('attachments_label', 'Attachments')}</label>
          <div className="border-2 border-dashed border-dark-600 rounded-xl p-6 text-center hover:border-primary-500/50 transition-colors">
            <input type="file" onChange={handleFileChange} multiple accept=".pdf,.png,.jpg,.jpeg" className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer">
              <svg className="w-10 h-10 mx-auto text-dark-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              <p className="text-sm text-dark-400">Click to upload or drag files</p>
              <p className="text-xs text-dark-500 mt-1">PDF, PNG, JPG (max 5MB)</p>
            </label>
          </div>
          {files.length > 0 && (
            <div className="mt-3 space-y-2">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-dark-800/50 text-sm text-dark-300">
                  <svg className="w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                  {f.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">{getLabel('cancel_button', 'Cancel')}</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Saving...' : getLabel('save_draft_button', 'Save as Draft')}
          </button>
        </div>
      </form>
    </div>
  );
}
