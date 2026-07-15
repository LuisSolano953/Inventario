"use client";

import { useEffect, useState, useMemo } from "react";
import { Plus, Trash2, Search, FileText, Eye, Download } from "lucide-react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { api } from "@/lib/api";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import SearchBar from "@/components/ui/SearchBar";
import { useToast } from "@/components/ui/Toats";

const formatCurrency = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(n || 0);

export default function EntradasPage() {
  const toast = useToast();

  const [proveedores, setProveedores] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados para ver detalles de entrada
  const [selectedEntrada, setSelectedEntrada] = useState(null);
  const [detalles, setDetalles] = useState([]);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detallesLoading, setDetallesLoading] = useState(false);

  // Form states
  const [proveedorId, setProveedorId] = useState("");
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [observacion, setObservacion] = useState("");
  
  // Items in invoice
  const [items, setItems] = useState([]);
  const [totalGeneral, setTotalGeneral] = useState(0);

  // Search product modal states
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [searchProductQuery, setSearchProductQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [entradas, setEntradas] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [cantidadTotalCache, setCantidadTotalCache] = useState({});


  const cargarEntradas = async () => {
    try {
      const response = await api.get("/entradas");
      console.log("ENTRADAS:", response);

      const ordenadas = response.sort(
        (a, b) => new Date(b.fecha) - new Date(a.fecha)
      );

      // Calcular cantidades totales para cada entrada
      const cantidadCache = {};
      for (const entrada of (Array.isArray(ordenadas) ? ordenadas : [])) {
        try {
          const detalles = await api.get(`/entradas/${entrada.id}/detalles`);
          cantidadCache[entrada.id] = (detalles || []).reduce((sum, item) => sum + Number(item.cantidad || 0), 0);
        } catch (err) {
          cantidadCache[entrada.id] = 0;
        }
      }
      setCantidadTotalCache(cantidadCache);

      setEntradas(
        Array.isArray(ordenadas)
          ? ordenadas
          : []
      );
    } catch (error) {
      console.error(error);
      toast.error("Error cargando entradas");
    }
  };

  // Función para calcular cantidad total de unidades en una entrada
  const calcularCantidadTotal = async (entradaId) => {
    try {
      const detalles = await api.get(`/entradas/${entradaId}/detalles`);
      const cantidadTotal = (detalles || []).reduce((sum, item) => sum + Number(item.cantidad || 0), 0);
      return cantidadTotal;
    } catch (error) {
      console.error("Error calculando cantidad total:", error);
      return 0;
    }
  };

  // Función para ver detalles de una entrada
  const verDetalles = async (entrada) => {
    setSelectedEntrada(entrada);
    setDetailModalOpen(true);
    setDetallesLoading(true);

    try {
      const data = await api.get(`/entradas/${entrada.id}/detalles`);
      setDetalles(data || []);
    } catch (error) {
      toast.error("Error cargando detalles");
      console.error(error);
    } finally {
      setDetallesLoading(false);
    }
  };

  // Función para descargar PDF generado desde el frontend
  const descargarPDF = async (entrada) => {
    try {
      console.log("[v0] Generando PDF para entrada:", entrada.id);
      
      // Cargar detalles de la entrada
      let detallesEntrada = [];
      try {
        detallesEntrada = await api.get(`/entradas/${entrada.id}/detalles`) || [];
      } catch (err) {
        console.error("[v0] Error cargando detalles:", err);
      }

      // Crear contenido HTML del PDF
      const htmlContent = `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px;">
          <div style="border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px;">
            <h1 style="margin: 0; color: #333;">FACTURA DE ENTRADA</h1>
            <p style="margin: 5px 0; color: #666;">Número: ${entrada.numero}</p>
            <p style="margin: 5px 0; color: #666;">Fecha: ${new Date(entrada.fecha).toLocaleDateString('es-CO')}</p>
          </div>

          <div style="margin-bottom: 20px;">
            <p style="margin: 5px 0;"><strong>Proveedor:</strong> ${entrada.proveedor?.nombre || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Observación:</strong> ${entrada.observacion || 'N/A'}</p>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead>
              <tr style="background-color: #f0f0f0; border: 1px solid #ddd;">
                <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Producto</th>
                <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Cantidad</th>
                <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Precio Unit.</th>
                <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${detallesEntrada.map(item => `
                <tr style="border: 1px solid #ddd;">
                  <td style="padding: 10px; border: 1px solid #ddd;">${item.producto?.nombre || 'Producto'}</td>
                  <td style="padding: 10px; text-align: center; border: 1px solid #ddd;">${item.cantidad}</td>
                  <td style="padding: 10px; text-align: right; border: 1px solid #ddd;">${formatCurrency(item.precio_unitario)}</td>
                  <td style="padding: 10px; text-align: right; border: 1px solid #ddd;">${formatCurrency(item.subtotal)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div style="text-align: right; border-top: 2px solid #333; padding-top: 15px;">
            <p style="margin: 10px 0; font-size: 18px;">
              <strong>Total: ${formatCurrency(entrada.total)}</strong>
            </p>
          </div>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
            <p>Generado: ${new Date().toLocaleString('es-CO')}</p>
          </div>
        </div>
      `;

      // Crear elemento temporal
      const element = document.createElement('div');
      element.innerHTML = htmlContent;
      element.style.position = 'fixed';
      element.style.top = '0';
      element.style.left = '0';
      element.style.width = '800px';
      element.style.zIndex = '-9999';
      element.style.backgroundColor = 'white';
      document.body.appendChild(element);

      // Convertir HTML a canvas y luego a PDF
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`factura-${entrada.numero}.pdf`);

      // Limpiar elemento temporal
      document.body.removeChild(element);

      toast.success("PDF descargado correctamente");
      console.log("[v0] PDF generado exitosamente");
    } catch (error) {
      console.error("[v0] Error generando PDF:", error);
      toast.error("Error generando PDF");
    }
  };

  const registrosPorPagina = 10;

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [provData, prodData] = await Promise.all([
        api.get("/proveedores"),
        api.get("/productos")
      ]);
      setProveedores(provData || []);
      setProductos(prodData || []);
    } catch (err) {
      toast.error(err.message || "Error al cargar la información inicial");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
    cargarEntradas();
  }, []);

  const inicio = (pagina - 1) * registrosPorPagina;
  const entradasPagina = entradas.slice(inicio, inicio + registrosPorPagina);
  const totalPaginas = Math.ceil(entradas.length / registrosPorPagina);

  // Update total general when items change
  useEffect(() => {
    const total = items.reduce((sum, item) => sum + (Number(item.cantidad || 0) * Number(item.precio_compra || 0)), 0);
    setTotalGeneral(total);
  }, [items]);

  // Filter products for the modal search
  const filteredProductsForModal = useMemo(() => {
    return productos.filter(p => 
      (p.nombre?.toLowerCase().includes(searchProductQuery.toLowerCase()) ||
       p.codigo?.toLowerCase().includes(searchProductQuery.toLowerCase())) &&
      p.estado === 'activo'
    );
  }, [searchProductQuery, productos]);

  const agregarProductoAlDetalle = (producto) => {
    // Check if already in the list
    const existe = items.find(i => i.producto_id === producto.id);
    if (existe) {
      toast.error("El producto ya está en la lista de compra.");
      return;
    }

    setItems([
      ...items,
      {
        producto_id: producto.id,
        codigo: producto.codigo,
        nombre: producto.nombre,
        stock_actual: producto.stock || 0,
        cantidad: 1,
        precio_compra: producto.precio_compra || 0
      }
    ]);
    setProductModalOpen(false);
    setSearchProductQuery("");
    toast.success(`${producto.nombre} agregado a la lista.`);
  };

  const actualizarItem = (productoId, campo, valor) => {
    setItems(items.map(item => {
      if (item.producto_id === productoId) {
        return {
          ...item,
          [campo]: valor
        };
      }
      return item;
    }));
  };

  const removerItem = (productoId) => {
    setItems(items.filter(item => item.producto_id !== productoId));
    toast.success("Producto removido de la lista.");
  };

  const guardarCompra = async () => {
    if (!proveedorId) {
      toast.error("Debe seleccionar un proveedor.");
      return;
    }
    if (items.length === 0) {
      toast.error("Debe agregar al menos un producto a la compra.");
      return;
    }

    // Validate quantities and prices
    for (const item of items) {
      if (Number(item.cantidad) <= 0) {
        toast.error(`La cantidad para ${item.nombre} debe ser mayor a 0.`);
        return;
      }
      if (Number(item.precio_compra) < 0) {
        toast.error(`El precio de compra para ${item.nombre} no puede ser negativo.`);
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        proveedor_id: proveedorId,
        fecha,
        observacion,
        productos: items.map(item => ({
          producto_id: item.producto_id,
          cantidad: Number(item.cantidad),
          precio_compra: Number(item.precio_compra)
        }))
      };

      await api.post("/entradas", payload);
      toast.success("Factura de compra guardada e inventario actualizado.");
      
      // Reset form
      setProveedorId("");
      setObservacion("");
      setItems([]);
      setPagina(1);
      cargarDatos();
      cargarEntradas();
    } catch (err) {
      toast.error(err.message || "Error al registrar la entrada");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Entradas de Mercancía"
        subtitle="Registrar facturas de compra y aumentar existencias"
      />

      {/* Header Info - Invoice Style */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <FileText className="w-5 h-5 text-blue-600" />
          <h2 className="font-bold text-lg text-slate-800">Encabezado de Compra</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <Select
              label="Proveedor *"
              value={proveedorId}
              onChange={(e) => setProveedorId(e.target.value)}
              required
            >
              <option value="">Seleccione un proveedor...</option>
              {proveedores.map(p => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </Select>
          </div>

          <div>
            <Input
              label="Fecha *"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
          </div>

          <div>
            <Input
              label="Observación"
              placeholder="Ej: Compra de repuestos de motor"
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Dynamic Products Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-800">Detalles de la Compra</h3>
            <p className="text-xs text-slate-500">Agregue los artículos recibidos</p>
          </div>
          <Button onClick={() => setProductModalOpen(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Agregar repuesto
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="p-4">Producto</th>
                <th className="p-4 w-32 text-center">Stock Actual</th>
                <th className="p-4 w-32 text-center">Cantidad</th>
                <th className="p-4 w-44">Precio Compra</th>
                <th className="p-4 w-44">Subtotal</th>
                <th className="p-4 w-20 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-400">
                    No se han agregado productos a la lista de compra. Haga clic en &quot;Agregar repuesto&quot;.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.producto_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-slate-900">{item.nombre}</p>
                        <p className="text-xs font-mono text-slate-400">{item.codigo}</p>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className="bg-slate-100 px-2 py-1 rounded text-slate-700 font-medium">
                        {item.stock_actual} u.
                      </span>
                    </td>
                    <td className="p-4">
                      <Input
                        type="number"
                        min="1"
                        value={item.cantidad}
                        onChange={(e) => actualizarItem(item.producto_id, "cantidad", Number(e.target.value))}
                        className="text-center font-semibold"
                      />
                    </td>
                    <td className="p-4">
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.precio_compra}
                        onChange={(e) => actualizarItem(item.producto_id, "precio_compra", Number(e.target.value))}
                        className="font-semibold"
                      />
                    </td>
                    <td className="p-4 font-bold text-slate-800">
                      {formatCurrency(Number(item.cantidad || 0) * Number(item.precio_compra || 0))}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => removerItem(item.producto_id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Quitar de la lista"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Invoice Footer Summary */}
        {items.length > 0 && (
          <div className="p-6 border-t border-slate-100 flex flex-col md:flex-row md:justify-between items-center gap-4 bg-slate-50/50">
            <div className="text-sm text-slate-500">
              Total de productos: <span className="font-bold text-slate-800">{items.length}</span>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total General</p>
                <p className="text-2xl font-black text-slate-900">{formatCurrency(totalGeneral)}</p>
              </div>
              <Button onClick={guardarCompra} loading={saving} className="px-6 py-2.5">
                Guardar Compra
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Select Product Modal */}
      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title="Seleccionar repuesto para compra"
        size="md"
      >
        <div className="space-y-4">
          <SearchBar
            value={searchProductQuery}
            onChange={setSearchProductQuery}
            placeholder="Buscar por código o nombre..."
          />

          <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
            {filteredProductsForModal.length === 0 ? (
              <p className="p-4 text-center text-slate-400">No se encontraron productos activos.</p>
            ) : (
              filteredProductsForModal.map(p => (
                <div
                  key={p.id}
                  onClick={() => agregarProductoAlDetalle(p)}
                  className="flex justify-between items-center p-3 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div>
                    <p className="font-bold text-slate-800">{p.nombre}</p>
                    <p className="text-xs font-mono text-slate-500">{p.codigo}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Stock: <span className="font-semibold text-slate-700">{p.stock} u.</span> | Últ. P. Compra: <span className="font-semibold text-slate-700">{formatCurrency(p.precio_compra)}</span>
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" className="flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Agregar
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>

      {/* Historial de Entradas */}
      <div className="mt-8 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-slate-50">
          <h3 className="font-bold text-lg">
            Historial de Entradas
          </h3>
        </div>

        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3 text-left">Número</th>
              <th className="p-3 text-left">Fecha</th>
              <th className="p-3 text-left">Proveedor</th>
              <th className="p-3 text-center">Productos</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-center">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {entradasPagina.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500">
                  No hay entradas registradas.
                </td>
              </tr>
            ) : (
              entradasPagina.map((e) => (
                <tr
                  key={e.id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="p-3">{e.numero}</td>
                  <td className="p-3">
                    {new Date(e.fecha).toLocaleDateString("es-CO")}
                  </td>
                  <td className="p-3">
                    {e.proveedor || "-"}
                  </td>
                  <td className="p-3 text-center">
                    {cantidadTotalCache[e.id] !== undefined ? cantidadTotalCache[e.id] : e.cantidad_productos} u.
                  </td>
                  <td className="p-3 text-right font-semibold">
                    {formatCurrency(e.total)}
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => verDetalles(e)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => descargarPDF(e)}
                        className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
                        title="Descargar PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="flex justify-between items-center p-4 border-t">
          <Button
            variant="secondary"
            disabled={pagina === 1}
            onClick={() => setPagina(pagina - 1)}
          >
            Anterior
          </Button>

          <span>
            Página {pagina} de {totalPaginas || 1}
          </span>

          <Button
            variant="secondary"
            disabled={pagina === totalPaginas || totalPaginas === 0}
            onClick={() => setPagina(pagina + 1)}
          >
            Siguiente
          </Button>
        </div>
      </div>

      {/* Modal para ver detalles de entrada */}
      <Modal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={`Detalles de Entrada #${selectedEntrada?.numero}`}
        size="lg"
      >
        {detallesLoading ? (
          <div className="p-8 text-center text-slate-500">
            Cargando detalles...
          </div>
        ) : (
          <div className="space-y-4">
            {selectedEntrada && (
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg mb-4">
                <div>
                  <p className="text-xs text-slate-500">Proveedor</p>
                  <p className="font-semibold text-slate-800">{selectedEntrada.proveedor}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Fecha</p>
                  <p className="font-semibold text-slate-800">
                    {new Date(selectedEntrada.fecha).toLocaleDateString("es-CO")}
                  </p>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-2 text-left">Producto</th>
                    <th className="p-2 text-center">Cantidad</th>
                    <th className="p-2 text-right">Precio</th>
                    <th className="p-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {detalles.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-slate-400">
                        No hay detalles disponibles
                      </td>
                    </tr>
                  ) : (
                    detalles.map((detalle, idx) => (
                      <tr key={idx} className="border-t">
                        <td className="p-2">
                          <p className="font-semibold text-slate-800">{detalle.producto_nombre}</p>
                          <p className="text-xs text-slate-500">{detalle.codigo}</p>
                        </td>
                        <td className="p-2 text-center">{detalle.cantidad}</td>
                        <td className="p-2 text-right">{formatCurrency(detalle.precio_compra)}</td>
                        <td className="p-2 text-right font-semibold">
                          {formatCurrency(detalle.cantidad * detalle.precio_compra)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {selectedEntrada && (
              <div className="p-4 bg-slate-50 rounded-lg text-right border-t">
                <p className="text-xs text-slate-500 mb-1">Total</p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCurrency(selectedEntrada.total)}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
