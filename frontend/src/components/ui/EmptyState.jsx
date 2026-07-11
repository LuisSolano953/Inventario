"use client";

import { Package } from "lucide-react";

export default function EmptyState({
  icon: Icon = Package,
  title = "Sin información",
  message = "No hay datos para mostrar.",
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Icon className="w-12 h-12 text-gray-400 mb-4" />

      <h3 className="text-lg font-semibold text-gray-800">
        {title}
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        {message}
      </p>
    </div>
  );
}