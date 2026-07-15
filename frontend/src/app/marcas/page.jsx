// src/app/marcas/page.jsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "../../components/ui/Toats.jsx";
import PageHeader from "../../components/ui/PageHeader.jsx";
import SearchBar from "../../components/ui/SearchBar.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Input from "../../components/ui/Input.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import DataTable from "../../components/ui/DataTable.jsx";

const emptyForm = { nombre: "", descripcion: "" };

export default function MarcasPage() {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [productCount, setProductCount] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get("/marcas");
      const filtered = result.filter(item => !search || (item.nombre && item.nombre.toLowerCase().includes(search.toLowerCase())));
      filtered.sort((a, b) => a.nombre?.localeCompare(b.nombre));
      setData(filtered);
    } catch (err) {
      toast.error(err.message || "Error al cargar marcas");
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = row => {
    setEditing(row);
    setForm({ nombre: row.nombre ?? "", descripcion: row.descripcion ?? "" });
    setModalOpen(true);
  };

  const handleSave = async e => {
    e?.preventDefault();

    if (!form.nombre.trim()) {
        toast.error("El nombre es obligatorio");
        return;
    }


    // Normalizar nombre de marca
    const nombreMarca = form.nombre
        .trim()
        .toUpperCase();



    // Validar duplicados
    const existe = data.some(
        marca =>
            marca.nombre.toUpperCase() === nombreMarca &&
            marca.id !== editing?.id
    );


    if (existe) {
        toast.error(`La marca "${nombreMarca}" ya existe`);
        return;
    }



    setSaving(true);


    const payload = {
        nombre: nombreMarca,
        descripcion: form.descripcion.trim() || null
    };


    try {


        if (editing) {

            await api.put(
                `/marcas/${editing.id}`,
                payload
            );


        } else {


            await api.post(
                "/marcas",
                payload
            );


        }


        toast.success(
            editing 
            ? "Marca actualizada"
            : "Marca creada"
        );


        setModalOpen(false);

        setForm(emptyForm);

        fetchData();



    } catch (err) {


        toast.error(
            err.message || "Error al guardar"
        );


    } finally {

        setSaving(false);

    }

};

  const handleDeleteClick = async row => {
    try {
      const products = await api.get("/productos", { marca_id: row.id });
      setProductCount(Array.isArray(products) ? products.length : 0);
    } catch (_) {
      setProductCount(0);
    }
    setDeleteTarget(row);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    if (productCount > 0) {
      toast.error(`No se puede eliminar: ${productCount} producto(s) usan esta marca`);
      setDeleteTarget(null);
      return;
    }
    setDeleteLoading(true);
    try {
      await api.delete(`/marcas/${deleteTarget.id}`);
      toast.success("Marca eliminada");
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.message || "Error al eliminar");
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns = [
    {
      key: "nombre",
      label: "Nombre",
      sortable: true,
      render: row => <span className="font-medium text-gray-900">{row.nombre}</span>
    },
    {
      key: "descripcion",
      label: "Descripción",
      render: row => row.descripcion || <span className="text-gray-400">—</span>
    },
    {
      key: "actions",
      label: "",
      render: row => (
        <div className="flex gap-1 justify-end">
          <button onClick={e => { e.stopPropagation(); openEdit(row); }} className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors">
            <Pencil className="w-4 h-4" />
          </button>
          <button onClick={e => { e.stopPropagation(); handleDeleteClick(row); }} className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div>
      <PageHeader title="Marcas" subtitle="Marcas de repuestos utilizadas en el taller" onAdd={openCreate} addLabel="Nueva marca" />
      <div className="mb-5 max-w-md">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar marca..." />
      </div>
      <DataTable columns={columns} data={data} loading={loading} emptyTitle="Sin marcas" emptyMessage="No se encontraron marcas. Crea una nueva con el botón 'Nueva marca'." />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Editar marca" : "Nueva marca"}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Nombre *" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Nombre de la marca" autoFocus />
          <Input label="Descripción" value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} placeholder="Descripción opcional" />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={saving}>{editing ? "Guardar cambios" : "Crear marca"}</Button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Eliminar marca"
        message={productCount > 0 ? `No se puede eliminar "${deleteTarget?.nombre}" porque ${productCount} producto(s) la están usando. Reasigna los productos primero.` : `¿Seguro que deseas eliminar la marca "${deleteTarget?.nombre}"? Esta acción no se puede deshacer.`}
        confirmText={productCount > 0 ? "Entendido" : "Eliminar"}
        variant={productCount > 0 ? "primary" : "danger"}
      />
    </div>
  );
}
