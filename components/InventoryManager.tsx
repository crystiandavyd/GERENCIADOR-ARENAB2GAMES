
import React, { useState } from 'react';
import { Package, Plus, Search, AlertCircle, ShoppingCart, X, Trash2, Edit2, FileText, History, TrendingUp, TrendingDown, Truck, Lock } from 'lucide-react';
import { Product, Supplier, InventoryMovement } from '../types';

interface InventoryManagerProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  suppliers: Supplier[];
  movements: InventoryMovement[];
  setMovements: React.Dispatch<React.SetStateAction<InventoryMovement[]>>;
  /** Whether the user has permission to edit inventory */
  canEdit: boolean;
}

const InventoryManager: React.FC<InventoryManagerProps> = ({ products, setProducts, suppliers, movements, setMovements, canEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const [formData, setFormData] = useState({ name: '', category: 'Snack', price: '', stock: '' });
  const [purchaseData, setPurchaseData] = useState({ supplierId: '', productId: '', quantity: '', unitCost: '' });

  const productMovements = selectedProduct 
    ? movements.filter(m => m.productId === selectedProduct.id).sort((a,b) => b.timestamp - a.timestamp)
    : [];

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? {
        ...p, name: formData.name, category: formData.category, price: parseFloat(formData.price), stock: parseInt(formData.stock)
      } : p));
    } else {
      const product: Product = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock)
      };
      setProducts(prev => [...prev, product]);
    }
    setShowModal(false);
  };

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const qty = parseInt(purchaseData.quantity);
    const cost = parseFloat(purchaseData.unitCost);
    const prodId = purchaseData.productId;

    setProducts(prev => prev.map(p => p.id === prodId ? { ...p, stock: p.stock + qty, lastCost: cost } : p));
    setMovements(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      productId: prodId,
      type: 'in',
      quantity: qty,
      unitCost: cost,
      supplierId: purchaseData.supplierId,
      reason: 'purchase',
      timestamp: Date.now()
    }]);
    setShowPurchaseModal(false);
    setPurchaseData({ supplierId: '', productId: '', quantity: '', unitCost: '' });
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Estoque & Produtos</h1>
          <p className="text-slate-500">Controle de entradas por notas e saídas por vendas.</p>
        </div>
        <div className="flex gap-3">
          {canEdit ? (
            <>
              <button onClick={() => setShowPurchaseModal(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2">
                <Truck className="w-5 h-5" /> Entrada de Nota
              </button>
              <button onClick={() => { setEditingProduct(null); setFormData({name:'', category:'Snack', price:'', stock:''}); setShowModal(true); }} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2">
                <Plus className="w-5 h-5" /> Novo Produto
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl text-xs font-bold uppercase">
              <Lock className="w-3 h-3" /> Somente Visualização
            </div>
          )}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-slate-800">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input placeholder="Filtrar estoque..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-white outline-none" />
          </div>
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-950/50 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              <th className="px-6 py-4">Produto</th>
              <th className="px-6 py-4">Estoque</th>
              <th className="px-6 py-4">Preço Venda</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map(p => (
              <tr key={p.id} className="hover:bg-slate-800/30">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-200">{p.name}</span>
                    <span className="text-[10px] text-slate-500">{p.category}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 font-mono font-bold text-slate-300">
                    {p.stock} un. {p.stock < 10 && <AlertCircle className="w-3.5 h-3.5 text-red-500" />}
                  </div>
                </td>
                <td className="px-6 py-4 font-mono font-bold text-emerald-500">R$ {p.price.toFixed(2)}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => { setSelectedProduct(p); setShowHistoryModal(true); }} className="p-2 text-indigo-400 hover:bg-indigo-400/10 rounded-lg" title="Histórico de Movimento (Kardex)"><History className="w-4 h-4" /></button>
                    {/* Hide edit/delete actions if canEdit is false */}
                    {canEdit && (
                      <>
                        <button onClick={() => { setEditingProduct(p); setFormData({name:p.name, category:p.category, price:p.price.toString(), stock:p.stock.toString()}); setShowModal(true); }} className="p-2 text-slate-400 hover:bg-indigo-600/10 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => setProducts(prev => prev.filter(item => item.id !== p.id))} className="p-2 text-slate-400 hover:bg-red-600/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Kardex do Produto */}
      {showHistoryModal && selectedProduct && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setShowHistoryModal(false)} />
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">{selectedProduct.name}</h2>
                <p className="text-sm text-slate-500">Estoque Atual: <span className="text-white font-bold">{selectedProduct.stock} unidades</span></p>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="text-slate-500 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="space-y-2">
                {productMovements.length > 0 ? productMovements.map(m => (
                  <div key={m.id} className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${m.type === 'in' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                        {m.type === 'in' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{m.reason === 'purchase' ? 'Entrada (Nota)' : m.reason === 'sale' ? 'Venda (Consumo)' : 'Ajuste'}</p>
                        <p className="text-[10px] text-slate-500">{new Date(m.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-mono font-bold ${m.type === 'in' ? 'text-emerald-500' : 'text-red-500'}`}>
                        {m.type === 'in' ? '+' : '-'}{m.quantity} un.
                      </p>
                      {m.unitCost && <p className="text-[10px] text-slate-500">Custo: R$ {m.unitCost.toFixed(2)}</p>}
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-10 text-slate-500 italic">Nenhuma movimentação para este item.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Entrada de Nota (Compra) */}
      {canEdit && showPurchaseModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowPurchaseModal(false)} />
          <form onSubmit={handlePurchaseSubmit} className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2"><Truck className="w-5 h-5 text-emerald-500" /> Entrada de Nota</h2>
              <button type="button" onClick={() => setShowPurchaseModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Fornecedor</label>
                <select required value={purchaseData.supplierId} onChange={e => setPurchaseData({...purchaseData, supplierId: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white">
                  <option value="">Selecione o Fornecedor...</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Produto</label>
                <select required value={purchaseData.productId} onChange={e => setPurchaseData({...purchaseData, productId: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white">
                  <option value="">Selecione o Produto...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Qtd Comprada</label>
                  <input type="number" required placeholder="0" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white" value={purchaseData.quantity} onChange={e => setPurchaseData({...purchaseData, quantity: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Custo Unit. (R$)</label>
                  <input type="number" step="0.01" required placeholder="0.00" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white" value={purchaseData.unitCost} onChange={e => setPurchaseData({...purchaseData, unitCost: e.target.value})} />
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-950/50 flex justify-end gap-3">
              <button type="button" onClick={() => setShowPurchaseModal(false)} className="px-6 py-2 text-slate-400">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold">Dar Entrada</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Cadastro Produto Base mantido */}
      {canEdit && showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <form onSubmit={handleProductSubmit} className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-xl font-bold">{editingProduct ? 'Editar Produto' : 'Novo Produto'}</h2>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <input placeholder="Nome do Produto" required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" step="0.01" placeholder="Preço Venda" required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
                <input type="number" placeholder="Estoque Inicial" required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
              </div>
              <select className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                <option value="Snack">Snack</option>
                <option value="Drink">Bebida</option>
                <option value="Peripherals">Periféricos</option>
                <option value="Other">Outros</option>
              </select>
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

export default InventoryManager;
