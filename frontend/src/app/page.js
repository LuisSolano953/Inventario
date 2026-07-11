'use client'
import { useEffect, useState } from 'react';
import {
  Package,
  Tag,
  Award,
  Truck,
  ArrowDownCircle,
  ArrowUpCircle,
  Settings,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import Spinner from '../components/ui/Spinner.jsx';
import StatusBadge from '../components/shared/status-badge.jsx';
import { formatCurrency } from '../lib/utils.js';


export default function DashboardPage({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  
  useEffect(() => {
    (async () => {
      try {
        const [prodRes, catRes, marRes, provRes, movRes] = await Promise.all([
          supabase.from('productos').select('id, estado'),
          supabase.from('categorias').select('id', { count: 'exact' }),
          supabase.from('marcas').select('id', { count: 'exact' }),
          supabase.from('proveedores').select('id', { count: 'exact' }),
          supabase
            .from('movimientos')
            .select(`
                    id,
                    tipo,
                    fecha,
                    observacion,
                    usuarios:usuario_id(nombre)
                  `)
            .order('created_at', { ascending: false })
            .limit(8),
        ]);

        const totalProductos = prodRes.data?.length || 0;
        const activos = prodRes.data?.filter((p) => p.estado === 'activo').length || 0;

        const { data: invData } = await supabase.from('inventario_actual').select('*');
        const totalStock = invData?.reduce((s, p) => s + (p.stock_actual || 0), 0) || 0;
        const valorInventario = invData?.reduce((s, p) => s + (p.stock_actual || 0) * (p.precio_compra || 0), 0) || 0;
        const low = invData?.filter((p) => (p.stock_actual || 0) <= 5 && p.estado === 'activo').slice(0, 6) || [];

        setStats({
          productos: totalProductos,
          activos,
          inactivos: totalProductos - activos,
          categorias: catRes.count || 0,
          marcas: marRes.count || 0,
          proveedores: provRes.count || 0,
          totalStock,
          valorInventario,
        });
        setRecent(movRes.data || []);
        setLowStock(low);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner size={36} className="py-20" />;

  const cards = [
    { label: 'Productos', value: stats.productos, sub: `${stats.activos} activos / ${stats.inactivos} inactivos`, icon: Package, color: 'blue', page: 'productos' },
    { label: 'Categorías', value: stats.categorias, icon: Tag, color: 'emerald', page: 'categorias' },
    { label: 'Marcas', value: stats.marcas, icon: Award, color: 'amber', page: 'marcas' },
    { label: 'Proveedores', value: stats.proveedores, icon: Truck, color: 'sky', page: 'proveedores' },
  ];

  const colorIcon = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
  };

  const movIcons = {
    entrada: { icon: ArrowDownCircle, tone: 'success', label: 'Entrada' },
    salida: { icon: ArrowUpCircle, tone: 'danger', label: 'Salida' },
    ajuste: { icon: Settings, tone: 'info', label: 'Ajuste' },
  };

  return (
        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Inicio
            </h1>

            <p className="text-gray-500 mt-1">
              Resumen general del sistema de inventario
            </p>
        </div>  
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              onClick={() => onNavigate?.(card.page)}
              className="bg-white rounded-xl border border-gray-200 p-5 text-left hover:shadow-md hover:border-gray-300 transition-all duration-200"
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${colorIcon[card.color]}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-sm text-gray-500">{card.label}</p>
              {card.sub && <p className="text-xs text-gray-400 mt-1">{card.sub}</p>}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <p className="text-sm font-medium text-gray-500">Total unidades en stock</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.totalStock}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-4 h-4 text-emerald-600" />
            <p className="text-sm font-medium text-gray-500">Valor del inventario</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.valorInventario)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-1">
            <ArrowDownCircle className="w-4 h-4 text-amber-600" />
            <p className="text-sm font-medium text-gray-500">Últ. movimientos cargados</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{recent.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Movimientos recientes</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {recent.length === 0 ? (
              <p className="px-5 py-8 text-sm text-gray-400 text-center">Sin movimientos registrados</p>
            ) : (
              recent.map((m) => {
                const cfg = movIcons[m.tipo] || movIcons.ajuste;
                const Icon = cfg.icon;
                return (
                  <div key={m.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50/50 transition-colors">
                    <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge tone={cfg.tone}>{cfg.label}</StatusBadge>
                        <span className="text-xs text-gray-400">{m.fecha}</span>
                      </div>
                      <p className="text-sm text-gray-600 truncate mt-0.5">
                        {m.observacion || 'Sin observación'} · {m.usuarios?.nombre || 'N/A'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-gray-900">Stock bajo (≤ 5 unidades)</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {lowStock.length === 0 ? (
              <p className="px-5 py-8 text-sm text-gray-400 text-center">Todos los productos tienen stock suficiente</p>
            ) : (
              lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50/50 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.nombre}</p>
                    <p className="text-xs text-gray-400 font-mono">{p.codigo}</p>
                  </div>
                  <StatusBadge tone={p.stock_actual <= 0 ? 'danger' : 'warning'}>{p.stock_actual} u.</StatusBadge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
