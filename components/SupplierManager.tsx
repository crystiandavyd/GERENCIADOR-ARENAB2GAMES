
import React, { useState } from 'react';
import { Truck, Plus, Trash2, Edit2, X, Search, Lock } from 'lucide-react';
import { Supplier } from '../types';

interface SupplierManagerProps {
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  /** Whether the user has permission to edit suppliers */
  canEdit: boolean;
}

const SupplierManager: React.FC<SupplierManagerProps> = ({ suppliers, setSuppliers, canEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState({ name: '', contact: '' });

  const openAdd = () => {
    // Only allow opening the modal if user has edit permission
    if (!canEdit) return;
    setEditingItem(null);
    setFormData({ name: '', contact: '' });
    setShowModal(true);
  };

  const openEdit = (item: Supplier) => {
    // Only allow editing if user has permission
    if (!canEdit) return;
    setEditingItem(item);
    setFormData({ name: item.name, contact: item.contact || '' });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (editingItem) {
      setSuppliers(prev => prev.map(s => s.id === editingItem.id ? { ...s, ...formData } : s));
    } else {
      const newSupplier = { id: Math.random().toString(36).substr(2, 9), ...formData };
      setSuppliers(prev => [...prev, newSupplier]);
    }
    setShowModal(false);
  };

  const remove = (id: string) => {
    // Only allow removal if user has permission
    if (!canEdit) return;
    if (confirm('Deseja remover este fornecedor?')) {
      setSuppliers(prev => prev.filter(s => s.id !== id));
    }
  };

  const filtered = suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Fornecedores</h1>
          <p className="text-slate-500">Gestão de parceiros para entrada de estoque.</p>
        </div>
        {canEdit ? (
          <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2">
            <Plus className="w-5 h-5" /> Novo Fornecedor
          </button>
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-xs font-bold uppercase">
            <Lock className="w-3 h-3" /> Somente Visualização
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-slate-800">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Buscar fornecedor..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white"
            />
          </div>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-950/50 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              <th className="px-6 py-4">Nome</th>
              <th className="px-6 py-4">Contato</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map(s => (
              <tr key={s.id} className="hover:bg-slate-800/30">
                <td className="px-6 py-4 font-semibold text-slate-200">{s.name}</td>
                <td className="px-6 py-4 text-sm text-slate-400">{s.contact}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    {/* Hide edit/delete actions if canEdit is false */}
                    {canEdit && (
                      <>
                        <button onClick={() => openEdit(s)} className="p-2 text-indigo-400 hover:bg-indigo-400/10 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => remove(s.id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canEdit && showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <form onSubmit={handleSubmit} className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-xl font-bold">{editingItem ? 'Editar Fornecedor' : 'Novo Fornecedor'}</h2>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <input 
                placeholder="Nome da Empresa"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <input 
                placeholder="Email ou Telefone de Contato"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white"
                value={formData.contact}
                onChange={e => setFormData({...formData, contact: e.target.value})}
              />
            </div>
            <div className="p-6 bg-slate-950/50 flex justify-end gap-3">
              <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 text-slate-400">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default SupplierManager;
