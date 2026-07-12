"use client";
import { useEffect, useState, useCallback } from 'react';
import { Pencil, Trash2, Phone, Mail, MapPin } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from "../../components/ui/Toats";
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBar from '../../components/ui/SearchBar.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import DataTable from '../../components/ui/DataTable.jsx';

const emptyForm = { nombre: '', contacto: '', telefono: '', email: '', direccion: '' };

export default function ProveedoresPage() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get('/proveedores');
      let rows = result || [];
      if (search) {
        const term = search.toLowerCase();
        rows = rows.filter(r => (r.nombre && r.nombre.toLowerCase().includes(term)) || (r.contacto && r.contacto.toLowerCase().includes(term)));
      }
      setData(rows);
    } catch (error) {
      toast.error('Error al cargar proveedores');
    }
    setLoading(false);
  }, [search, toast]);

      useEffect(() => {
            const load = async () => {
              await fetchData();
            };
                  load();
          }, [fetchData]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      nombre: row.nombre || '',
      contacto: row.contacto || '',
      telefono: row.telefono || '',
      email: row.email || '',
      direccion: row.direccion || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.nombre.trim()) { toast.error('El nombre es obligatorio'); return; }
    setSaving(true);
    const payload = {
      nombre: form.nombre.trim(),
      contacto: form.contacto.trim() || null,
      telefono: form.telefono.trim() || null,
      email: form.email.trim() || null,
      direccion: form.direccion.trim() || null,
    };
    let error;
    if (editing) {
        await api.put(`/proveedores/${editing.id}`, payload);
        error = null;
      } else {
        await api.post('/proveedores', payload);
        error = null;
      }
    setSaving(false);
    if (error) { toast.error('Error al guardar'); return; }
    toast.success(editing ? 'Proveedor actualizado' : 'Proveedor creado');
    setModalOpen(false);
    fetchData();
  };

const handleDelete = async () => {
  if (!deleteTarget) return;

  setDeleteLoading(true);

  try {
    await api.delete(`/proveedores/${deleteTarget.id}`);

    toast.success("Proveedor eliminado");
    setDeleteTarget(null);

    await fetchData();
  } catch (err) {
    toast.error(err.message || "Error al eliminar proveedor");
  } finally {
    setDeleteLoading(false);
  }
};


  const columns = [
    {
      key: 'nombre',
      label: 'Nombre',
      sortable: true,
      render: (row) => <span className="font-medium text-gray-900">{row.nombre}</span>,
    },
    { key: 'contacto', label: 'Contacto', render: (row) => row.contacto || <span className="text-gray-400">—</span> },
    {
      key: 'telefono',
      label: 'Teléfono',
      render: (row) => row.telefono
        ? <span className="flex items-center gap-1.5"><Phone  className="w-3.5 h-3.5 text-gray-400" />{row.telefono}</span>
        : <span className="text-gray-400">—</span>,
    },
    {
      key: 'email',
      label: 'Email',
      render: (row) => row.email
        ? <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-gray-400" />{row.email}</span>
        : <span className="text-gray-400">—</span>,
    },
    {
      key: 'direccion',
      label: 'Dirección',
      render: (row) => row.direccion
        ? <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-gray-400" />{row.direccion}</span>
        : <span className="text-gray-400">—</span>,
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
        title="Proveedores"
        subtitle="Empresas y personas que suministran mercancía al taller"
        onAdd={openCreate}
        addLabel="Nuevo proveedor"
      />

      <div className="mb-5 max-w-md">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar proveedor o contacto..." />
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        emptyTitle="Sin proveedores"
        emptyMessage="No se encontraron proveedores. Crea uno nuevo con el botón 'Nuevo proveedor'."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar proveedor' : 'Nuevo proveedor'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nombre *"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Nombre del proveedor"
              autoFocus
            />
            <Input
              label="Contacto"
              value={form.contacto}
              onChange={(e) => setForm({ ...form, contacto: e.target.value })}
              placeholder="Persona de contacto"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Teléfono"
              type="number"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              placeholder="Número de teléfono"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="correo@ejemplo.com"
            />
          </div>
          <Input
            label="Dirección"
            value={form.direccion}
            onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            placeholder="Dirección del proveedor"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={saving}>{editing ? 'Guardar cambios' : 'Crear proveedor'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Eliminar proveedor"
        message={`¿Seguro que deseas eliminar el proveedor "${deleteTarget?.nombre}"? Esta acción no se puede deshacer.`}
      />
    </div>
  );
}
