
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Gamepad2, 
  Monitor, 
  Clock, 
  User, 
  Play,
  Square,
  PackagePlus,
  X,
  ShoppingCart,
  Lock
} from 'lucide-react';
import { 
  Equipment, 
  Client, 
  Session, 
  EquipmentStatus, 
  Product,
  Transaction,
  EquipmentType,
  InventoryMovement
} from '../types';

interface DashboardProps {
  equipment: Equipment[];
  clients: Client[];
  sessions: Session[];
  products: Product[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
  setSessions: React.Dispatch<React.SetStateAction<Session[]>>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  setMovements: React.Dispatch<React.SetStateAction<InventoryMovement[]>>;
  canEdit: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({
  equipment,
  clients,
  sessions,
  products,
  setEquipment,
  setSessions,
  setProducts,
  setTransactions,
  setClients,
  setMovements,
  canEdit
}) => {
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [activeSessionForProduct, setActiveSessionForProduct] = useState<Session | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeSessions = sessions.filter(s => s.status === 'active');

  const startSession = (clientId: string, equipmentId: string) => {
    if (!canEdit) return;
    const newSession: Session = {
      id: Math.random().toString(36).substr(2, 9),
      clientId,
      equipmentId,
      startTime: Date.now(),
      consumedProducts: [],
      totalTimePrice: 0,
      totalProductPrice: 0,
      status: 'active'
    };
    setSessions(prev => [...prev, newSession]);
    setEquipment(prev => prev.map(e => e.id === equipmentId ? { ...e, status: EquipmentStatus.IN_USE } : e));
    setIsSessionModalOpen(false);
  };

  const addProductToSession = (product: Product) => {
    if (!canEdit || !activeSessionForProduct || product.stock <= 0) return;

    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, stock: p.stock - 1 } : p));

    const movement: InventoryMovement = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      type: 'out',
      quantity: 1,
      timestamp: Date.now(),
      reason: 'sale'
    };
    setMovements(prev => [...prev, movement]);

    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionForProduct.id) {
        const existing = s.consumedProducts.find(cp => cp.productId === product.id);
        const newConsumed = existing 
          ? s.consumedProducts.map(cp => cp.productId === product.id ? { ...cp, quantity: cp.quantity + 1 } : cp)
          : [...s.consumedProducts, { productId: product.id, quantity: 1, priceAtTime: product.price }];
        return {
          ...s,
          consumedProducts: newConsumed,
          totalProductPrice: s.totalProductPrice + product.price
        };
      }
      return s;
    }));
    setIsProductModalOpen(false);
  };

  const endSession = (sessionId: string) => {
    if (!canEdit) return;
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return;
    const eq = equipment.find(e => e.id === session.equipmentId);
    const durationHours = (Date.now() - session.startTime) / 3600000;
    const timePrice = durationHours * (eq?.hourlyRate || 0);
    const finalPrice = timePrice + session.totalProductPrice;

    setClients(prev => prev.map(c => c.id === session.clientId ? { ...c, balance: c.balance - finalPrice } : c));
    setTransactions(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      clientId: session.clientId,
      amount: -finalPrice,
      type: 'debit',
      method: 'cash',
      description: `Sessão finalizada: ${eq?.name}`,
      timestamp: Date.now()
    }]);
    setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, status: 'completed', totalTimePrice: timePrice, endTime: Date.now() } : s));
    setEquipment(prev => prev.map(e => e.id === session.equipmentId ? { ...e, status: EquipmentStatus.AVAILABLE } : e));
  };

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Monitor de Estações</h1>
          <p className="text-slate-500">Acompanhamento em tempo real.</p>
        </div>
        {!canEdit && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-xs font-bold uppercase">
            <Lock className="w-3 h-3" /> Modo Somente Visualização
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {equipment.map(item => {
          const activeSess = activeSessions.find(s => s.equipmentId === item.id);
          const client = activeSess ? clients.find(c => c.id === activeSess.clientId) : null;
          const isBusy = item.status === EquipmentStatus.IN_USE;

          return (
            <div key={item.id} className={`bg-slate-900 border rounded-3xl p-5 ${isBusy ? 'border-indigo-500/50 ring-1 ring-indigo-500/20 shadow-xl shadow-indigo-500/5' : 'border-slate-800'}`}>
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isBusy ? 'bg-indigo-600' : 'bg-slate-800 text-slate-500'}`}>
                  {item.type === EquipmentType.PC ? <Monitor className="w-6 h-6" /> : <Gamepad2 className="w-6 h-6" />}
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${isBusy ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>{item.status}</span>
              </div>
              <h3 className="font-bold text-slate-100">{item.name}</h3>
              <p className="text-xs text-slate-500 mb-6 uppercase tracking-wider">{item.type}</p>

              {isBusy && activeSess && client ? (
                <div className="space-y-3">
                  <div className="p-3 bg-indigo-600/5 rounded-xl border border-indigo-500/10">
                    <p className="text-sm font-bold truncate">{client.name}</p>
                    <div className="flex items-center gap-2 text-indigo-400 font-mono mt-1">
                      <Clock className="w-4 h-4" /> {formatTime(now - activeSess.startTime)}
                    </div>
                  </div>
                  {canEdit && (
                    <div className="flex gap-2">
                      <button onClick={() => endSession(activeSess.id)} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"><Square className="w-3 h-3" /> Parar</button>
                      <button onClick={() => { setActiveSessionForProduct(activeSess); setIsProductModalOpen(true); }} className="p-2.5 bg-slate-800 rounded-xl hover:bg-indigo-600 text-white transition-colors"><PackagePlus className="w-4 h-4" /></button>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  disabled={!canEdit || item.status === EquipmentStatus.MAINTENANCE}
                  onClick={() => { setSelectedEquipment(item); setIsSessionModalOpen(true); }} 
                  className={`w-full py-2.5 text-xs font-bold rounded-xl transition-all ${canEdit ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
                >
                  {item.status === EquipmentStatus.MAINTENANCE ? 'Em Manutenção' : 'Iniciar'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Modals para Sessão e Produtos respeitando canEdit */}
      {canEdit && isSessionModalOpen && selectedEquipment && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsSessionModalOpen(false)} />
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-indigo-400"><Play className="w-5 h-5" /> Novo Player: {selectedEquipment.name}</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
              {clients.map(c => (
                <button key={c.id} onClick={() => startSession(c.id, selectedEquipment.id)} className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl hover:bg-indigo-600 hover:border-indigo-400 text-left flex justify-between items-center transition-all group">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-100 group-hover:text-white">{c.name}</span>
                    <span className="text-xs text-slate-500 group-hover:text-indigo-200">Saldo: R$ {c.balance.toFixed(2)}</span>
                  </div>
                  <Plus className="w-4 h-4 text-indigo-500 group-hover:text-white" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {canEdit && isProductModalOpen && activeSessionForProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsProductModalOpen(false)} />
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-indigo-400"><ShoppingCart className="w-5 h-5" /> Lançar Consumo</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
              {products.map(p => (
                <button 
                  key={p.id} 
                  disabled={p.stock <= 0} 
                  onClick={() => addProductToSession(p)} 
                  className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl flex justify-between items-center disabled:opacity-30 hover:border-indigo-500 transition-all group"
                >
                  <div className="text-left">
                    <p className="font-bold group-hover:text-white">{p.name}</p>
                    <p className="text-xs text-slate-500">Estoque: {p.stock} un.</p>
                  </div>
                  <span className="text-emerald-500 font-bold font-mono">R$ {p.price.toFixed(2)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
