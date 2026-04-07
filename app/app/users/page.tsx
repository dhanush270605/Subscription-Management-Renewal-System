'use client';

import { useState, useEffect } from 'react';
import { Search, X, Users, ChevronRight, Loader2, CheckCircle2, XCircle, Package, Shield, CreditCard, MoreHorizontal, Key, Trash2, UserPlus } from 'lucide-react';
import { users as initialUsers, User } from '@/lib/dummyData';
import { auditService } from '@/lib/auditService';

const DEPT_COLORS: Record<string,string> = {
  Engineering:'#6366F1', Design:'#8B5CF6', Product:'#00E5A0', Marketing:'#EC4899',
  Finance:'#F59E0B', Operations:'#06B6D4', Sales:'#F97316', Support:'#3B82F6',
  HR:'#10B981', Legal:'#EF4444', 'Data Science':'#A78BFA', DevOps:'#00C4FF', QA:'#FCD34D',
};
const deptColor = (d: string) => DEPT_COLORS[d] ?? '#7C8899';

export default function UsersPage() {
  const [users,   setUsers]   = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [dept,    setDept]    = useState('all');
  const [status,  setStatus]  = useState('all');
  const [page,    setPage]    = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [showManage, setShowManage] = useState<User | null>(null);
  const [newU,    setNewU]    = useState({ name:'', email:'', department:'Engineering', role:'user' as User['role'] });
  const [adding,  setAdding]  = useState(false);
  const PER_PAGE = 15;

  const fetchUsers = async () => {
    setLoading(true);
    // Simulate API delay
    await new Promise(r => setTimeout(r, 800));
    setUsers(initialUsers);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    const avatar = newU.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: newU.name,
      email: newU.email,
      department: newU.department,
      role: newU.role,
      avatar,
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0],
      licenseType: 'Standard',
      paymentStatus: 'Paid'
    };
    setUsers([newUser, ...users]);
    
    // Log the action
    auditService.logAction('change', 'Added New User', newU.name, `User ${newU.name} (${newU.email}) created for ${newU.department}`, newU.name);
    
    setAdding(false);
    setShowAdd(false);
    setNewU({ name:'', email:'', department:'Engineering', role:'user' });
  };

  const handleDeleteUser = (id: string, name: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    auditService.logAction('security', 'Revoked Access', name, `User ${name} access revoked and account deleted from system.`, name);
    setShowManage(null);
  };

  const departments = [...new Set(users.map(u => u.department).filter(Boolean))].sort();

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = !search || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.department?.toLowerCase().includes(q);
    const matchDept   = dept === 'all' || u.department === dept;
    const matchStatus = status === 'all' || u.status === status;
    return matchSearch && matchDept && matchStatus;
  });

  const paginated = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const activeCount   = users.filter(u => u.status === 'active').length;
  const adminCount    = users.filter(u => u.role === 'admin').length;

  return (
    <div className="min-h-full p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto animate-fadeInUp">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-bold" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>User Management</h1>
            <span className="badge badge-teal">
              {users.length} Total
            </span>
          </div>
          <p className="text-gray-mid text-sm Body-sm">Control access, licenses, and subscription tracking with RBAC</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium glass-hover border border-white/5">
            <Shield size={16} className="text-amber" />
            Roles & Permissions
          </button>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <UserPlus size={16} />
            Add User
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label:'Active Users', value:activeCount, icon:Users, color:'#00E5A0' },
          { label:'Admin Level', value:adminCount, icon:Shield, color:'#F59E0B' },
          { label:'Enterprise', value:users.filter(u=>u.licenseType==='Enterprise').length, icon:Package, color:'#6366F1' },
          { label:'Pending Pay', value:users.filter(u=>u.paymentStatus==='Pending').length, icon:CreditCard, color:'#EC4899' },
        ].map((s, i)=>(
          <div key={i} className="float-card p-4 flex items-center gap-4 group">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110" 
                 style={{ background:`${s.color}15`, border:`1px solid ${s.color}25` }}>
              <s.icon size={20} style={{ color:s.color }} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-mid font-bold">{s.label}</p>
              <p className="text-xl font-bold text-white leading-none mt-1">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-mid/50" />
          <input type="text" placeholder="Search by name, email, department..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none glass border-white/5 focus:border-teal/30 focus:bg-white/[0.02] transition-all"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={dept} onChange={e=>{setDept(e.target.value);setPage(1);}} className="py-2.5 px-4 rounded-xl text-xs font-semibold outline-none glass border-white/5 cursor-pointer appearance-none min-w-[150px]">
            <option value="all">All Departments</option>
            {departments.map(d=><option key={d} value={d} className="bg-dark">{d}</option>)}
          </select>
          <select value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}} className="py-2.5 px-4 rounded-xl text-xs font-semibold outline-none glass border-white/5 cursor-pointer appearance-none min-w-[120px]">
            <option value="all">All Status</option>
            <option value="active" className="bg-dark">Active</option>
            <option value="inactive" className="bg-dark">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="float-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[10px] font-bold uppercase tracking-widest text-gray-mid/60">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Security Role</th>
                <th className="px-6 py-4">License</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={6} className="py-20 text-center text-teal"><Loader2 size={24} className="animate-spin mx-auto mb-2" /> Loading users...</td></tr>
              ) : paginated.map((u, i) => {
                const dc = deptColor(u.department);
                return (
                  <tr key={u.id} className="table-row-hover group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs"
                          style={{ background:`linear-gradient(135deg,${dc}20,${dc}05)`, border:`1px solid ${dc}30`, color:dc }}>
                          {u.avatar}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white group-hover:text-teal transition-colors">{u.name}</p>
                          <p className="text-[11px] text-gray-mid">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                        style={{ background:`${dc}12`, border:`1px solid ${dc}25`, color:dc }}>
                        {u.department}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {u.role === 'admin' ? <Shield size={14} className="text-amber" /> : 
                         u.role === 'manager' ? <Users size={14} className="text-indigo" /> : 
                         <UserPlus size={14} className="text-gray-mid" />}
                        <span className="text-xs font-semibold capitalize text-white">{u.role}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold ${u.licenseType === 'Enterprise' ? 'text-teal' : u.licenseType === 'Team' ? 'text-indigo' : 'text-gray-mid'}`}>
                        {u.licenseType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-1.5 text-[11px] font-bold ${
                        u.paymentStatus === 'Paid' ? 'text-teal' : 
                        u.paymentStatus === 'Overdue' ? 'text-red-400' : 'text-amber'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${
                        u.paymentStatus === 'Paid' ? 'bg-teal' : 
                        u.paymentStatus === 'Overdue' ? 'bg-red-400' : 'bg-amber'}`} />
                        {u.paymentStatus}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => setShowManage(u)} className="p-2 rounded-lg hover:bg-white/5 text-gray-mid hover:text-white transition-colors">
                        <MoreHorizontal size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
            <p className="text-xs text-gray-mid">
              Showing {(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex gap-2">
              <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="px-3 py-1.5 rounded-lg text-xs font-medium glass border-white/5 disabled:opacity-40 transition-all hover:border-teal/30">← Prev</button>
              <div className="flex items-center px-4 text-xs font-bold text-teal">Page {page} of {totalPages}</div>
              <button disabled={page===totalPages} onClick={()=>setPage(p=>p+1)} className="px-3 py-1.5 rounded-lg text-xs font-medium glass border-white/5 disabled:opacity-40 transition-all hover:border-teal/30">Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowAdd(false)}>
          <div className="float-card w-full max-w-md p-6 animate-scaleIn" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold" style={{ fontFamily:"'Space Grotesk',sans-serif" }}>Add Team Member</h2>
              <button onClick={() => setShowAdd(false)} className="text-gray-mid hover:text-white transition"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="text-[10px] text-gray-mid font-bold uppercase tracking-widest mb-1.5 block">Full Name</label>
                <input required value={newU.name} onChange={e=>setNewU({...newU,name:e.target.value})} className="w-full px-4 py-2.5 rounded-xl glass border-white/10 outline-none focus:border-teal/50" placeholder="e.g. Kuzhali Natarajan" />
              </div>
              <div>
                <label className="text-[10px] text-gray-mid font-bold uppercase tracking-widest mb-1.5 block">Work Email</label>
                <input type="email" required value={newU.email} onChange={e=>setNewU({...newU,email:e.target.value})} className="w-full px-4 py-2.5 rounded-xl glass border-white/10 outline-none focus:border-teal/50" placeholder="user@company.com" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-mid font-bold uppercase tracking-widest mb-1.5 block">Department</label>
                  <select value={newU.department} onChange={e=>setNewU({...newU,department:e.target.value})} className="w-full px-4 py-2.5 rounded-xl glass border-white/10 outline-none cursor-pointer appearance-none">
                    {Object.keys(DEPT_COLORS).map(d=><option key={d} value={d} className="bg-dark">{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-mid font-bold uppercase tracking-widest mb-1.5 block">Role</label>
                  <select value={newU.role} onChange={e=>setNewU({...newU,role:e.target.value as any})} className="w-full px-4 py-2.5 rounded-xl glass border-white/10 outline-none cursor-pointer appearance-none">
                    <option value="user" className="bg-dark">User</option>
                    <option value="manager" className="bg-dark">Manager</option>
                    <option value="admin" className="bg-dark">Admin</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={()=>setShowAdd(false)} className="flex-1 py-3 rounded-xl text-sm font-bold text-gray-mid hover:text-white transition-colors bg-white/5 border border-white/5">Cancel</button>
                <button type="submit" disabled={adding} className="btn-primary flex-1 py-3 text-sm flex items-center justify-center">
                  {adding ? <Loader2 size={18} className="animate-spin" /> : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage User/License Modal */}
      {showManage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowManage(null)}>
          <div className="float-card w-full max-w-md p-6 animate-scaleIn border-teal/20 shadow-teal/5" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg"
                style={{ background:`linear-gradient(135deg,var(--teal)20,var(--teal)05)`, border:`1px solid var(--teal)30`, color:'var(--teal)' }}>
                {showManage.avatar}
              </div>
              <div>
                <h2 className="text-xl font-bold leading-tight">{showManage.name}</h2>
                <p className="text-xs text-gray-mid">{showManage.email}</p>
              </div>
              <button onClick={() => setShowManage(null)} className="ml-auto text-gray-mid hover:text-white transition"><X size={20} /></button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <button className="flex flex-col items-center gap-2 p-3 rounded-2xl glass-hover border-white/5 text-center">
                  <Shield size={20} className="text-amber" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-mid">Update Role</span>
                </button>
                <button className="flex flex-col items-center gap-2 p-3 rounded-2xl glass-hover border-teal/20 bg-teal/5 text-center">
                  <Key size={20} className="text-teal" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-teal">Manage License</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-mid font-semibold">Subscription Plan</span>
                  <span className="text-white font-bold">{showManage.licenseType}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-mid font-semibold">Payment Status</span>
                  <span className={`font-bold ${showManage.paymentStatus === 'Paid' ? 'text-teal' : 'text-amber'}`}>{showManage.paymentStatus}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-mid font-semibold">Next Invoice</span>
                  <span className="text-white font-bold">May 04, 2026</span>
                </div>
              </div>

              <div className="pt-2">
                <button onClick={() => handleDeleteUser(showManage.id, showManage.name)} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-red-400 hover:bg-red-500/10 transition-colors border border-red-500/10">
                  <Trash2 size={16} />
                  Revoke Access & Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
