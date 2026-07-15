'use client';

export default function ReportCard({ title, value, icon, trend }) {
  return (
    <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-slate-600 text-sm font-medium tracking-wide">
            {title}
          </p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">
            {value}
          </h2>
          {trend && (
            <p className={`text-xs mt-2 font-semibold ${trend > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs periodo anterior
            </p>
          )}
        </div>
        <div className="text-4xl opacity-80">
          {icon}
        </div>
      </div>
    </div>
  );
}
