import {
  LayoutDashboard,
  Package,
  Tag,
  Award,
  Truck,
  ShoppingCart,
  ClipboardList,
  History,
  Wrench,
} from "lucide-react";

export const navItems = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },

  {
    key: "productos",
    label: "Productos",
    icon: Package,
  },

  {
    key: "categorias",
    label: "Categorías",
    icon: Tag,
  },

  {
    key: "marcas",
    label: "Marcas",
    icon: Award,
  },

  {
    key: "proveedores",
    label: "Proveedores",
    icon: Truck,
  },

  {
    key: "entradas",
    label: "Entradas",
    icon: ClipboardList,
  },

  {
    key: "ventas",
    label: "Ventas",
    icon: ShoppingCart,
  },

  {
    key: "historial-ventas",
    label: "Historial de ventas",
    href: "/ventas/historial-ventas",
    icon: History,
  },
];


export const logo = {
  icon: Wrench,
  title: "Taller de Repuestos",
  subtitle: "Sistema de Inventario",
};