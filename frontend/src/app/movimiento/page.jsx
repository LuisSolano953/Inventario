"use client";
import { useEffect, useState, useCallback } from 'react';
import { Pencil, Trash2, ArrowDownCircle, ArrowUpCircle, Settings, Eye } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';
import { useToast } from '../../components/ui/Toats.jsx';
import { useAuth } from '../../lib/auth.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBar from '../../components/ui/SearchBar.jsx';
import Select from '../../components/ui/Select.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import DataTable from '../../components/ui/DataTable.jsx';

const emptyForm = { tipo: 'entrada', fecha: new Date().toISOString().slice(0, 10), proveedor_id: '', observacion: '' };

const tipoConfig = {
  entrada: { icon: ArrowDownCircle, tone: 'success', label: 'Entrada' },
  salida: { icon: ArrowUpCircle, tone: 'danger', label: 'Salida' },
  ajuste: { icon: Settings, tone: 'info', label: 'Ajuste' },
};

export default function MovimientoPage({ onViewDetalle }) {
  const toast = useToast();
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('movimientos')
      .select('id, tipo, fecha, observacion, created_at, usuarios:usuario_id(nombre), proveedores:proveedor_id(nombre)')
      .order('created_at', { ascending: false });
    if (filterTipo) query = query.eq('tipo', filterTipo);

    const { data: result, error } = await query;
    if (error) { toast.error('Error al cargar movimientos'); setLoading(false); return; }

    let filtered = result || [];
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter((m) =>
        m.observacion?.toLowerCase().includes(s) ||
        m.usuarios?.nombre?.toLowerCase().includes(s) ||
        m.proveedores?.nombre?.toLowerCase().includes(s)
      );
    }
    setData(filtered);
    setLoading(false);
  }, [search, filterTipo, toast]);

  const fetchAux = useCallback(async () => {
    const { data, error } = await supabase.from('proveedores').select('id, nombre').order('nombre');
    if (!error) setProveedores(data || []);
  }, []);

      useEffect(() => {
        const load = async () => {
          await fetchData();
        };
              load();
      }, [fetchData]);

      useEffect(() => {
      const load = async () => {
        await fetchAux();
      };

      load();
    }, [fetchAux]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };

  const openEdit = (row) => {
    setEditing(row);
    const prov = proveedores.find((p) => p.nombre === row.proveedores?.nombre);
    setForm({
      tipo: row.tipo,
      fecha: row.fecha || new Date().toISOString().slice(0, 10),
      proveedor_id: prov?.id || '',
      observacion: row.observacion || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.tipo || !form.fecha) { toast.error('Tipo y fecha son obligatorios'); return; }
    setSaving(true);
    const payload = {
      tipo: form.tipo,
      fecha: form.fecha,
      proveedor_id: form.proveedor_id || null,
      observacion: form.observacion.trim() || null,
    };
    if (!editing) payload.usuario_id = user?.id;

    let error;
    if (editing) ({ error } = await supabase.from('movimientos').update(payload).eq('id', editing.id));
    else ({ error } = await supabase.from('movimientos').insert(payload));
    setSaving(false);
    if (error) { toast.error('Error al guardar'); return; }
    toast.success(editing ? 'Movimiento actualizado' : 'Movimiento creado');
    setModalOpen(false);
    fetchData();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    const { error: errDet } = await supabase.from('detalle_movimiento').delete().eq('movimiento_id', deleteTarget.id);
    if (errDet) { setDeleteLoading(false); toast.error('Error al eliminar detalles'); return; }
    const { error } = await supabase.from('movimientos').delete().eq('id', deleteTarget.id);
    setDeleteLoading(false);
    if (error) { toast.error('Error al eliminar'); return; }
    toast.success('Movimiento eliminado');
    setDeleteTarget(null);
    fetchData();
  };

  const columns = [
    {
      key: 'tipo',
      label: 'Tipo',
      sortable: true,
      render: (row) => {
        const cfg = tipoConfig[row.tipo] || tipoConfig.ajuste;
        const Icon = cfg.icon;
        return (
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-gray-400" />
            <Badge tone={cfg.tone}>{cfg.label}</Badge>
          </div>
        );
      },
    },
    { key: 'fecha', label: 'Fecha', sortable: true, render: (row) => <span className="text-sm">{row.fecha}</span> },
    { key: 'usuario', label: 'Responsable', render: (row) => row.usuarios?.nombre || <span className="text-gray-400">—</span> },
    { key: 'proveedor', label: 'Proveedor', render: (row) => row.proveedores?.nombre || <span className="text-gray-400">—</span> },
    {
      key: 'observacion',
      label: 'Observación',
      render: (row) => <span className="text-sm text-gray-600 truncate max-w-xs block">{row.observacion || '—'}</span>,
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex gap-1 justify-end">
          
          <button
          
            onClick={(e) => {
                e.stopPropagation();
                console.log("Movimiento seleccionado:", row);
                onViewDetalle?.(row);
              }}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            title="Ver detalle"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); openEdit(row); }}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setDeleteTarget(row); }}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Movimientos"
        subtitle="Registro de entradas, salidas y ajustes de inventario"
        onAdd={openCreate}
        addLabel="Nuevo movimiento"
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar por observación, responsable o proveedor..." />
        </div>
        <Select value={filterTipo} onChange={(e) => setFilterTipo(e.target.value)} className="sm:w-44">
          <option value="">Todos los tipos</option>
          <option value="entrada">Entrada</option>
          <option value="salida">Salida</option>
          <option value="ajuste">Ajuste</option>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        emptyTitle="Sin movimientos"
        emptyMessage="No se encontraron movimientos. Crea uno nuevo con el botón 'Nuevo movimiento'."
        onRowClick={(row) => onViewDetalle?.(row)}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar movimiento' : 'Nuevo movimiento'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Select label="Tipo *" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
            <option value="entrada">Entrada</option>
            <option value="salida">Salida</option>
            <option value="ajuste">Ajuste</option>
          </Select>
          <Input
            label="Fecha *"
            type="date"
            value={form.fecha}
            onChange={(e) => setForm({ ...form, fecha: e.target.value })}
          />
          <Select
            label="Proveedor"
            value={form.proveedor_id}
            onChange={(e) => setForm({ ...form, proveedor_id: e.target.value })}
          >
            <option value="">Sin proveedor</option>
            {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </Select>
          <Input
            label="Observación"
            value={form.observacion}
            onChange={(e) => setForm({ ...form, observacion: e.target.value })}
            placeholder="Notas sobre el movimiento"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={saving}>{editing ? 'Guardar cambios' : 'Crear movimiento'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Eliminar movimiento"
        message="¿Seguro que deseas eliminar este movimiento? Se eliminarán también todos sus detalles. Esta acción afecta el inventario."
      />
    </div>
  );
}
