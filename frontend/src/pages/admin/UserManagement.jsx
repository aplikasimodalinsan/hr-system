import { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../components/Modal';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [supervisors, setSupervisors] = useState([]);
  const [form, setForm] = useState({ username:'', email:'', password:'', full_name:'', role:'staff', can_claim_ot:true });
  const [supForm, setSupForm] = useState({ userId: null, supervisor_ids: [] });
  const [showSupModal, setShowSupModal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { load(); loadSupervisors(); }, []);
  const load = async () => { try { const {data}=await api.get('/users'); setUsers(data.users); } catch(e){} finally { setLoading(false); } };
  const loadSupervisors = async () => { try { const {data}=await api.get('/users/supervisors'); setSupervisors(data); } catch(e){} };

  const handleSave = async () => {
    try {
      setError('');
      if (editUser) { await api.put(`/users/${editUser.id}`, form); }
      else { await api.post('/users', form); }
      setShowForm(false); setEditUser(null);
      setForm({ username:'', email:'', password:'', full_name:'', role:'staff', can_claim_ot:true });
      load();
    } catch (err) { setError(err.response?.data?.error || 'Save failed'); }
  };

  const openEdit = (u) => {
    setEditUser(u);
    setForm({ username:u.username, email:u.email, password:'', full_name:u.full_name, role:u.role, can_claim_ot:u.can_claim_ot });
    setShowForm(true);
  };

  const openSupAssign = (u) => {
    setSupForm({ userId:u.id, supervisor_ids: u.supervisors?.map(s=>s.id)||[] });
    setShowSupModal(true);
  };

  const saveSupervisors = async () => {
    try { await api.put(`/users/${supForm.userId}/supervisors`, { supervisor_ids: supForm.supervisor_ids }); setShowSupModal(false); load(); }
    catch(err){ setError(err.response?.data?.error || 'Failed'); }
  };

  const toggleSup = (id) => {
    setSupForm(prev => ({
      ...prev,
      supervisor_ids: prev.supervisor_ids.includes(id) ? prev.supervisor_ids.filter(x=>x!==id) : [...prev.supervisor_ids, id].slice(0,3)
    }));
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="page-title">User Management</h1>
        <button onClick={()=>{setEditUser(null);setForm({username:'',email:'',password:'',full_name:'',role:'staff',can_claim_ot:true});setShowForm(true);}} className="btn-primary text-sm">+ Add User</button>
      </div>
      {error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-dark-800/50"><tr>
            <th className="table-header">Name</th><th className="table-header">Username</th><th className="table-header">Email</th>
            <th className="table-header">Role</th><th className="table-header">OT</th><th className="table-header">Supervisors</th><th className="table-header">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-dark-700/30">
            {users.map(u=>(
              <tr key={u.id} className="hover:bg-dark-800/30 transition-colors">
                <td className="table-cell font-medium">{u.full_name}</td>
                <td className="table-cell text-dark-400">{u.username}</td>
                <td className="table-cell text-dark-400">{u.email}</td>
                <td className="table-cell"><span className="badge bg-primary-500/20 text-primary-400 border border-primary-500/30">{u.role}</span></td>
                <td className="table-cell">{u.can_claim_ot ? <span className="text-emerald-400">✓</span> : <span className="text-red-400">✗</span>}</td>
                <td className="table-cell text-xs text-dark-400">{u.supervisors?.map(s=>s.full_name).join(', ') || '-'}</td>
                <td className="table-cell">
                  <div className="flex gap-2">
                    <button onClick={()=>openEdit(u)} className="text-xs text-primary-400 hover:text-primary-300">Edit</button>
                    {u.role==='staff' && <button onClick={()=>openSupAssign(u)} className="text-xs text-secondary-400 hover:text-secondary-300">Supervisors</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* User Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={()=>setShowForm(false)}>
          <div className="glass-card p-8 max-w-md w-full animate-slide-up" onClick={e=>e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-6">{editUser ? 'Edit User' : 'Add User'}</h3>
            <div className="space-y-4">
              <input placeholder="Full Name" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} className="input-field" />
              <input placeholder="Username" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} className="input-field" />
              <input placeholder="Email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="input-field" />
              <input placeholder={editUser?'New Password (leave blank)':'Password'} type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="input-field" />
              <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className="select-field">
                <option value="staff">Staff</option><option value="supervisor">Supervisor</option><option value="admin">Admin</option>
              </select>
              <label className="flex items-center gap-2 text-sm text-dark-300">
                <input type="checkbox" checked={form.can_claim_ot} onChange={e=>setForm({...form,can_claim_ot:e.target.checked})} /> Can Claim OT
              </label>
            </div>
            <div className="flex gap-3 mt-6"><button onClick={()=>setShowForm(false)} className="btn-secondary flex-1">Cancel</button><button onClick={handleSave} className="btn-primary flex-1">Save</button></div>
          </div>
        </div>
      )}

      {/* Supervisor Assignment Modal */}
      {showSupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={()=>setShowSupModal(false)}>
          <div className="glass-card p-8 max-w-md w-full animate-slide-up" onClick={e=>e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-2">Assign Supervisors</h3>
            <p className="text-sm text-dark-400 mb-4">Select up to 3 supervisors</p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {supervisors.map(s=>(
                <label key={s.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-dark-700/50 cursor-pointer transition-colors">
                  <input type="checkbox" checked={supForm.supervisor_ids.includes(s.id)} onChange={()=>toggleSup(s.id)} />
                  <span className="text-sm text-white">{s.full_name}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3 mt-6"><button onClick={()=>setShowSupModal(false)} className="btn-secondary flex-1">Cancel</button><button onClick={saveSupervisors} className="btn-primary flex-1">Save</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
