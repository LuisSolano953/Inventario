"use client";
import { useEffect, useState, useCallback } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { supabase } from "../../lib/supabase";
import { useToast } from "../../components/ui/Toats.jsx";
import PageHeader from '../../components/shared/page-header.jsx';
import SearchBar from '../../components/ui/SearchBar.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import CrudDialog from '../../components/shared/crud-dialog.jsx';
import DataTable from '../../components/shared/data-table.jsx';

const emptyForm = { nombre: '', descripcion: '' };

export default function CategoriasPage() {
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
  const [productCount, setProductCount] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('categorias').select('*').order('nombre', { ascending: true });
    if (search) query = query.ilike('nombre', `%${search}%`);
    const { data: result, error } = await query;
    if (error) toast.error('Error al cargar categorías');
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
    setForm({
          nombre: row.nombre || "",
          descripcion: row.descripcion || "", });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.nombre.trim()) { toast.error('El nombre es obligatorio'); return; }
    setSaving(true);
    const payload = { nombre: form.nombre.trim(), descripcion: form.descripcion.trim() || null };
    let error;
    if (editing) ({ error } = await supabase.from('categorias').update(payload).eq('id', editing.id));
    else ({ error } = await supabase.from('categorias').insert(payload));
    setSaving(false);
    if (error) { toast.error('Error al guardar'); return; }
    toast.success(editing ? 'Categoría actualizada' : 'Categoría creada');
    setModalOpen(false);
    fetchData();
  };

  const handleDeleteClick = async (row) => {
    const { count } = await supabase
      .from('productos')
      .select('id', { count: 'exact', head: true })
      .eq('categoria_id', row.id);
    setProductCount(count || 0);
    setDeleteTarget(row);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    if (productCount > 0) {
      toast.error(`No se puede eliminar: ${productCount} producto(s) usan esta categoría`);
      setDeleteTarget(null);
      return;
    }
    setDeleteLoading(true);
    const { error } = await supabase.from('categorias').delete().eq('id', deleteTarget.id);
    setDeleteLoading(false);
    if (error) { toast.error('Error al eliminar'); return; }
    toast.success('Categoría eliminada');
    setDeleteTarget(null);
    fetchData();
  };

  const columns = [
    {
      key: 'nombre',
      label: 'Nombre',
      sortable: true,
      render: (row) => <span className="font-medium text-gray-900">{row.nombre}</span>,
    },
    {
      key: 'descripcion',
      label: 'Descripción',
      render: (row) => row.descripcion || <span className="text-gray-400">—</span>,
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
        title="Categorías"
        subtitle="Clasificación de los productos del taller"
        onAdd={openCreate}
        addLabel="Nueva categoría"
      />

      <div className="mb-5 max-w-md">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar categoría..." />
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        emptyTitle="Sin categorías"
        emptyMessage="No se encontraron categorías. Crea una nueva con el botón 'Nueva categoría'."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar categoría' : 'Nueva categoría'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nombre *"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            placeholder="Nombre de la categoría"
            autoFocus
          />
          <Input
            label="Descripción"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            placeholder="Descripción opcional"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={saving}>{editing ? 'Guardar cambios' : 'Crear categoría'}</Button>
          </div>
        </form>
      </Modal>

      <CrudDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Eliminar categoría"
        message={
          productCount > 0
            ? `No se puede eliminar "${deleteTarget?.nombre}" porque ${productCount} producto(s) la están usando. Reasigna los productos primero.`
            : `¿Seguro que deseas eliminar la categoría "${deleteTarget?.nombre}"? Esta acción no se puede deshacer.`
        }
        confirmText={productCount > 0 ? 'Entendido' : 'Eliminar'}
        variant={productCount > 0 ? 'primary' : 'danger'}
      />
    </div>
  );
}
