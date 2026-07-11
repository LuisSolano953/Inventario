import {
  LayoutDashboard,
  Package,
  Tag,
  Award,
  Truck,
  Users,
  ArrowLeftRight,
  Wrench,
} from 'lucide-react';

export const navItems = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'productos', label: 'Productos', icon: Package },
  { key: 'categorias', label: 'Categorías', icon: Tag },
  { key: 'marcas', label: 'Marcas', icon: Award },
  { key: 'proveedores', label: 'Proveedores', icon: Truck },
  { key: 'usuarios', label: 'Usuarios', icon: Users },
  { key: 'movimiento', label: 'Movimientos', icon: ArrowLeftRight },
];

export const logo = { icon: Wrench, title: 'Taller de Repuestos', subtitle: 'Sistema de Inventario' };
