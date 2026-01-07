
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Gamepad2, 
  Package, 
  Wallet,
  Menu,
  X,
  Monitor,
  Search,
  BrainCircuit,
  Truck,
  ShieldCheck,
  LogOut,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  Equipment, 
  Client, 
  Product, 
  Session, 
  Transaction, 
  EquipmentStatus, 
  EquipmentType,
  Supplier,
  InventoryMovement,
  AppUser,
  UserPermissions
} from './types';
import { INITIAL_EQUIPMENT, INITIAL_CLIENTS, INITIAL_PRODUCTS } from './constants';
import Dashboard from './components/Dashboard';
import ClientManager from './components/ClientManager';
import EquipmentManager from './components/EquipmentManager';
import InventoryManager from './components/InventoryManager';
import FinancialManager from './components/FinancialManager';
import InsightsAI from './components/InsightsAI';
import SupplierManager from './components/SupplierManager';
import UserManager from './components/UserManager';

const FULL_PERMISSIONS: UserPermissions = {
  dashboard: { view: true, edit: true },
  clients: { view: true, edit: true },
  equipment: { view: true, edit: true },
  inventory: { view: true, edit: true },
  suppliers: { view: true, edit: true },
  finance: { view: true, edit: true },
  insights: { view: true, edit: true },
  users: { view: true, edit: true },
};

const Sidebar = ({ isOpen, toggle, user, onLogout }: { isOpen: boolean, toggle: () => void, user: AppUser, onLogout: () => void }) => {
  const location = useLocation();
  
  const menuItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard, module: 'dashboard' as keyof UserPermissions },
    { path: '/clients', label: 'Clientes', icon: Users, module: 'clients' as keyof UserPermissions },
    { path: '/equipment', label: 'Estações', icon: Gamepad2, module: 'equipment' as keyof UserPermissions },
    { path: '/inventory', label: 'Estoque', icon: Package, module: 'inventory' as keyof UserPermissions },
    { path: '/suppliers', label: 'Fornecedores', icon: Truck, module: 'suppliers' as keyof UserPermissions },
    { path: '/finance', label: 'Financeiro', icon: Wallet, module: 'finance' as keyof UserPermissions },
    { path: '/insights', label: 'Insights AI', icon: BrainCircuit, module: 'insights' as keyof UserPermissions },
    { path: '/users', label: 'Usuários', icon: ShieldCheck, module: 'users' as keyof UserPermissions },
  ];

  const visibleItems = menuItems.filter(item => user.permissions[item.module].view);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={toggle} />
      )}
      
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 
        transform transition-transform duration-300 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Monitor className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Nexus Hub
            </span>
          </div>
          <button onClick={toggle} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
          {visibleItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => { if(window.innerWidth < 1024) toggle(); }}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive 
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}
                `}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-800 bg-slate-900">
          <div className="flex items-center gap-3 px-2 py-3 bg-slate-950/50 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
              <span className="text-sm font-bold text-white">{user.username.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex flex-col flex-1 truncate">
              <span className="text-sm font-semibold truncate">{user.name}</span>
              <span className="text-[10px] uppercase text-slate-500 font-bold">{user.role}</span>
            </div>
            <button 
              onClick={onLogout}
              title="Sair do Sistema" 
              className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

const LoginScreen = ({ onLogin, users }: { onLogin: (user: AppUser) => void, users: AppUser[] }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      onLogin(user);
    } else {
      setError('Usuário ou senha inválidos.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full animate-pulse delay-700" />
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8 space-y-4">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center shadow-2xl shadow-indigo-600/40">
            <Monitor className="text-white w-10 h-10" />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">Nexus Hub</h1>
            <p className="text-slate-400 mt-2 font-medium">Controle de Acesso Gamer</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl space-y-6">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold rounded-2xl flex items-center gap-2">
              <X className="w-4 h-4" /> {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1 tracking-widest">Usuário</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="text" 
                  autoFocus
                  required
                  placeholder="Seu username"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1 tracking-widest">Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl pl-12 pr-12 py-4 text-white placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-400 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-900/40 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
          >
            Acessar Plataforma
          </button>
        </form>
        
        <p className="text-center mt-8 text-slate-500 text-sm">
          Acesso restrito a colaboradores autorizados.<br/>
          <span className="text-slate-700 mt-2 block font-mono">v1.3.0 stable</span>
        </p>
      </div>
    </div>
  );
};

function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // App States
  const [equipment, setEquipment] = useState<Equipment[]>(INITIAL_EQUIPMENT);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>([
    { id: 's1', name: 'Distribuidora Central', contact: 'comercial@central.com' },
    { id: 's2', name: 'Gaming Supplies Ltda', contact: 'vendas@gamingsupplies.com' }
  ]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // RBAC State
  const [users, setUsers] = useState<AppUser[]>([
    {
      id: 'u1',
      username: 'admin',
      password: '123',
      name: 'Administrador Master',
      role: 'admin',
      permissions: FULL_PERMISSIONS
    },
    {
      id: 'u2',
      username: 'staff',
      password: 'staff',
      name: 'João do Caixa',
      role: 'staff',
      permissions: {
        ...FULL_PERMISSIONS,
        finance: { view: false, edit: false },
        users: { view: false, edit: false },
        insights: { view: false, edit: false },
        equipment: { view: true, edit: false }
      }
    }
  ]);

  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  const handleLogin = (user: AppUser) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  if (!isAuthenticated || !currentUser) {
    return <LoginScreen onLogin={handleLogin} users={users} />;
  }

  // Helper to check view permission
  const ProtectedRoute = ({ module, children }: { module: keyof UserPermissions, children: React.ReactNode }) => {
    if (!currentUser.permissions[module].view) {
      return <Navigate to="/" replace />;
    }
    return <>{children}</>;
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex bg-slate-950">
        <Sidebar isOpen={isSidebarOpen} toggle={toggleSidebar} user={currentUser} onLogout={handleLogout} />
        
        <main className="flex-1 lg:ml-64 flex flex-col">
          <header className="h-16 flex items-center justify-between px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-900">
            <button onClick={toggleSidebar} className="lg:hidden text-slate-400">
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-4 flex-1 justify-end">
              <div className="hidden md:flex items-center gap-2 border-slate-800 pr-4">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sessão: {currentUser.name}</span>
              </div>
              <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
                <span className="text-sm font-medium text-slate-400">Caixa: </span>
                <span className="text-emerald-500 font-bold">R$ {transactions.reduce((acc, t) => acc + t.amount, 0).toFixed(2)}</span>
              </div>
            </div>
          </header>

          <div className="p-6">
            <Routes>
              <Route path="/" element={
                <Dashboard 
                  equipment={equipment} 
                  clients={clients} 
                  sessions={sessions}
                  products={products}
                  setEquipment={setEquipment}
                  setSessions={setSessions}
                  setProducts={setProducts}
                  setTransactions={setTransactions}
                  setClients={setClients}
                  setMovements={setMovements}
                  canEdit={currentUser.permissions.dashboard.edit}
                />
              } />
              <Route path="/clients" element={
                <ProtectedRoute module="clients">
                  <ClientManager 
                    clients={clients} 
                    setClients={setClients} 
                    transactions={transactions} 
                    setTransactions={setTransactions} 
                    canEdit={currentUser.permissions.clients.edit}
                  />
                </ProtectedRoute>
              } />
              <Route path="/suppliers" element={
                <ProtectedRoute module="suppliers">
                  <SupplierManager 
                    suppliers={suppliers} 
                    setSuppliers={setSuppliers} 
                    canEdit={currentUser.permissions.suppliers.edit}
                  />
                </ProtectedRoute>
              } />
              <Route path="/equipment" element={
                <ProtectedRoute module="equipment">
                  <EquipmentManager 
                    equipment={equipment} 
                    setEquipment={setEquipment} 
                    canEdit={currentUser.permissions.equipment.edit}
                  />
                </ProtectedRoute>
              } />
              <Route path="/inventory" element={
                <ProtectedRoute module="inventory">
                  <InventoryManager 
                    products={products} 
                    setProducts={setProducts} 
                    suppliers={suppliers}
                    movements={movements}
                    setMovements={setMovements}
                    canEdit={currentUser.permissions.inventory.edit}
                  />
                </ProtectedRoute>
              } />
              <Route path="/finance" element={
                <ProtectedRoute module="finance">
                  <FinancialManager transactions={transactions} sessions={sessions} />
                </ProtectedRoute>
              } />
              <Route path="/insights" element={
                <ProtectedRoute module="insights">
                  <InsightsAI clients={clients} sessions={sessions} products={products} />
                </ProtectedRoute>
              } />
              <Route path="/users" element={
                <ProtectedRoute module="users">
                  <UserManager users={users} setUsers={setUsers} canEdit={currentUser.permissions.users.edit} />
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
}

export default App;
