"use client";

import { useEffect, useState, useCallback } from "react";
import { Eye, Printer, Trash2, Calendar, User, ShoppingBag } from "lucide-react";
import { api } from "@/lib/api";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ExportFacturaPDF from "@/components/historial/ExportFacturaPDF";
import { useToast } from "@/components/ui/Toats";

const formatCurrency = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(n || 0);

export default function HistorialEntradasPage() {
  const toast = useToast();

  const [entradas, setEntradas] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);

  // Detail modal states
  const [selectedEntrada, setSelectedEntrada] = useState(null);
  const [detalles, setDetalles] = useState([]);
  const [detallesLoading, setDetallesLoading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Annulment states
  const [annulTarget, setAnnulTarget] = useState(null);
  const [annulLoading, setAnnulLoading] = useState(false);

  const cargarEntradas = useCallback(async () => {
    setLoading(true);
    try {
      const [entradasData, proveedoresData] = await Promise.all([
        api.get("/entradas"),
        api.get("/proveedores")
      ]);
      setEntradas(entradasData || []);
      setProveedores(proveedoresData || []);
    } catch (err) {
      toast.error(err.message || "Error al cargar el historial de compras");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    cargarEntradas();
  }, [cargarEntradas]);

  const verDetalles = async (entrada) => {
    setSelectedEntrada(entrada);
    setDetailModalOpen(true);
    setDetallesLoading(true);
    try {
      const data = await api.get(`/entradas/${entrada.id}/detalles`);
      setDetalles(data || []);
    } catch (err) {
      toast.error("Error al cargar detalles de la compra");
      setDetailModalOpen(false);
    } finally {
      setDetallesLoading(false);
    }
  };

  const handlePrint = (entrada, items) => {
    const printWindow = window.open("", "_blank");
    const total = items.reduce((sum, item) => sum + (Number(item.cantidad || 0) * Number(item.precio_compra || 0)), 0);
    const dateFormatted = new Date(entrada.fecha).toLocaleString('es-CO');

    printWindow.document.write(`
      <html>
        <head>
          <title>Comprobante de Entrada ${entrada.numero}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; margin: 30px; }
            .header { text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 15px; margin-bottom: 20px; }
            .header h1 { margin: 0; font-size: 24px; color: #1e3a8a; }
            .header p { margin: 5px 0 0 0; font-size: 14px; color: #666; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; font-size: 14px; }
            .info-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; rounded: 8px; }
            .info-box strong { color: #1e293b; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #3b82f6; color: white; padding: 10px; text-align: left; font-size: 13px; font-weight: 600; }
            td { padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
            .totals { text-align: right; margin-top: 20px; font-size: 16px; }
            .totals strong { color: #1e3a8a; font-size: 20px; }
            .footer { text-align: center; margin-top: 50px; font-size: 12px; color: #888; border-top: 1px solid #e2e8f0; padding-top: 15px; }
            @media print {
              body { margin: 10px; }
              .header { border-bottom-color: #000; }
              th { background: #ddd !important; color: #000 !important; }
            }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="header">
            <h1>COMPROBANTE DE COMPRA / ENTRADA</h1>
            <p>Sistema de Gestión Comercial</p>
          </div>
          <div class="info-grid">
            <div class="info-box">
              <strong>Número:</strong> ${entrada.numero}<br/>
              <strong>Fecha:</strong> ${dateFormatted}
            </div>
            <div class="info-box">
              <strong>Proveedor:</strong> ${entrada.proveedor || "Sin proveedor"}<br/>
              <strong>Observación:</strong> ${entrada.******** || "Sin ********es"}
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Repuesto / Producto</th>
                <th style="text-align: center;">Cantidad</th>
                <th style="text-align: right;">P. Compra</th>
                <th style="text-align: right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${items.map(item => `
                <tr>
                  <td>${item.codigo}</td>
                  <td><strong>${item.nombre}</strong></td>
                  <td style="text-align: center;">${item.cantidad} u.</td>
                  <td style="text-align: right;">${formatCurrency(item.precio_compra)}</td>
                  <td style="text-align: right;">${formatCurrency(item.subtotal)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
          <div class="totals">
            Total Recibido: <strong>${formatCurrency(total)}</strong>
          </div>
          <div class="footer">
            Documento de control interno de inventario
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintClick = async (entrada) => {
    try {
      const data = await api.get(`/entradas/${entrada.id}/detalles`);
      handlePrint(entrada, data || []);
    } catch (err) {
      toast.error("Error al cargar detalles para la impresión.");
    }
  };

  const anularEntrada = async () => {
    if (!annulTarget) return;
    setAnnulLoading(true);
    try {
      await api.delete(`/entradas/${annulTarget.id}`);
      toast.success("Compra anulada. El stock se ha restado correctamente del inventario.");
      setAnnulTarget(null);
      cargarEntradas();
    } catch (err) {
      toast.error(err.message || "Error al anular la compra");
    } finally {
      setAnnulLoading(false);
    }
  };

  const columns = [
    {
      key: "numero",
      label: "Número",
      render: (row) => <span className="font-mono text-xs font-bold text-blue-600">{row.numero}</span>
    },
    {
      key: "fecha",
      label: "Fecha",
      render: (row) => (
        <span className="flex items-center gap-1.5 text-slate-600">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {new Date(row.fecha).toLocaleDateString('es-CO')}
        </span>
      )
    },
    {
      key: "proveedor",
      label: "Proveedor",
      render: (row) => (
        <span className="flex items-center gap-1.5 font-medium text-slate-800">
          <User className="w-3.5 h-3.5 text-slate-400" />
          {row.proveedor || <span className="text-slate-400">—</span>}
        </span>
      )
    },
    {
      key: "cantidad_productos",
      label: "Productos",
      render: (row) => (
        <span className="flex items-center gap-1.5 justify-center bg-slate-100 px-2 py-0.5 rounded text-xs font-bold text-slate-700 w-16 mx-auto">
          <ShoppingBag className="w-3 h-3 text-slate-500" />
          {row.cantidad_productos}
        </span>
      )
    },
    {
      key: "total",
      label: "Total Compra",
      render: (row) => <span className="font-black text-slate-900">{formatCurrency(row.total)}</span>
    },
    {
      key: ********,
      label: "Observación",
      render: (row) => <span className="text-xs text-slate-400 truncate max-w-xs block">{row.******** || <span className="italic">—</span>}</span>
    },
    {
      key: "actions",
      label: "Acciones",
      render: (row) => (
        <div className="flex gap-1 justify-end">
          <button
            onClick={() => verDetalles(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            title="Ver detalles"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => handlePrintClick(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            title="Imprimir comprobante"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            onClick={() => setAnnulTarget(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="Anular compra"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader
          title="Historial de Compras"
          subtitle="Registro de facturas recibidas de proveedores e ingresos de stock"
        />
        <ExportFacturaPDF entradas={entradas} proveedores={proveedores} />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <DataTable
          columns={columns}
          data={entradas}
          loading={loading}
          emptyTitle="Sin registros"
          emptyMessage="No se han registrado facturas de compra aún."
        />
      </div>

      {/* Details Modal */}
      <Modal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={selectedEntrada ? `Detalle de Entrada: ${selectedEntrada.numero}` : "Cargando detalles"}
        size="lg"
      >
        {detallesLoading ? (
          <p className="text-center py-8 text-slate-400">Cargando detalles...</p>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm">
              <div>
                <p className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">Proveedor</p>
                <p className="font-bold text-slate-800 text-base">{selectedEntrada?.proveedor || "Sin proveedor"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">Fecha de Emisión</p>
                <p className="font-bold text-slate-800 text-base">
                  {selectedEntrada && new Date(selectedEntrada.fecha).toLocaleString('es-CO')}
                </p>
              </div>
              <div className="col-span-2 border-t border-slate-200/60 pt-2 mt-2">
                <p className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">Observación</p>
                <p className="font-medium text-slate-700">{selectedEntrada?.******** || "Sin observación registrada"}</p>
              </div>
            </div>

            <div className="overflow-hidden border border-slate-200 rounded-lg">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="p-3">Código</th>
                    <th className="p-3">Producto / Repuesto</th>
                    <th className="p-3 text-center">Cantidad</th>
                    <th className="p-3 text-right">P. Compra</th>
                    <th className="p-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {detalles.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/30">
                      <td className="p-3 font-mono text-xs font-semibold text-slate-500">{item.codigo}</td>
                      <td className="p-3 font-semibold text-slate-900">{item.nombre}</td>
                      <td className="p-3 text-center font-bold text-slate-700">{item.cantidad} u.</td>
                      <td className="p-3 text-right text-slate-700">{formatCurrency(item.precio_compra)}</td>
                      <td className="p-3 text-right font-bold text-slate-900">{formatCurrency(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="font-bold text-slate-700">Total Facturado</span>
              <span className="text-xl font-black text-slate-900">{formatCurrency(selectedEntrada?.total)}</span>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setDetailModalOpen(false)}>Cerrar</Button>
              <Button onClick={() => handlePrint(selectedEntrada, detalles)} className="flex items-center gap-2">
                <Printer className="w-4 h-4" /> Imprimir Comprobante
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Annulment Dialog */}
      <ConfirmDialog
        open={!!annulTarget}
        onClose={() => setAnnulTarget(null)}
        onConfirm={anularEntrada}
        loading={annulLoading}
        title="Anular Factura de Compra"
        message={`¿Está seguro de que desea anular la entrada "${annulTarget?.numero}"? Esto restará automáticamente la cantidad ingresada de los productos en stock. Esta acción no se puede deshacer.`}
        confirmText="Anular Compra"
      />
    </div>
  );
}