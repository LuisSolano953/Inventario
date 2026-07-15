'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FileDown, Loader2, X, Calendar } from 'lucide-react';
import { useState } from 'react';

export default function ExportPDF({ reporte, detallesVentas = [], dateRange }) {
  const [isLoading, setIsLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [tipoExportacion, setTipoExportacion] = useState(null); // 'dia' o 'mes'
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  const money = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(valor || 0);
  };

  const manejarDescarga = () => {
    setShowDialog(true);
    setTipoExportacion(null);
  };

  const obtenerVentasPorDia = (fechaSeleccionada) => {
        return detallesVentas.filter((v) => {
          if (!v.fecha) return false;

          const fechaVenta = new Date(v.fecha);

          const fechaLocal =
            fechaVenta.getFullYear() +
            "-" +
            String(fechaVenta.getMonth() + 1).padStart(2, "0") +
            "-" +
            String(fechaVenta.getDate()).padStart(2, "0");

          return fechaLocal === fechaSeleccionada;
        });
      };

  const obtenerVentasPorMes = (mes) => {
    // mes es formato "2025-01"
    return detallesVentas.filter(v => v.fecha?.startsWith(mes));
  };

  
  const descargar = async () => {
    if (!tipoExportacion) return;
    if (tipoExportacion === 'dia' && !selectedDate) return;
    if (tipoExportacion === 'mes' && !selectedMonth) return;

    setIsLoading(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      let yPosition = margin;

      console.log("Fecha seleccionada:", selectedDate);
console.log("Todas las ventas:", detallesVentas);

      // Determinar ventas a mostrar
      let ventasAMostrar = [];
      let periodoTexto = '';
console.log("Ventas encontradas:", ventasAMostrar);
      if (tipoExportacion === 'dia') {
        ventasAMostrar = obtenerVentasPorDia(selectedDate);
        periodoTexto = `Reporte del Día: ${selectedDate}`;
      } else {
        ventasAMostrar = obtenerVentasPorMes(selectedMonth);
        const meses = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                       'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const [year, month] = selectedMonth.split('-');
        periodoTexto = `Reporte del Mes: ${meses[parseInt(month)]} ${year}`;
      }

      // Calcular totales
      let totalVentas = 0;
      let totalGanancia = 0;
      let totalProductos = 0;
      let productosMap = {};

      ventasAMostrar.forEach(venta => {
        totalVentas += venta.total;
        totalGanancia += venta.ganancia;
        totalProductos += venta.cantidadProductos;

        venta.productos.forEach(prod => {
          if (!productosMap[prod.nombre]) {
            productosMap[prod.nombre] = { cantidad: 0, ganancia: 0 };
          }
          productosMap[prod.nombre].cantidad += prod.cantidad;
          productosMap[prod.nombre].ganancia += prod.ganancia;
        });
      });

      // Encabezado principal
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42);
      doc.text('REPORTE DE VENTAS', margin, yPosition);
      yPosition += 10;

      // Período
      doc.setFontSize(12);
      doc.setTextColor(71, 85, 105);
      doc.text(periodoTexto, margin, yPosition);
      yPosition += 8;

      // Fecha de generación
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generado: ${new Date().toLocaleDateString('es-CO', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}`, margin, yPosition);
      yPosition += 8;

      // Línea divisoria
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 10;

      // RESUMEN EJECUTIVO
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text('RESUMEN EJECUTIVO', margin, yPosition);
      yPosition += 8;

      // KPIs en cajas
      const kpiWidth = (pageWidth - margin * 2 - 6) / 3;
      const kpiHeight = 18;
      const kpiY = yPosition;

      // KPI 1: Ventas Totales
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, kpiY, kpiWidth, kpiHeight);
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text('Ventas Totales', margin + 3, kpiY + 5);
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.setFont(undefined, 'bold');
      doc.text(money(totalVentas), margin + 3, kpiY + 13);
      doc.setFont(undefined, 'normal');

      // KPI 2: Ganancia
      const kpi2X = margin + kpiWidth + 2;
      doc.setDrawColor(226, 232, 240);
      doc.rect(kpi2X, kpiY, kpiWidth, kpiHeight);
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text('Ganancia Neta', kpi2X + 3, kpiY + 5);
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.setFont(undefined, 'bold');
      doc.text(money(totalGanancia), kpi2X + 3, kpiY + 13);
      doc.setFont(undefined, 'normal');

      // KPI 3: Productos
      const kpi3X = kpi2X + kpiWidth + 2;
      doc.setDrawColor(226, 232, 240);
      doc.rect(kpi3X, kpiY, kpiWidth, kpiHeight);
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text('Productos Vendidos', kpi3X + 3, kpiY + 5);
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.setFont(undefined, 'bold');
      doc.text(totalProductos.toString(), kpi3X + 3, kpiY + 13);
      doc.setFont(undefined, 'normal');

      yPosition = kpiY + kpiHeight + 12;

      // Tabla de ventas detalladas
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('DETALLE DE VENTAS', margin, yPosition);
      yPosition += 6;

     const ventasTableData = ventasAMostrar.map((venta) => [
        new Date(venta.fecha).toLocaleString('es-CO', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }),
        money(venta.total),
        money(venta.ganancia),
        venta.cantidadProductos
      ]);
      if (ventasTableData.length > 0) {
        autoTable(doc, {
          startY: yPosition,
          head: [['Fecha', 'Ventas', 'Ganancia', 'Productos']],
          body: ventasTableData,
          theme: 'grid',
          headStyles: {
            fillColor: [51, 65, 85],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 9,
            padding: 6
          },
          bodyStyles: {
            textColor: 50,
            fontSize: 8,
            padding: 5
          },
          alternateRowStyles: {
            fillColor: [248, 250, 252]
          },
          margin: margin,
          columnStyles: {
            0: { halign: 'center', cellWidth: 30 },
            1: { halign: 'right', cellWidth: 30 },
            2: { halign: 'right', cellWidth: 30 },
            3: { halign: 'center', cellWidth: 20 }
          }
        });
      }

      yPosition = doc.internal.lastAutoTable?.finalY + 10 || yPosition + 30;

      // Verificar si necesitamos nueva página
      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = margin;
      }

      // Pie de página
      const pageCount = doc.internal.pages.length;
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          `Página ${i} de ${pageCount}`,
          pageWidth / 2,
          pageHeight - 8,
          { align: 'center' }
        );
      }

      // Guardar PDF
      const filename = tipoExportacion === 'dia' 
        ? `reporte_ventas_${selectedDate}.pdf`
        : `reporte_ventas_mes_${selectedMonth}.pdf`;

      doc.save(filename);
    } catch (error) {
      console.error('[v0] Error generando PDF:', error);
      alert('Error al generar el PDF');
    } finally {
      setIsLoading(false);
      setShowDialog(false);
      setTipoExportacion(null);
    }
  };

  // Obtener fechas únicas para selector
  const fechasUnicas = [...new Set(detallesVentas.map(v => v.fecha))].sort();
  const mesesUnicos = [...new Set(detallesVentas.map(v => {
    if (typeof v.fecha === 'string' && v.fecha.includes('-')) {
      return v.fecha.substring(0, 7); // "2025-01"
    }
    return '';
  }))].sort();

  return (
    <>
      <button
        onClick={manejarDescarga}
        disabled={isLoading || detallesVentas.length === 0}
        className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-colors shadow-sm hover:shadow-md disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Generando...
          </>
        ) : (
          <>
            <FileDown className="w-4 h-4" />
            Descargar PDF
          </>
        )}
      </button>

      {/* Modal para seleccionar tipo y período */}
      {showDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-slate-900">Exportar Reporte</h3>
              </div>
              <button
                onClick={() => {
                  setShowDialog(false);
                  setTipoExportacion(null);
                }}
                className="text-slate-500 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-slate-600 mb-6">
              Selecciona cómo deseas exportar el reporte de ventas
            </p>

            {!tipoExportacion ? (
              // Seleccionar tipo
              <div className="space-y-3">
                <button
                  onClick={() => setTipoExportacion('dia')}
                  className="w-full px-4 py-3 text-left border-2 border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <div className="font-semibold text-slate-900">Por Día</div>
                  <div className="text-sm text-slate-600">Selecciona un día específico</div>
                </button>

                <button
                  onClick={() => setTipoExportacion('mes')}
                  className="w-full px-4 py-3 text-left border-2 border-emerald-300 rounded-lg hover:bg-emerald-50 transition-colors"
                >
                  <div className="font-semibold text-slate-900">Por Mes</div>
                  <div className="text-sm text-slate-600">Selecciona un mes completo</div>
                </button>

                <button
                  onClick={() => setShowDialog(false)}
                  className="w-full px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg transition-colors mt-4"
                >
                  Cancelar
                </button>
              </div>
            ) : tipoExportacion === 'dia' ? (
              // Seleccionar día
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-700">
                  Selecciona un día
                </label>
                <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setTipoExportacion(null)}
                    className="flex-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg transition-colors"
                  >
                    Atrás
                  </button>
                  <button
                    onClick={descargar}
                    disabled={!selectedDate || isLoading}
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-colors disabled:cursor-not-allowed"
                  >
                    Descargar
                  </button>
                </div>
              </div>
            ) : (
              // Seleccionar mes
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-700">
                  Selecciona un mes
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">-- Selecciona un mes --</option>
                  {mesesUnicos.map(mes => {
                    const meses = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
                    const [year, month] = mes.split('-');
                    return (
                      <option key={mes} value={mes}>
                        {meses[parseInt(month)]} {year}
                      </option>
                    );
                  })}
                </select>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setTipoExportacion(null)}
                    className="flex-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg transition-colors"
                  >
                    Atrás
                  </button>
                  <button
                    onClick={descargar}
                    disabled={!selectedMonth || isLoading}
                    className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-colors disabled:cursor-not-allowed"
                  >
                    Descargar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
