'use client';

import { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FileDown, Loader2, X } from 'lucide-react';
import { api } from '@/lib/api';

const formatCurrency = (n) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(n || 0);

export default function ExportFacturaPDF({ entradas, proveedores }) {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedProveedor, setSelectedProveedor] = useState('');
  const [selectedPeriodo, setSelectedPeriodo] = useState('dia'); // 'dia' o 'mes'
  const [selectedFecha, setSelectedFecha] = useState('');
  const [selectedMes, setSelectedMes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const generarPDF = async () => {
    if (!selectedProveedor) {
      alert('Selecciona un proveedor');
      return;
    }

    if (selectedPeriodo === 'dia' && !selectedFecha) {
      alert('Selecciona una fecha');
      return;
    }

    if (selectedPeriodo === 'mes' && !selectedMes) {
      alert('Selecciona un mes');
      return;
    }

    setIsLoading(true);

    try {
      // Filtrar entradas según criterios
      let entradasFiltradas = entradas.filter(
        (e) => e.proveedor_id == selectedProveedor
      );

      if (selectedPeriodo === 'dia') {
        entradasFiltradas = entradasFiltradas.filter(
          (e) => e.fecha === selectedFecha
        );
      } else {
        // Filtrar por mes (YYYY-MM)
        const [year, month] = selectedMes.split('-');
        entradasFiltradas = entradasFiltradas.filter((e) => {
          const eDate = new Date(e.fecha);
          return (
            eDate.getFullYear() == year && eDate.getMonth() + 1 == month
          );
        });
      }

      // Obtener detalles de cada entrada
      const detallesMap = {};
      for (const entrada of entradasFiltradas) {
        const detalles = await api.get(`/entradas/${entrada.id}/detalles`);
        detallesMap[entrada.id] = detalles || [];
      }

      // Generar PDF
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 15;
      let yPos = 20;

      // Encabezado
      doc.setFontSize(20);
      doc.setTextColor(30, 58, 138);
      doc.text('FACTURA DE COMPRA', margin, yPos);

      yPos += 12;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(
        `Proveedor: ${
          proveedores.find((p) => p.id == selectedProveedor)?.nombre ||
          'N/A'
        }`,
        margin,
        yPos
      );

      yPos += 8;
      const periodText =
        selectedPeriodo === 'dia'
          ? `Fecha: ${new Date(selectedFecha).toLocaleDateString('es-CO')}`
          : `Mes: ${selectedMes}`;
      doc.text(periodText, margin, yPos);

      yPos += 15;

      // Tabla
      const tableData = [];
      let totalGeneral = 0;

      entradasFiltradas.forEach((entrada) => {
        const detalles = detallesMap[entrada.id] || [];
        detalles.forEach((det) => {
          const subtotal = det.cantidad * det.precio_compra;
          totalGeneral += subtotal;
          tableData.push([
            entrada.numero,
            new Date(entrada.fecha).toLocaleDateString('es-CO'),
            det.codigo,
            det.nombre,
            det.cantidad,
            formatCurrency(det.precio_compra),
            formatCurrency(subtotal),
          ]);
        });
      });

      autoTable(doc, {
        startY: yPos,
        head: [['Número', 'Fecha', 'Código', 'Producto', 'Cantidad', 'P. Compra', 'Subtotal']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [59, 130, 246],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'center',
        },
        bodyStyles: {
          textColor: [50, 50, 50],
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245],
        },
        columnStyles: {
          4: { halign: 'center' },
          5: { halign: 'right' },
          6: { halign: 'right' },
        },
        margin: { left: margin, right: margin },
      });

      // Total
      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.setTextColor(30, 58, 138);
      doc.setFont(undefined, 'bold');
      doc.text(`TOTAL: ${formatCurrency(totalGeneral)}`, pageWidth - margin - 40, finalY);

      // Descargar
      const fileName = `factura-${selectedProveedor}-${
        selectedPeriodo === 'dia' ? selectedFecha : selectedMes
      }.pdf`;
      doc.save(fileName);

      setShowDialog(false);
      setSelectedProveedor('');
      setSelectedFecha('');
      setSelectedMes('');
    } catch (error) {
      console.error('[v0] Error generando PDF:', error);
      alert('Error al generar el PDF');
    } finally {
      setIsLoading(false);
    }
  };

  // Obtener meses únicos disponibles
  const mesesUnicos = [...new Set(
    entradas.map((e) => {
      const date = new Date(e.fecha);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    })
  )];

  return (
    <>
      <button
        onClick={() => setShowDialog(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
      >
        <FileDown className="w-4 h-4" />
        Descargar Factura
      </button>

      {showDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-slate-900">
                Descargar Factura
              </h3>
              <button
                onClick={() => setShowDialog(false)}
                className="text-slate-500 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Proveedor *
                </label>
                <select
                  value={selectedProveedor}
                  onChange={(e) => setSelectedProveedor(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Selecciona un proveedor --</option>
                  {proveedores.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Período *
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setSelectedPeriodo('dia')}
                    className={`flex-1 px-3 py-2 rounded-lg font-medium transition-colors ${
                      selectedPeriodo === 'dia'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    Por Día
                  </button>
                  <button
                    onClick={() => setSelectedPeriodo('mes')}
                    className={`flex-1 px-3 py-2 rounded-lg font-medium transition-colors ${
                      selectedPeriodo === 'mes'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    Por Mes
                  </button>
                </div>
              </div>

              {selectedPeriodo === 'dia' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    value={selectedFecha}
                    onChange={(e) => setSelectedFecha(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {selectedPeriodo === 'mes' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Mes *
                  </label>
                  <select
                    value={selectedMes}
                    onChange={(e) => setSelectedMes(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Selecciona un mes --</option>
                    {mesesUnicos.map((mes) => (
                      <option key={mes} value={mes}>
                        {new Date(mes + '-01').toLocaleDateString('es-CO', {
                          month: 'long',
                          year: 'numeric',
                        })}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowDialog(false)}
                  className="flex-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  onClick={generarPDF}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold rounded-lg inline-flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generando...
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4" />
                      Descargar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}