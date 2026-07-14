"use client";

import { useEffect, useState, useMemo } from "react";
import { Plus, Trash2, Search, FileText } from "lucide-react";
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
  }, []);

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
      cargarDatos(); // Reload products to get updated stock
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
    </div>
  );
}