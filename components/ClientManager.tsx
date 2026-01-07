
import React, { useState } from 'react';
import { 
  UserPlus, 
  Search, 
  Phone, 
  Wallet,
  X,
  Edit2,
  Trash2,
  FileText,
  History,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Lock
} from 'lucide-react';
import { Client, Transaction } from '../types';

interface ClientManagerProps {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  canEdit: boolean;
}

const ClientManager: React.FC<ClientManagerProps> = ({ clients, setClients, transactions, setTransactions, canEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [rechargeAmount, setRechargeAmount] = useState<string>('');
  const [formData, setFormData] = useState({ name: '', phone: '' });

  const clientTransactions = selectedClient 
    ? transactions.filter(t => t.clientId === selectedClient.id).sort((a,b) => b.timestamp - a.timestamp)
    : [];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !formData.name) return;
    if (editingClient) {
      setClients(prev => prev.map(c => c.id === editingClient.id ? { ...c, ...formData } : c));
    } else {
      const client: Client = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        phone: formData.phone,
        balance: 0,
        status: 'active',
        joinedAt: Date.now()
      };
      setClients(prev => [...prev, client]);
    }
    setShowAddModal(false);
  };

  const handleRecharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !selectedClient || !rechargeAmount) return;
    const amount = parseFloat(rechargeAmount);
    setClients(prev => prev.map(c => c.id === selectedClient.id ? { ...c, balance: c.balance + amount } : c));
    setTransactions(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      clientId: selectedClient.id,
      amount,
      type: 'credit',
      method: 'cash',
      description: 'Depósito de Créditos',
      timestamp: Date.now()
    }]);
    setShowRechargeModal(false);
    setRechargeAmount('');
  };

  const deleteClient = (id: string) => {
    if (!canEdit) return;
    if (confirm('Deseja remover este cliente?')) {
      setClients(prev => prev.filter(c => c.id !== id));
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Clientes</h1>
          <p className="text-slate-500">Controle de saldo e extrato de consumo.</p>
        </div>
        {canEdit ? (
          <button onClick={() => { setEditingClient(null); setFormData({name:'', phone:''}); setShowAddModal(true); }} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-500 transition-colors">
            <UserPlus className="w-5 h-5" /> Novo Cliente
          </button>
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-xs font-bold uppercase">
            <Lock className="w-3 h-3" /> Somente Visualização
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl shadow-black/20">
        <div className="p-6 border-b border-slate-800">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              placeholder="Buscar cliente..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-950/50 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              <th className="px-6 py-4">Nome</th>
              <th className="px-6 py-4">Saldo</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filteredClients.map(client => (
              <tr key={client.id} className="hover:bg-slate-800/30 group transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-200">{client.name}</span>
                    <span className="text-xs text-slate-500">{client.phone}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`font-mono font-bold ${client.balance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    R$ {client.balance.toFixed(2)}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => { setSelectedClient(client); setShowHistoryModal(true); }} className="p-2 text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-colors" title="Ficha/Extrato"><FileText className="w-4 h-4" /></button>
                    {canEdit && (
                      <>
                        <button onClick={() => { setSelectedClient(client); setShowRechargeModal(true); }} className="p-2 text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors" title="Depósito"><Wallet className="w-4 h-4" /></button>
                        <button onClick={() => { setEditingClient(client); setFormData({name: client.name, phone: client.phone}); setShowAddModal(true); }} className="p-2 text-slate-400 hover:bg-indigo-600/10 rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteClient(client.id)} className="p-2 text-slate-400 hover:bg-red-600/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Ficha do Cliente */}
      {showHistoryModal && selectedClient && (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-black/90 backdrop-blur-md flex justify-center p-4">
          <div className="absolute inset-0" onClick={() => setShowHistoryModal(false)} />
          <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col max-h-[90vh] shadow-2xl my-auto">
            <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center text-white">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center font-bold text-xl">{selectedClient.name.charAt(0)}</div>
                <div>
                  <h2 className="text-xl font-bold">{selectedClient.name}</h2>
                  <p className="text-sm text-slate-400">Saldo Atual: <span className="text-emerald-500 font-bold font-mono">R$ {selectedClient.balance.toFixed(2)}</span></p>
                </div>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="text-slate-500 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <History className="w-4 h-4" /> Histórico Financeiro
              </h3>
              <div className="space-y-3">
                {clientTransactions.length > 0 ? clientTransactions.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.type === 'credit' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                        {t.type === 'credit' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-slate-200">{t.description}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">{new Date(t.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className={`font-mono font-bold ${t.type === 'credit' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {t.type === 'credit' ? '+' : '-'} R$ {Math.abs(t.amount).toFixed(2)}
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-12 text-slate-500 italic">Nenhuma movimentação para exibir.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Adicionar Cliente */}
      {canEdit && showAddModal && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/80 backdrop-blur-sm flex justify-center p-4">
          <div className="absolute inset-0" onClick={() => setShowAddModal(false)} />
          <form onSubmit={handleFormSubmit} className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl my-auto">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
              <h2 className="text-xl font-bold flex items-center gap-2 text-white"><UserPlus className="w-5 h-5 text-indigo-500" /> {editingClient ? 'Editar Cliente' : 'Novo Cliente'}</h2>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <input 
                placeholder="Nome Completo"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 transition-all outline-none"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <input 
                placeholder="WhatsApp / Telefone"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 transition-all outline-none"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="p-6 bg-slate-950/50 flex justify-end gap-3 border-t border-slate-800">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-6 py-2 text-slate-400 font-semibold hover:text-white transition-colors">Cancelar</button>
              <button type="submit" className="px-8 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Depósito */}
      {canEdit && showRechargeModal && selectedClient && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/80 backdrop-blur-sm flex justify-center p-4">
          <div className="absolute inset-0" onClick={() => setShowRechargeModal(false)} />
          <form onSubmit={handleRecharge} className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl my-auto">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50 text-white">
              <h2 className="text-xl font-bold flex items-center gap-2 text-emerald-500"><Wallet className="w-5 h-5" /> Depósito</h2>
              <button type="button" onClick={() => setShowRechargeModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-400">Cliente: <span className="text-white font-bold">{selectedClient.name}</span></p>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 font-bold">R$</span>
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="0,00"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-white text-3xl font-mono focus:border-emerald-500 transition-all outline-none"
                  value={rechargeAmount}
                  onChange={e => setRechargeAmount(e.target.value)}
                />
              </div>
            </div>
            <div className="p-6 bg-slate-950/50 border-t border-slate-800">
              <button type="submit" className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all">
                Confirmar <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ClientManager;
