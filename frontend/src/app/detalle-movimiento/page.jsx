"use client";
import { useEffect, useState, useCallback } from 'react';
import { ArrowLeft, Plus, Trash2, ArrowDownCircle, ArrowUpCircle, Settings } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';
import { useToast } from '../../components/ui/Toats.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Select from '../../components/ui/Select.jsx';
import Input from '../../components/ui/Input.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import DataTable from '../../components/ui/DataTable.jsx';


const formatCurrency = (n) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n || 0);

const tipoConfig = {
  entrada: { icon: ArrowDownCircle, tone: 'success', label: 'Entrada' },
  salida: { icon: ArrowUpCircle, tone: 'danger', label: 'Salida' },
  ajuste: { icon: Settings, tone: 'info', label: 'Ajuste' },
};

export default function DetalleMovimientoPage({ movimiento, onBack }) {
  const toast = useToast();
  const [mov, setMov] = useState(null);
  const [detalle, setDetalle] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ producto_id: '', cantidad: '', precio_unitario: '' });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);


  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const fetchMov = useCallback(async () => {
      if (!movimiento?.id) return;

      const { data, error } = await supabase
        .from("movimientos")
        .select("id, tipo, fecha, observacion, usuarios:usuario_id(nombre), proveedores:proveedor_id(nombre)")
        .eq("id", movimiento.id)
        .maybeSingle();

      if (error) toast.error("Error al cargar el movimiento");
      else setMov(data);
    }, [movimiento?.id, toast]);

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const fetchDetalle = useCallback(async () => {
      if (!movimiento?.id) return;

      const { data, error } = await supabase
        .from("detalle_movimiento")
        .select("id, producto_id, cantidad, precio_unitario, productos:producto_id(id,codigo,nombre)")
        .eq("movimiento_id", movimiento.id)
        .order("created_at", { ascending: true });

      if (error) toast.error("Error al cargar el detalle");
      else setDetalle(data || []);
    }, [movimiento?.id, toast]);

  const fetchProductos = useCallback(async () => {
    const { data, error } = await supabase
      .from('productos')
      .select('id, codigo, nombre, precio_compra, precio_venta')
      .eq('estado', 'activo')
      .order('nombre', { ascending: true });
    if (error) toast.error('Error al cargar productos');
    else setProductos(data || []);
  }, [toast]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([fetchMov(), fetchDetalle(), fetchProductos()]);
      setLoading(false);
    })();
  }, [fetchMov, fetchDetalle, fetchProductos]);

  const openAdd = () => {
    setForm({ producto_id: '', cantidad: '', precio_unitario: '' });
    setModalOpen(true);
  };

   

  const handleAdd = async (e) => {
    e?.preventDefault();
    if (!form.producto_id || !form.cantidad) { toast.error('Selecciona un producto y cantidad'); return; }
    const cant = parseInt(form.cantidad);
    if (!cant || cant === 0) { toast.error('La cantidad no puede ser cero'); return; }

    const existing = detalle.find((d) => d.producto_id === form.producto_id);
    if (existing) { toast.error('Este producto ya está en el movimiento. Edita la cantidad desde la tabla.'); return; }

    setSaving(true);
    const { error } = await supabase.from('detalle_movimiento').insert({
      
      movimiento_id: movimiento.id,
      producto_id: form.producto_id,
      cantidad: cant,
      precio_unitario: parseFloat(form.precio_unitario) || 0,
    });
    setSaving(false);
    if (error) { toast.error('Error al agregar el producto'); return; }
    toast.success('Producto agregado al movimiento');
    setModalOpen(false);
    fetchDetalle();
  };

  const handleUpdateCantidad = async (row, newCantidad) => {
    const cant = parseInt(newCantidad);
    if (!cant || cant === 0) { toast.error('La cantidad no puede ser cero'); return; }
    const { error } = await supabase.from('detalle_movimiento').update({ cantidad: cant }).eq('id', row.id);
    if (error) { toast.error('Error al actualizar'); return; }
    toast.success('Cantidad actualizada');
    fetchDetalle();
  };

  const handleUpdatePrecio = async (row, newPrecio) => {
    const precio = parseFloat(newPrecio) || 0;
    const { error } = await supabase.from('detalle_movimiento').update({ precio_unitario: precio }).eq('id', row.id);
    if (error) { toast.error('Error al actualizar'); return; }
    toast.success('Precio actualizado');
    fetchDetalle();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    const { error } = await supabase.from('detalle_movimiento').delete().eq('id', deleteTarget.id);
    setDeleteLoading(false);
    if (error) { toast.error('Error al eliminar'); return; }
    toast.success('Producto removido del movimiento');
    setDeleteTarget(null);
    fetchDetalle();
  };

  const columns = [
    {
      key: 'producto',
      label: 'Producto',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.productos?.nombre || '—'}</p>
          <p className="text-xs text-gray-400 font-mono">{row.productos?.codigo}</p>
        </div>
      ),
    },
    {
      key: 'cantidad',
      label: 'Cantidad',
      className: 'w-32',
      render: (row) => (
        <input
          type="number"
          defaultValue={row.cantidad}
          onBlur={(e) => { if (parseInt(e.target.value) !== row.cantidad) handleUpdateCantidad(row, e.target.value); }}
          className="w-24 px-2 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      ),
    },
    {
      key: 'precio_unitario',
      label: 'Precio Unit.',
      className: 'w-36',
      render: (row) => (
        <input
          type="number"
          step="0.01"
          defaultValue={row.precio_unitario}
          onBlur={(e) => { if (parseFloat(e.target.value) !== row.precio_unitario) handleUpdatePrecio(row, e.target.value); }}
          className="w-28 px-2 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      ),
    },
    {
      key: 'subtotal',
      label: 'Subtotal',
      render: (row) => <span className="font-medium">{formatCurrency(Math.abs(row.cantidad) * (row.precio_unitario || 0))}</span>,
    },
    {
      key: 'actions',
      label: '',
      className: 'w-12',
      render: (row) => (
        <button
          onClick={(e) => { e.stopPropagation(); setDeleteTarget(row); }}
          className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  if (loading) return <Spinner size={36} className="py-20" />;

  const cfg = tipoConfig[mov?.tipo] || tipoConfig.ajuste;
  const Icon = cfg.icon;
  const totalMov = detalle.reduce((s, d) => s + Math.abs(d.cantidad) * (d.precio_unitario || 0), 0);

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a movimientos
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center">
              <Icon className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900">Detalle del Movimiento</h1>
                <Badge tone={cfg.tone}>{cfg.label}</Badge>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                {mov?.fecha} · {mov?.usuarios?.nombre || '—'} · {mov?.proveedores?.nombre || 'Sin proveedor'}
              </p>
            </div>
          </div>
          <Button onClick={openAdd}>
            <Plus className="w-4 h-4" />
            Agregar producto
          </Button>
        </div>
        {mov?.observacion && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Observación</p>
            <p className="text-sm text-gray-600">{mov.observacion}</p>
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        data={detalle}
        emptyTitle="Sin productos"
        emptyMessage="Este movimiento no tiene productos. Agrega productos con el botón 'Agregar producto'."
      />

      {detalle.length > 0 && (
        <div className="flex justify-end mt-4">
          <div className="bg-white rounded-xl border border-gray-200 px-5 py-3">
            <p className="text-xs text-gray-400 uppercase tracking-wider">Total del movimiento</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalMov)}</p>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Agregar producto al movimiento"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Select
            label="Producto *"
            value={form.producto_id}
            onChange={(e) => {
              const prod = productos.find((p) => p.id === e.target.value);
              const precio = mov?.tipo === 'entrada' ? prod?.precio_compra : prod?.precio_venta;
              setForm({ ...form, producto_id: e.target.value, precio_unitario: precio?.toString() || '' });
            }}
          >
            <option value="">Selecciona un producto</option>
            {productos.map((p) => <option key={p.id} value={p.id}>{p.codigo} — {p.nombre}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Cantidad *"
              type="number"
              value={form.cantidad}
              onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
              placeholder="Ej: 10"
              hint={mov?.tipo === 'salida' ? 'Usa valor positivo (ej: 5)' : 'Cantidad a registrar'}
            />
            <Input
              label="Precio unitario"
              type="number"
              step="0.01"
              value={form.precio_unitario}
              onChange={(e) => setForm({ ...form, precio_unitario: e.target.value })}
              placeholder="0.00"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={saving}>Agregar</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Remover producto"
        message={`¿Seguro que deseas remover "${deleteTarget?.productos?.nombre}" de este movimiento?`}
        confirmText="Remover"
      />
    </div>
  );
}
