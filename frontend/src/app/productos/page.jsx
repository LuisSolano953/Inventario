"use client";
import { useEffect, useState, useCallback } from 'react';
import { Pencil, Trash2, Package } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';
import { useToast } from "@/src/components/ui/Toats.jsx";
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBar from '../../components/ui/SearchBar.jsx';
import Select from '../../components/ui/Select.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import DataTable from '../../components/ui/DataTable.jsx';

const formatCurrency = (n) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n || 0);

const emptyForm = {
  codigo: '',
  nombre: '',
  descripcion: '',
  precio_compra: '',
  precio_venta: '',
  categoria_id: '',
  marca_id: '',
  estado: 'activo',
};

export default function ProductosPage() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterMarca, setFilterMarca] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [hasMovimientos, setHasMovimientos] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('inventario_actual')
      .select('*')
      .order('nombre', { ascending: true });

    if (search) query = query.or(`nombre.ilike.%${search}%,codigo.ilike.%${search}%`);
    if (filterCat) query = query.eq('categoria', filterCat);
    if (filterMarca) query = query.eq('marca', filterMarca);
    if (filterEstado) query = query.eq('estado', filterEstado);

    const { data: result, error } = await query;
    if (error) {
      toast.error('Error al cargar productos');
    } else {
      setData(result || []);
    }
    setLoading(false);
  }, [search, filterCat, filterMarca, filterEstado, toast]);

  const fetchAux = useCallback(async () => {
    const [catRes, marRes] = await Promise.all([
      supabase.from('categorias').select('id, nombre').order('nombre'),
      supabase.from('marcas').select('id, nombre').order('nombre'),
    ]);
    setCategorias(catRes.data || []);
    setMarcas(marRes.data || []);
  }, []);

      useEffect(() => {
              const load = async () => {
                await fetchData();
              };
                
            }, );

            useEffect(() => {
            const load = async () => {
              await fetchAux();
            };

        load();
      }, [fetchAux]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    const cat = categorias.find((c) => c.nombre === row.categoria);
    const mar = marcas.find((m) => m.nombre === row.marca);
    setForm({
      codigo: row.codigo || '',
      nombre: row.nombre || '',
      descripcion: row.descripcion || '',
      precio_compra: row.precio_compra?.toString() || '',
      precio_venta: row.precio_venta?.toString() || '',
      categoria_id: cat?.id || '',
      marca_id: mar?.id || '',
      estado: row.estado || 'activo',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.codigo.trim() || !form.nombre.trim()) {
      toast.error('Código y nombre son obligatorios');
      return;
    }
    setSaving(true);
    const payload = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      precio_compra: parseFloat(form.precio_compra) || 0,
      precio_venta: parseFloat(form.precio_venta) || 0,
      categoria_id: form.categoria_id || null,
      marca_id: form.marca_id || null,
      estado: form.estado,
    };

    let error;
    if (editing) {
      ({ error } = await supabase.from('productos').update(payload).eq('id', editing.id));
    } else {
      ({ error } = await supabase.from('productos').insert(payload));
    }

    setSaving(false);
    if (error) {
      toast.error(error.message.includes('duplicate') ? 'Ya existe un producto con ese código' : 'Error al guardar');
      return;
    }
    toast.success(editing ? 'Producto actualizado' : 'Producto creado');
    setModalOpen(false);
    fetchData();
  };

  const handleDeleteClick = async (row) => {
    const { count } = await supabase
      .from('detalle_movimiento')
      .select('id', { count: 'exact', head: true })
      .eq('producto_id', row.id);
    setHasMovimientos((count || 0) > 0);
    setDeleteTarget(row);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);

    if (hasMovimientos) {
      const { error } = await supabase
        .from('productos')
        .update({ estado: 'inactivo' })
        .eq('id', deleteTarget.id);
      setDeleteLoading(false);
      if (error) {
        toast.error('Error al desactivar el producto');
      } else {
        toast.success('Producto desactivado (tiene movimientos asociados)');
        setDeleteTarget(null);
        fetchData();
      }
    } else {
      const { error } = await supabase.from('productos').delete().eq('id', deleteTarget.id);
      setDeleteLoading(false);
      if (error) {
        toast.error('Error al eliminar el producto');
      } else {
        toast.success('Producto eliminado');
        setDeleteTarget(null);
        fetchData();
      }
    }
  };

  const columns = [
    {
      key: 'codigo',
      label: 'Código',
      sortable: true,
      render: (row) => <span className="font-mono text-xs font-medium text-gray-700">{row.codigo}</span>,
    },
    {
      key: 'nombre',
      label: 'Nombre',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.nombre}</p>
          {row.descripcion && <p className="text-xs text-gray-400 truncate max-w-xs">{row.descripcion}</p>}
        </div>
      ),
    },
    { key: 'categoria', label: 'Categoría', render: (row) => row.categoria || <span className="text-gray-400">—</span> },
    { key: 'marca', label: 'Marca', render: (row) => row.marca || <span className="text-gray-400">—</span> },
    {
      key: 'precio_compra',
      label: 'P. Compra',
      render: (row) => formatCurrency(row.precio_compra),
    },
    {
      key: 'precio_venta',
      label: 'P. Venta',
      render: (row) => formatCurrency(row.precio_venta),
    },
    {
      key: 'stock_actual',
      label: 'Stock',
      render: (row) => (
        <span className={`font-semibold ${row.stock_actual <= 0 ? 'text-red-600' : row.stock_actual <= 5 ? 'text-amber-600' : 'text-gray-900'}`}>
          {row.stock_actual}
        </span>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) => (
        <Badge tone={row.estado === 'activo' ? 'success' : 'neutral'}>
          {row.estado === 'activo' ? 'Activo' : 'Inactivo'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex gap-1 justify-end">
          <button
            onClick={(e) => { e.stopPropagation(); openEdit(row); }}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleDeleteClick(row); }}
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
        title="Productos"
        subtitle="Gestión de repuestos del taller"
        onAdd={openCreate}
        addLabel="Nuevo producto"
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar por nombre o código..." />
        </div>
        <Select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="sm:w-44">
          <option value="">Todas las categorías</option>
          {categorias.map((c) => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
        </Select>
        <Select value={filterMarca} onChange={(e) => setFilterMarca(e.target.value)} className="sm:w-40">
          <option value="">Todas las marcas</option>
          {marcas.map((m) => <option key={m.id} value={m.nombre}>{m.nombre}</option>)}
        </Select>
        <Select value={filterEstado} onChange={(e) => setFilterEstado(e.target.value)} className="sm:w-36">
          <option value="">Todos los estados</option>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        emptyTitle="Sin productos"
        emptyMessage="No se encontraron productos. Crea uno nuevo con el botón 'Nuevo producto'."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar producto' : 'Nuevo producto'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Código *"
              value={form.codigo}
              onChange={(e) => setForm({ ...form, codigo: e.target.value })}
              placeholder="Ej: PRD-001"
            />
            <Input
              label="Nombre *"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Nombre del repuesto"
            />
          </div>
          <Input
            label="Descripción"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            placeholder="Descripción del producto"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Precio de compra"
              type="number"
              step="0.01"
              value={form.precio_compra}
              onChange={(e) => setForm({ ...form, precio_compra: e.target.value })}
              placeholder="0.00"
            />
            <Input
              label="Precio de venta"
              type="number"
              step="0.01"
              value={form.precio_venta}
              onChange={(e) => setForm({ ...form, precio_venta: e.target.value })}
              placeholder="0.00"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Categoría"
              value={form.categoria_id}
              onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
            >
              <option value="">Sin categoría</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </Select>
            <Select
              label="Marca"
              value={form.marca_id}
              onChange={(e) => setForm({ ...form, marca_id: e.target.value })}
            >
              <option value="">Sin marca</option>
              {marcas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </Select>
          </div>
          <Select
            label="Estado"
            value={form.estado}
            onChange={(e) => setForm({ ...form, estado: e.target.value })}
          >
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </Select>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={saving}>{editing ? 'Guardar cambios' : 'Crear producto'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title={hasMovimientos ? 'Desactivar producto' : 'Eliminar producto'}
        message={hasMovimientos
          ? `Este producto tiene movimientos asociados. En lugar de eliminarlo, se cambiará su estado a "inactivo" para preservar el historial.`
          : `¿Seguro que deseas eliminar el producto "${deleteTarget?.nombre}"? Esta acción no se puede deshacer.`}
        confirmText={hasMovimientos ? 'Desactivar' : 'Eliminar'}
      />
    </div>
  );
}
