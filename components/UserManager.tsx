
import React, { useState } from 'react';
import { ShieldCheck, UserPlus, Search, Edit2, Trash2, X, Check, ShieldAlert, Lock, Eye, EyeOff } from 'lucide-react';
import { AppUser, UserPermissions } from '../types';

interface UserManagerProps {
  users: AppUser[];
  setUsers: React.Dispatch<React.SetStateAction<AppUser[]>>;
  canEdit: boolean;
}

const UserManager: React.FC<UserManagerProps> = ({ users, setUsers, canEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState<Partial<AppUser>>({
    username: '',
    password: '',
    name: '',
    role: 'staff',
    permissions: {
      dashboard: { view: true, edit: true },
      clients: { view: true, edit: true },
      equipment: { view: true, edit: true },
      inventory: { view: true, edit: true },
      suppliers: { view: true, edit: true },
      finance: { view: true, edit: true },
      insights: { view: true, edit: true },
      users: { view: false, edit: false },
    }
  });

  const openAdd = () => {
    if (!canEdit) return;
    setEditingUser(null);
    setFormData({
      username: '',
      password: '',
      name: '',
      role: 'staff',
      permissions: {
        dashboard: { view: true, edit: true },
        clients: { view: true, edit: true },
        equipment: { view: true, edit: true },
        inventory: { view: true, edit: true },
        suppliers: { view: true, edit: true },
        finance: { view: true, edit: true },
        insights: { view: true, edit: true },
        users: { view: false, edit: false },
      }
    });
    setShowModal(true);
  };

  const openEdit = (user: AppUser) => {
    if (!canEdit) return;
    setEditingUser(user);
    setFormData({ ...user });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;

    if (editingUser) {
      setUsers(prev => prev.map(u => u.id === editingUser.id ? (formData as AppUser) : u));
    } else {
      const newUser: AppUser = {
        ...(formData as AppUser),
        id: Math.random().toString(36).substr(2, 9)
      };
      setUsers(prev => [...prev, newUser]);
    }
    setShowModal(false);
  };

  const togglePermission = (module: keyof UserPermissions, type: 'view' | 'edit') => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions!,
        [module]: {
          ...prev.permissions![module],
          [type]: !prev.permissions![module][type]
        }
      }
    }));
  };

  const filtered = users.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const modules = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'clients', label: 'Clientes' },
    { key: 'equipment', label: 'Estações' },
    { key: 'inventory', label: 'Estoque' },
    { key: 'suppliers', label: 'Fornecedores' },
    { key: 'finance', label: 'Financeiro' },
    { key: 'insights', label: 'Insights AI' },
    { key: 'users', label: 'Usuários' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Usuários</h1>
          <p className="text-slate-500">Controle quem acessa e altera dados no Nexus Hub.</p>
        </div>
        {canEdit && (
          <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-500 transition-colors">
            <UserPlus className="w-5 h-5" /> Novo Usuário
          </button>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              placeholder="Buscar usuário..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-950/50 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              <th className="px-6 py-4">Usuário</th>
              <th className="px-6 py-4">Cargo</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map(user => (
              <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-200">{user.name}</span>
                    <span className="text-xs text-slate-500">@{user.username}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${user.role === 'admin' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-500/10 text-slate-400'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(user)} disabled={!canEdit} className="p-2 text-indigo-400 hover:bg-indigo-400/10 rounded-lg disabled:opacity-30"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => setUsers(prev => prev.filter(u => u.id !== user.id))} disabled={!canEdit || user.username === 'admin'} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg disabled:opacity-30"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/80 backdrop-blur-sm flex justify-center p-4">
          <div className="absolute inset-0" onClick={() => setShowModal(false)} />
          <form onSubmit={handleSubmit} className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl my-auto">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
              <h2 className="text-xl font-bold flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-indigo-500" /> {editingUser ? 'Editar Usuário' : 'Novo Usuário'}</h2>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Nome de Exibição</label>
                  <input required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Username (Login)</label>
                  <input required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Perfil</label>
                  <select className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as 'admin' | 'staff'})}>
                    <option value="staff">Staff (Funcionário)</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Senha de Acesso</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"}
                      required 
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all" 
                      value={formData.password} 
                      onChange={e => setFormData({...formData, password: e.target.value})} 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-400 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold text-indigo-500 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> Matriz de Permissões
                </h3>
                
                <div className="grid grid-cols-1 gap-2">
                  <div className="flex items-center text-[10px] font-bold text-slate-500 uppercase px-4 py-1">
                    <div className="flex-1">Módulo</div>
                    <div className="w-20 text-center">Visualizar</div>
                    <div className="w-20 text-center">Editar</div>
                  </div>
                  {modules.map(mod => (
                    <div key={mod.key} className="flex items-center p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors group">
                      <div className="flex-1 text-sm font-semibold">{mod.label}</div>
                      <div className="w-20 flex justify-center">
                        <button 
                          type="button"
                          onClick={() => togglePermission(mod.key as keyof UserPermissions, 'view')}
                          className={`w-10 h-6 rounded-full transition-colors relative flex items-center ${formData.permissions![mod.key as keyof UserPermissions].view ? 'bg-emerald-600' : 'bg-slate-800'}`}
                        >
                          <div className={`absolute w-4 h-4 bg-white rounded-full transition-transform ${formData.permissions![mod.key as keyof UserPermissions].view ? 'translate-x-5' : 'translate-x-1'}`} />
                        </button>
                      </div>
                      <div className="w-20 flex justify-center">
                        <button 
                          type="button"
                          onClick={() => togglePermission(mod.key as keyof UserPermissions, 'edit')}
                          className={`w-10 h-6 rounded-full transition-colors relative flex items-center ${formData.permissions![mod.key as keyof UserPermissions].edit ? 'bg-emerald-600' : 'bg-slate-800'}`}
                        >
                          <div className={`absolute w-4 h-4 bg-white rounded-full transition-transform ${formData.permissions![mod.key as keyof UserPermissions].edit ? 'translate-x-5' : 'translate-x-1'}`} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-950/50 flex justify-end gap-3 border-t border-slate-800">
              <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 text-slate-400 font-semibold hover:text-white transition-colors">Cancelar</button>
              <button type="submit" className="px-8 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all flex items-center gap-2 shadow-lg shadow-indigo-900/20">
                <Check className="w-5 h-5" /> Salvar Usuário
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default UserManager;
