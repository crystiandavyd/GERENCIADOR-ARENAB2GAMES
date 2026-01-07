
import { Equipment, EquipmentType, EquipmentStatus, Client, Product } from './types';

export const INITIAL_EQUIPMENT: Equipment[] = [
  { id: '1', name: 'Estação 01', type: EquipmentType.PS5, status: EquipmentStatus.AVAILABLE, hourlyRate: 15 },
  { id: '2', name: 'Estação 02', type: EquipmentType.PS5, status: EquipmentStatus.AVAILABLE, hourlyRate: 15 },
  { id: '3', name: 'Estação 03', type: EquipmentType.XBOX, status: EquipmentStatus.AVAILABLE, hourlyRate: 12 },
  { id: '4', name: 'Estação 04', type: EquipmentType.PC, status: EquipmentStatus.AVAILABLE, hourlyRate: 20 },
  { id: '5', name: 'Estação 05', type: EquipmentType.PC, status: EquipmentStatus.AVAILABLE, hourlyRate: 20 },
  { id: '6', name: 'Estação 06', type: EquipmentType.PC, status: EquipmentStatus.MAINTENANCE, hourlyRate: 20 },
];

export const INITIAL_CLIENTS: Client[] = [
  { id: 'c1', name: 'Marcus Phoenix', phone: '11999999999', balance: 50, status: 'active', joinedAt: Date.now() - 10000000 },
  { id: 'c2', name: 'Jill Valentine', phone: '11888888888', balance: 0, status: 'active', joinedAt: Date.now() - 20000000 },
  { id: 'c3', name: 'Leon Kennedy', phone: '11777777777', balance: 120, status: 'active', joinedAt: Date.now() - 5000000 },
];

export const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Coca-Cola 350ml', category: 'Drink', price: 6, stock: 48 },
  { id: 'p2', name: 'Monster Energy', category: 'Drink', price: 12, stock: 24 },
  { id: 'p3', name: 'Doritos 140g', category: 'Snack', price: 10, stock: 15 },
  { id: 'p4', name: 'Chocolate Bar', category: 'Snack', price: 5, stock: 30 },
];
