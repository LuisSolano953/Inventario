'use client';

import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp } from 'lucide-react';

export default function SalesChart({ data, isLoading }) {
  const [viewType, setViewType] = useState('dia'); // 'dia' o 'mes'

  // Procesar datos según el tipo de vista
  const processedData = (() => {
    if (!data || data.length === 0) return [];

    if (viewType === 'dia') {
      // Retornar datos tal como vienen (ya con fecha formateada)
      return data;
    } else {
      // Agrupar por mes
      const byMonth = {};
      data.forEach(item => {
        try {
          // Si fecha es string con formato, parsearlo correctamente
          let date;
          if (typeof item.fecha === 'string' && item.fecha.includes('/')) {
            // Formato: "01/01/2025"
            const parts = item.fecha.split('/');
            date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
          } else if (typeof item.fecha === 'string' && item.fecha.includes('-')) {
            // Formato: "2025-01-01"
            date = new Date(item.fecha);
          } else {
            date = new Date(item.fecha);
          }
          
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          const monthName = date.toLocaleString('es-CO', { month: 'long', year: 'numeric' });
          
          if (!byMonth[monthKey]) {
            byMonth[monthKey] = { mes: monthName, total: 0 };
          }
          byMonth[monthKey].total += item.total;
        } catch (error) {
          console.error('[v0] Error procesando fecha:', item.fecha, error);
        }
      });
      return Object.values(byMonth);
    }
  })();

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-900">Ventas por Fecha</h2>
        </div>
        <div className="h-80 flex items-center justify-center">
          <div className="text-slate-500">Cargando gráfica...</div>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-900">Ventas por Fecha</h2>
        </div>
        <div className="h-80 flex items-center justify-center">
          <div className="text-slate-500">No hay datos disponibles para mostrar</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-900">Ventas por Fecha</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewType('dia')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              viewType === 'dia'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            Por Día
          </button>
          <button
            onClick={() => setViewType('mes')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              viewType === 'mes'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            Por Mes
          </button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={processedData}
          margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey={viewType === 'dia' ? 'fechaFormato' : 'mes'}
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 12, fill: '#475569' }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#475569' }}
            label={{ value: 'Monto ($)', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: 'none',
              borderRadius: '8px',
              color: '#fff'
            }}
            formatter={(value) => `$${value.toLocaleString('es-CO')}`}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Bar
            dataKey="total"
            fill="#3b82f6"
            radius={[8, 8, 0, 0]}
            name="Total de Ventas"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
