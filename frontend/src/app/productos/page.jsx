"use client";
import { useEffect, useState, useCallback } from 'react';
import { Pencil, Trash2, Package } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast} from "../../components/ui/Toats.jsx";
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
  categoria_id: '',
  marca_id: '',
  proveedor_id: '',
  precio_compra: '',
  precio_venta: '',
  stock: 0,
  stock_minimo: 5,
  estado: 'activo'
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
  const [proveedores, setProveedores] = useState([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get('/productos');
      // Simple client‑side filters (maintain previous behavior)
      let filtered = result;
      if (search) filtered = filtered.filter(r => r.nombre.toLowerCase().includes(search.toLowerCase()) || (r.codigo && r.codigo.toLowerCase().includes(search.toLowerCase())));
      if (filterCat) filtered = filtered.filter(r => r.categoria === filterCat);
      if (filterMarca) filtered = filtered.filter(r => r.marca === filterMarca);
      if (filterEstado) filtered = filtered.filter(r => r.estado === filterEstado);
      setData(filtered);
    } catch (err) {
      toast.error(err.message || 'Error al cargar productos');
    }
    setLoading(false);
  }, [search, filterCat, filterMarca, filterEstado, toast]);

  const fetchAux = useCallback(async () => {
    const [catRes, marRes, provRes] = await Promise.all([
      api.get('/categorias'),
      api.get('/marcas'),
      api.get('/proveedores'),
  ]);

  setCategorias(catRes || []);
  setMarcas(marRes || []);
  setProveedores(provRes || []);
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

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

const openEdit = (row) => {
    setEditing(row);

    setForm({
        codigo: row.codigo || '',
        nombre: row.nombre || '',
        descripcion: row.descripcion || '',

        categoria_id: row.categoria_id || '',
        marca_id: row.marca_id || '',
        proveedor_id: row.proveedor_id || '',

        precio_compra: row.precio_compra || 0,
        precio_venta: row.precio_venta || 0,

        stock: row.stock || 0,
        stock_minimo: row.stock_minimo || 5,

        estado: row.estado || 'activo'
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

    categoria_id: form.categoria_id || null,
    marca_id: form.marca_id || null,
    proveedor_id: form.proveedor_id || null,

    precio_compra: Number(form.precio_compra),
    precio_venta: Number(form.precio_venta),

    stock: Number(form.stock),
    stock_minimo: Number(form.stock_minimo),

    estado: form.estado
};

    let error;
    if (editing) {
      ({ error } = await api.put(`/productos/${editing.id}`, payload));
    } else {
      ({ error } = await api.post('/productos', payload));
    }

    setSaving(false);
    if (error) {
      toast.error(error.message?.includes('duplicate') ? 'Ya existe un producto con ese código' : 'Error al guardar');
      return;
    }
    toast.success(editing ? 'Producto actualizado' : 'Producto creado');
    setModalOpen(false);
    fetchData();
  };

  const handleDeleteClick = async (row) => {
    const { count } = await api.get(`/detalle_movimiento/count?producto_id=${row.id}`);
    setHasMovimientos((count || 0) > 0);
    setDeleteTarget(row);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);

    if (hasMovimientos) {
      const payload = { ...deleteTarget, estado: 'inactivo' };
      const { error } = await api.put(`/productos/${deleteTarget.id}`, payload);
      setDeleteLoading(false);
      if (error) {
        toast.error('Error al desactivar el producto');
      } else {
        toast.success('Producto desactivado (tiene movimientos asociados)');
        setDeleteTarget(null);
        fetchData();
      }
    } else {
      const { error } = await api.delete(`/productos/${deleteTarget.id}`);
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
    render: (row) => (
      <span className="font-mono text-xs font-medium text-gray-700">
        {row.codigo}
      </span>
    ),
  },
  {
    key: 'nombre',
    label: 'Nombre',
    sortable: true,
    render: (row) => (
      <div>
        <p className="font-medium text-gray-900">{row.nombre}</p>
        {row.descripcion && (
          <p className="text-xs text-gray-400">
            {row.descripcion}
          </p>
        )}
      </div>
    ),
  },

  {
    key: 'categoria',
    label: 'Categoría',
    render: (row) =>
      row.categoria || <span className="text-gray-400">—</span>,
  },

  {
    key: 'marca',
    label: 'Marca',
    render: (row) =>
      row.marca || <span className="text-gray-400">—</span>,
  },

  {
    key: 'proveedor',
    label: 'Proveedor',
    render: (row) =>
      row.proveedor || <span className="text-gray-400">—</span>,
  },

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
      <span
        className={`font-semibold ${
          row.stock_actual <= 0
            ? "text-red-600"
            : row.stock_actual <= 5
            ? "text-amber-600"
            : "text-gray-900"
        }`}
      >
        {row.stock_actual}
      </span>
    ),
  },

  {
    key: 'estado',
    label: 'Estado',
    render: (row) => (
      <Badge tone={row.estado === "activo" ? "success" : "neutral"}>
        {row.estado === "activo" ? "Activo" : "Inactivo"}
      </Badge>
    ),
  },

  {
    key: 'actions',
    label: '',
    render: (row) => (
      <div className="flex gap-1 justify-end">
        <button
          onClick={(e) => {
            e.stopPropagation();
            openEdit(row);
          }}
          className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600"
        >
          <Pencil className="w-4 h-4" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteClick(row);
          }}
          className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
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
              value={form.precio_compra}
              onChange={(e) => setForm({ ...form, precio_compra: e.target.value })}
              
            />
            <Input
              label="Precio de venta"
              type="number" 
              value={form.precio_venta}
              onChange={(e) => setForm({ ...form, precio_venta: e.target.value })}      
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

              <Select
                  label="Categoría"
                  value={form.categoria_id}
                  onChange={(e) =>
                      setForm({
                          ...form,
                          categoria_id: e.target.value
                      })
                  }
              >
                  <option value="">Sin categoría</option>

                  {categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                          {c.nombre}
                      </option>
                  ))}
              </Select>

              <Select
                  label="Marca"
                  value={form.marca_id}
                  onChange={(e) =>
                      setForm({
                          ...form,
                          marca_id: e.target.value
                      })
                  }
              >
                  <option value="">Sin marca</option>

                  {marcas.map((m) => (
                      <option key={m.id} value={m.id}>
                          {m.nombre}
                      </option>
                  ))}
              </Select>

              <Select
                  label="Proveedor"
                  value={form.proveedor_id}
                  onChange={(e) =>
                      setForm({
                          ...form,
                          proveedor_id: e.target.value
                      })
                  }
              >
                  <option value="">Sin proveedor</option>

                  {proveedores.map((p) => (
                      <option key={p.id} value={p.id}>
                          {p.nombre}
                      </option>
                  ))}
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
