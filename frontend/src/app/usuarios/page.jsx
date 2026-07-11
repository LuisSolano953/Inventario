"use client";
import { useEffect, useState, useCallback } from 'react';
import { Pencil, Trash2, UserCheck, UserX } from 'lucide-react';
import { supabase } from '../../lib/supabase.js';
import { useToast } from '../../components/ui/Toats.jsx';
import { useAuth } from '../../lib/auth.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBar from '../../components/ui/SearchBar.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import DataTable from '../../components/ui/DataTable.jsx';

const emptyForm = { nombre: '', username: '', password: '', activo: true };

export default function UsuariosPage() {
  const toast = useToast();
  const { user: currentUser } = useAuth();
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
    let query = supabase.from('usuarios').select('*').order('nombre', { ascending: true });
    if (search) query = query.or(`nombre.ilike.%${search}%,username.ilike.%${search}%`);
    const { data: result, error } = await query;
    if (error) toast.error('Error al cargar usuarios');
    else setData(result || []);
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
    setForm({ nombre: row.nombre || '', username: row.username || '', password: '', activo: row.activo });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.nombre.trim() || !form.username.trim()) {
      toast.error('Nombre y usuario son obligatorios');
      return;
    }
    if (!editing && !form.password.trim()) {
      toast.error('La contraseña es obligatoria al crear un usuario');
      return;
    }
    setSaving(true);
    const payload = { nombre: form.nombre.trim(), username: form.username.trim(), activo: form.activo };
    if (form.password.trim()) payload.password = form.password.trim();

    let error;
    if (editing) ({ error } = await supabase.from('usuarios').update(payload).eq('id', editing.id));
    else ({ error } = await supabase.from('usuarios').insert(payload));
    setSaving(false);
    if (error) {
      toast.error(error.message.includes('duplicate') ? 'Ya existe un usuario con ese nombre de usuario' : 'Error al guardar');
      return;
    }
    toast.success(editing ? 'Usuario actualizado' : 'Usuario creado');
    setModalOpen(false);
    fetchData();
  };

  const handleToggleActivo = async (row) => {
    const { error } = await supabase.from('usuarios').update({ activo: !row.activo }).eq('id', row.id);
    if (error) { toast.error('Error al actualizar estado'); return; }
    toast.success(row.activo ? 'Usuario desactivado' : 'Usuario activado');
    fetchData();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.id === currentUser?.id) {
      toast.error('No puedes eliminar tu propio usuario');
      setDeleteTarget(null);
      return;
    }
    setDeleteLoading(true);
    const { error } = await supabase.from('usuarios').delete().eq('id', deleteTarget.id);
    setDeleteLoading(false);
    if (error) { toast.error('Error al eliminar'); return; }
    toast.success('Usuario eliminado');
    setDeleteTarget(null);
    fetchData();
  };

  const columns = [
    {
      key: 'nombre',
      label: 'Nombre',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600 flex-shrink-0">
            {row.nombre?.charAt(0).toUpperCase()}
          </div>
          <span className="font-medium text-gray-900">{row.nombre}</span>
        </div>
      ),
    },
    {
      key: 'username',
      label: 'Usuario',
      render: (row) => <span className="font-mono text-sm text-gray-700">{row.username}</span>,
    },
    {
      key: 'activo',
      label: 'Estado',
      render: (row) => <Badge tone={row.activo ? 'success' : 'neutral'}>{row.activo ? 'Activo' : 'Inactivo'}</Badge>,
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex gap-1 justify-end">
          <button
            onClick={(e) => { e.stopPropagation(); handleToggleActivo(row); }}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 transition-colors"
            title={row.activo ? 'Desactivar usuario' : 'Activar usuario'}
          >
            {row.activo ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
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
        title="Usuarios"
        subtitle="Responsables de operaciones del sistema"
        onAdd={openCreate}
        addLabel="Nuevo usuario"
      />

      <div className="mb-5 max-w-md">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar nombre o usuario..." />
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        emptyTitle="Sin usuarios"
        emptyMessage="No se encontraron usuarios."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar usuario' : 'Nuevo usuario'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nombre completo *"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            placeholder="Nombre del responsable"
            autoFocus
          />
          <Input
            label="Nombre de usuario *"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder="usuario123"
          />
          <Input
            label={editing ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña *'}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={(e) => setForm({ ...form, activo: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Usuario activo</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={saving}>{editing ? 'Guardar cambios' : 'Crear usuario'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Eliminar usuario"
        message={`¿Seguro que deseas eliminar al usuario "${deleteTarget?.nombre}"? Esta acción no se puede deshacer.`}
      />
    </div>
  );
}
