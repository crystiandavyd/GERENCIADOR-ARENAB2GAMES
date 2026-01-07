
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ArrowUpRight, 
  Calendar,
  CreditCard,
  Banknote,
  QrCode
} from 'lucide-react';
import { Transaction, Session } from '../types';

interface FinancialManagerProps {
  transactions: Transaction[];
  sessions: Session[];
}

const FinancialManager: React.FC<FinancialManagerProps> = ({ transactions, sessions }) => {
  const totalRevenue = transactions.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = Math.abs(transactions.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0));
  const netProfit = totalRevenue - totalExpenses;

  const chartData = [
    { name: 'Seg', revenue: 450 },
    { name: 'Ter', revenue: 520 },
    { name: 'Qua', revenue: 480 },
    { name: 'Qui', revenue: 610 },
    { name: 'Sex', revenue: 890 },
    { name: 'Sáb', revenue: 1240 },
    { name: 'Dom', revenue: 980 },
  ];

  const paymentMethods = [
    { name: 'Pix', value: 400, color: '#34d399' },
    { name: 'Cartão', value: 300, color: '#6366f1' },
    { name: 'Dinheiro', value: 200, color: '#fbbf24' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Resumo Financeiro</h1>
        <p className="text-slate-500">Fluxo de caixa e faturamento detalhado.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <DollarSign className="w-16 h-16 text-emerald-500" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Entradas (Mês)</p>
            <h3 className="text-3xl font-bold text-emerald-500">R$ {totalRevenue.toFixed(2)}</h3>
            <div className="flex items-center gap-1 text-emerald-500/80 text-xs">
              <TrendingUp className="w-3 h-3" /> 12% em relação ao mês anterior
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingDown className="w-16 h-16 text-red-500" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Saídas (Mês)</p>
            <h3 className="text-3xl font-bold text-red-500">R$ {totalExpenses.toFixed(2)}</h3>
            <div className="flex items-center gap-1 text-red-500/80 text-xs">
              <TrendingDown className="w-3 h-3" /> 5% em relação ao mês anterior
            </div>
          </div>
        </div>

        <div className="bg-indigo-600 p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform text-white">
            <DollarSign className="w-16 h-16" />
          </div>
          <div className="space-y-2 relative z-10">
            <p className="text-sm font-semibold text-indigo-100 uppercase tracking-widest">Lucro Líquido</p>
            <h3 className="text-3xl font-bold text-white">R$ {netProfit.toFixed(2)}</h3>
            <div className="flex items-center gap-1 text-indigo-100 text-xs">
              <ArrowUpRight className="w-3 h-3" /> Faturamento saudável
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-500" />
              Faturamento Semanal
            </h2>
            <select className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-2 py-1 outline-none">
              <option>Esta Semana</option>
              <option>Semana Passada</option>
            </select>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                  itemStyle={{ color: '#6366f1' }}
                />
                <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-8">
            <CreditCard className="w-5 h-5 text-indigo-500" />
            Métodos de Pagamento
          </h2>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="h-48 w-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethods}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {paymentMethods.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-4">
              {paymentMethods.map((method) => (
                <div key={method.name} className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${method.color}20`, color: method.color }}>
                      {method.name === 'Pix' ? <QrCode className="w-4 h-4" /> : method.name === 'Cartão' ? <CreditCard className="w-4 h-4" /> : <Banknote className="w-4 h-4" />}
                    </div>
                    <span className="text-sm font-semibold">{method.name}</span>
                  </div>
                  <span className="text-sm font-mono font-bold text-slate-300">40%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialManager;
