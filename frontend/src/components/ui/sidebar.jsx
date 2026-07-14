"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tag,
  Award,
  Truck,
  ShoppingCart,
  ClipboardList,
  History,
  FileText,
  Wrench,
} from "lucide-react";

const menu = [
  {
    title: "Inicio",
    href: "/",
    icon: LayoutDashboard,
  },

  {
    title: "Productos",
    href: "/productos",
    icon: Package,
  },

  {
    title: "Categorías",
    href: "/categorias",
    icon: Tag,
  },

  {
    title: "Marcas",
    href: "/marcas",
    icon: Award,
  },

  {
    title: "Proveedores",
    href: "/proveedores",
    icon: Truck,
  },

  {
    title: "Entradas",
    href: "/entradas",
    icon: ClipboardList,
  },

  {
    title: "Ventas",
    href: "/ventas",
    icon: ShoppingCart,
  },

  {
    title: "Historial de ventas",
    href: "/ventas/historial-ventas",
    icon: History,
  },

  {
    title: "Reportes",
    href: "/reportes",
    icon: FileText,
  },
];


export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-72 min-h-screen bg-slate-900 text-white flex flex-col shadow-2xl">

      <div className="h-20 border-b border-slate-700 flex items-center gap-4 px-6">

        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
          <Wrench size={26} />
        </div>

        <div>
          <h1 className="text-lg font-bold">
            Taller de Repuestos
          </h1>

          <p className="text-xs text-slate-400">
            Sistema de Inventario
          </p>
        </div>

      </div>


      <nav className="flex-1 p-4 space-y-2">

        {menu.map((item) => {

          const Icon = item.icon;

          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-4 rounded-xl px-4 py-3 transition-all duration-200
              ${
                active
                  ? "bg-blue-600 shadow-lg shadow-blue-900 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:translate-x-1"
              }`}
            >

              <Icon
                size={21}
                className={
                  active
                    ? "text-white"
                    : "text-slate-400 group-hover:text-blue-400"
                }
              />

              <span className="font-medium">
                {item.title}
              </span>

            </Link>
          );

        })}

      </nav>


      <div className="border-t border-slate-700 p-5">

        <div className="rounded-xl bg-slate-800 p-4">

          <p className="text-sm font-semibold">
            Inventario
          </p>

          <p className="text-xs text-slate-400 mt-1">
            Versión 1.0
          </p>

        </div>

      </div>

    </aside>
  );
}