'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useState } from 'react';
import { Download } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toats';

export default function ExportHistorialPDF({ ventas = [] }) {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value || 0);
  };

  const getAvailableMonths = () => {
    const months = new Set();
    ventas.forEach((v) => {
      if (v.fecha) {
        const date = new Date(v.fecha);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        months.add(monthKey);
      }
    });
    return Array.from(months).sort().reverse();
  };

  const generatePDF = async () => {
    if (!selectedMonth) {
      toast.error('Selecciona un mes');
      return;
    }

    setIsLoading(true);
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;

      // Filtrar ventas del mes
      const ventasMes = ventas.filter((v) => {
        if (!v.fecha) return false;
        const date = new Date(v.fecha);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        return monthKey === selectedMonth;
      });

      if (ventasMes.length === 0) {
        toast.error('No hay ventas en este período');
        setShowDialog(false);
        return;
      }

      const [year, month] = selectedMonth.split('-');
      const monthName = new Date(year, parseInt(month) - 1).toLocaleString('es-CO', {
        month: 'long',
        year: 'numeric',
      });

      // ============ PÁGINA 1 - RESUMEN EJECUTIVO ============
      let currentY = 30;

      // Título
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(24);
      doc.setTextColor(15, 23, 42);
      doc.text('REPORTE DE VENTAS', margin, currentY);
      currentY += 12;

      // Mes
      doc.setFontSize(14);
      doc.setTextColor(59, 130, 246);
      doc.text(`Período: ${monthName}`, margin, currentY);
      currentY += 15;

      // Línea separadora
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 20;

      // Calcular métricas
      const totalVentas = ventasMes.reduce((sum, v) => sum + Number(v.total || 0), 0);
      const cantidadVentas = ventasMes.length;
      const totalProductos = ventasMes.reduce((sum, v) => sum + Number(v.cantidad_productos || 0), 0);
      const ganancia = totalVentas * 0.3;
      const promedioPorVenta = cantidadVentas > 0 ? totalVentas / cantidadVentas : 0;

      // Mostrar métricas
      const metricas = [
        { label: 'Total de Ventas:', valor: formatCurrency(totalVentas) },
        { label: 'Cantidad de Transacciones:', valor: `${cantidadVentas}` },
        { label: 'Productos Vendidos:', valor: `${totalProductos}` },
        { label: 'Ganancia Neta (30%):', valor: formatCurrency(ganancia) },
        { label: 'Promedio por Venta:', valor: formatCurrency(promedioPorVenta) },
      ];

      metricas.forEach((metrica) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        doc.text(metrica.label, margin, currentY);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(15, 23, 42);
        doc.text(metrica.valor, margin + 80, currentY);

        currentY += 12;
      });

      // Pie de página - Página 1
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generado: ${new Date().toLocaleString('es-CO')}`, margin, pageHeight - 10);
      doc.text('Página 1 de 2', pageWidth - margin - 20, pageHeight - 10);

      // ============ PÁGINA 2 - TABLA DE DETALLE DE VENTAS ============
      doc.addPage();
      currentY = 30;

      // Título
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text('DETALLE DE VENTAS', margin, currentY);
      currentY += 12;

      // Crear tabla
      const tableData = ventasMes.map((v) => [
        new Date(v.fecha).toLocaleDateString('es-CO'),
        v.cliente || 'Sin cliente',
        v.numero || '-',
        v.cantidad_productos || 0,
        formatCurrency(v.total),
      ]);

      autoTable(doc, {
        head: [['Fecha', 'Cliente', 'Número', 'Productos', 'Total']],
        body: tableData,
        startY: currentY,
        margin: { left: margin, right: margin, top: 10, bottom: 20 },
        styles: {
          font: 'helvetica',
          fontSize: 9,
          cellPadding: 6,
          lineColor: [200, 200, 200],
          lineWidth: 0.5,
        },
        headStyles: {
          fillColor: [30, 41, 59],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 10,
          cellPadding: 7,
        },
        alternateRowStyles: {
          fillColor: [240, 245, 250],
        },
        columnStyles: {
          0: { halign: 'center', cellWidth: 28 },
          1: { halign: 'left' },
          2: { halign: 'center', cellWidth: 28 },
          3: { halign: 'center', cellWidth: 25 },
          4: { halign: 'right', cellWidth: 30 },
        },
      });

      // Pie de página - Página 2
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generado: ${new Date().toLocaleString('es-CO')}`, margin, pageHeight - 10);
      doc.text('Página 2 de 2', pageWidth - margin - 20, pageHeight - 10);

      // Descargar
      doc.save(`reporte-ventas-${selectedMonth}.pdf`);
      toast.success('PDF descargado correctamente');
      setShowDialog(false);
      setSelectedMonth('');
    } catch (error) {
      console.error('[v0] Error generando PDF:', error);
      toast.error('Error generando PDF');
    } finally {
      setIsLoading(false);
    }
  };

  const availableMonths = getAvailableMonths();

  return (
    <>
      <Button onClick={() => setShowDialog(true)} className="gap-2">
        <Download size={18} />
        Descargar Reporte
      </Button>

      <Modal
        isOpen={showDialog}
        onClose={() => {
          setShowDialog(false);
          setSelectedMonth('');
        }}
        title="Descargar Reporte de Ventas"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Seleccionar mes:</label>
            <Select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full"
            >
              <option value="">-- Selecciona un mes --</option>
              {availableMonths.map((month) => {
                const [year, m] = month.split('-');
                const monthName = new Date(year, parseInt(m) - 1).toLocaleString('es-CO', {
                  month: 'long',
                  year: 'numeric',
                });
                return (
                  <option key={month} value={month}>
                    {monthName}
                  </option>
                );
              })}
            </Select>
          </div>

          <div className="flex gap-2 justify-end">
            <Button
              onClick={() => {
                setShowDialog(false);
                setSelectedMonth('');
              }}
              className="bg-gray-200 text-gray-800 hover:bg-gray-300"
            >
              Cancelar
            </Button>
            <Button onClick={generatePDF} disabled={isLoading} className="gap-2">
              {isLoading ? 'Generando...' : 'Descargar PDF'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
