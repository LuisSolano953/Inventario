'use client';

import { Award } from 'lucide-react';

export default function TopProductos({ productos, isLoading }) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-semibold text-slate-900">Top 5 Productos</h2>
        </div>
        <div className="text-slate-500">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Award className="w-5 h-5 text-amber-600" />
        <h2 className="text-lg font-semibold text-slate-900">Top 5 Productos Más Vendidos</h2>
      </div>

      {!productos || productos.length === 0 ? (
        <div className="text-center text-slate-500 py-8">
          No hay datos de productos para mostrar
        </div>
      ) : (
        <div className="space-y-3">
          {productos.map((p, index) => (
            <div
              key={p.nombre}
              className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-transparent rounded-lg border border-slate-100 hover:border-slate-200 transition"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate">
                    {p.nombre}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-slate-900">
                  {p.cantidad}
                </p>
                <p className="text-xs text-slate-500">unidades</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
