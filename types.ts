
export enum EquipmentType {
  PS5 = 'PlayStation 5',
  XBOX = 'Xbox Series X',
  PC = 'Gaming PC',
  NINTENDO = 'Nintendo Switch'
}

export enum EquipmentStatus {
  AVAILABLE = 'Available',
  IN_USE = 'In Use',
  MAINTENANCE = 'Maintenance'
}

export interface Equipment {
  id: string;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  hourlyRate: number;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  balance: number;
  status: 'active' | 'inactive';
  joinedAt: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  lastCost?: number;
}

export interface Supplier {
  id: string;
  name: string;
  contact?: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  type: 'in' | 'out';
  quantity: number;
  unitCost?: number;
  supplierId?: string;
  timestamp: number;
  reason: 'purchase' | 'sale' | 'adjustment';
}

export interface ConsumedProduct {
  productId: string;
  quantity: number;
  priceAtTime: number;
}

export interface Session {
  id: string;
  clientId: string;
  equipmentId: string;
  startTime: number;
  endTime?: number;
  consumedProducts: ConsumedProduct[];
  totalTimePrice: number;
  totalProductPrice: number;
  status: 'active' | 'completed' | 'cancelled';
}

export interface Transaction {
  id: string;
  clientId: string;
  amount: number;
  type: 'credit' | 'debit';
  method: 'cash' | 'pix' | 'card';
  description: string;
  timestamp: number;
}

// RBAC Types
export interface ModulePermission {
  view: boolean;
  edit: boolean;
}

export interface UserPermissions {
  dashboard: ModulePermission;
  clients: ModulePermission;
  equipment: ModulePermission;
  inventory: ModulePermission;
  suppliers: ModulePermission;
  finance: ModulePermission;
  insights: ModulePermission;
  users: ModulePermission;
}

export interface AppUser {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: 'admin' | 'staff';
  permissions: UserPermissions;
}
