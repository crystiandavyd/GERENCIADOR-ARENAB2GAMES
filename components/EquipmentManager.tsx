
import React, { useState } from 'react';
import { 
  Gamepad2, 
  Plus, 
  Settings2, 
  Trash2, 
  AlertTriangle,
  Zap,
  Monitor,
  X,
  Lock
} from 'lucide-react';
import { Equipment, EquipmentType, EquipmentStatus } from '../types';

interface EquipmentManagerProps {
  equipment: Equipment[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
  /** Whether the user has permission to edit equipment */
  canEdit: boolean;
}

const EquipmentManager: React.FC<EquipmentManagerProps> = ({ equipment, setEquipment, canEdit }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Equipment | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: EquipmentType.PC,
    hourlyRate: 15
  });

  const openAddModal = () => {
    // Only allow if user has permission
    if (!canEdit) return;
    setEditingItem(null);
    setFormData({ name: '', type: EquipmentType.PC, hourlyRate: 15 });
    setIsModalOpen(true);
  };

  const openEditModal = (item: Equipment) => {
    // Only allow if user has permission
    if (!canEdit) return;
    setEditingItem(item);
    setFormData({ name: item.name, type: item.type, hourlyRate: item.hourlyRate });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (editingItem) {
      setEquipment(prev => prev.map(e => e.id === editingItem.id ? { 
        ...e, 
        name: formData.name, 
        type: formData.type, 
        hourlyRate: formData.hourlyRate 
      } : e));
    } else {
      const item: Equipment = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        type: formData.type,
        status: EquipmentStatus.AVAILABLE,
        hourlyRate: formData.hourlyRate
      };
      setEquipment(prev => [...prev, item]);
    }
    setIsModalOpen(false);
  };

  const removeEquipment = (id: string) => {
    // Only allow if user has permission
    if (!canEdit) return;
    if (confirm('Tem certeza que deseja remover esta estação?')) {
      setEquipment(prev => prev.filter(e => e.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Estações</h1>
          <p className="text-slate-500">Configure consoles, PCs e valores de hora.</p>
        </div>
        {canEdit ? (
          <button 
            onClick={openAddModal}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-900/20"
          >
            <Plus className="w-5 h-5" /> Nova Estação
          </button>
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-xs font-bold uppercase">
            <Lock className="w-3 h-3" /> Modo Somente Visualização
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {equipment.map((item) => (
          <div key={item.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl hover:border-slate-700 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
                  {item.type === EquipmentType.PC ? <Monitor className="w-6 h-6" /> : <Gamepad2 className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="font-bold">{item.name}</h3>
                  <p className="text-xs text-slate-500 uppercase">{item.type}</p>
                </div>
              </div>
              <div className="flex gap-1">
                {/* Hide edit/delete actions if canEdit is false */}
                {canEdit && (
                  <>
                    <button 
                      onClick={() => openEditModal(item)}
                      className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors"
                    >
                      <Settings2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => removeEquipment(item.id)}
                      className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
            
            <div className="mt-6 flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                <Zap className="w-3.5 h-3.5 text-indigo-500" />
                Valor/Hora
              </div>
              <span className="font-mono font-bold text-indigo-400">R$ {item.hourlyRate.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      {canEdit && isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <form onSubmit={handleSubmit} className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-xl font-bold">{editingItem ? 'Editar Estação' : 'Nova Estação de Jogo'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Nome/Identificação</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Tipo de Equipamento</label>
                <select 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 text-white"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value as EquipmentType})}
                >
                  {Object.values(EquipmentType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Valor por Hora (R$)</label>
                <input 
                  type="number" 
                  required
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({...formData, hourlyRate: Number(e.target.value)})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 text-white"
                />
              </div>
            </div>
            <div className="p-6 bg-slate-950/50 flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-sm text-slate-400">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 rounded-xl text-sm font-bold text-white">
                {editingItem ? 'Salvar Alterações' : 'Salvar Estação'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EquipmentManager;
