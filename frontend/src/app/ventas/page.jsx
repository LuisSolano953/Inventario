"use client";

import { useEffect, useState, useMemo } from "react";
import { Plus, Trash2, FileText } from "lucide-react";

import { api } from "@/lib/api";

import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import SearchBar from "@/components/ui/SearchBar";

import { useToast } from "@/components/ui/Toats";

const formatCurrency = (n) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(n || 0);

export default function VentasPage() {
  const toast = useToast();

  const [productos, setProductos] = useState([]);

  const [loading, setLoading] = useState(true);

  const [cliente, setCliente] = useState("");

  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);

  const [observacion, setObservacion] = useState("");

  const [items, setItems] = useState([]);

  const [totalGeneral, setTotalGeneral] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);

  const [busqueda, setBusqueda] = useState("");

  const [saving, setSaving] = useState(false);

const cargarProductos = async () => {
  try {
    setLoading(true);

    const response = await api.get("/productos");

    console.log("RESPUESTA PRODUCTOS:", response);

    setProductos(Array.isArray(response) ? response : []);

  } catch (error) {
    console.error(error);

    toast.error("Error cargando productos");

  } finally {
    setLoading(false);
  }
};


useEffect(() => {
  cargarProductos();
}, []);




const productosDisponibles = useMemo(() => {

  return (productos || []).filter((p) => {

    const texto = busqueda.toLowerCase();

    return (
      p.nombre?.toLowerCase().includes(texto) ||
      p.codigo?.toLowerCase().includes(texto)
    );

  });

}, [productos, busqueda]);
  const agregarProducto = (producto) => {
    const existe = items.find((item) => item.producto_id === producto.id);

    if (existe) {
      toast.error("El producto ya está agregado");

      return;
    }

    if (Number(producto.stock) <= 0) {
      toast.error("El producto no tiene stock disponible");

      return;
    }

    setItems([
      ...items,

      {
        producto_id: producto.id,

        codigo: producto.codigo,

        nombre: producto.nombre,

        stock_actual: Number(producto.stock || 0),

        cantidad: 1,

        precio_venta: Number(producto.precio_venta || 0),
      },
    ]);

    setModalOpen(false);

    setBusqueda("");

    toast.success(`${producto.nombre} agregado`);
  };

  const actualizarItem = (id, campo, valor) => {
    setItems(
      items.map((item) => {
        if (item.producto_id === id) {
          return {
            ...item,

            [campo]: valor,
          };
        }

        return item;
      }),
    );
  };

  const eliminarProducto = (id) => {
    setItems(items.filter((item) => item.producto_id !== id));
  };

  const guardarVenta = async () => {
    if (!cliente.trim()) {
  toast.error("Ingrese el nombre del cliente");

  return;
}

    if (items.length === 0) {
      toast.error("Agregue productos");

      return;
    }

    for (const item of items) {
      if (item.cantidad <= 0) {
        toast.error(`Cantidad inválida ${item.nombre}`);

        return;
      }

      if (Number(item.cantidad) > Number(item.stock_actual)) {
        toast.error(`No hay suficiente stock de ${item.nombre}`);

        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
  cliente: cliente.trim(),

  fecha,

  observacion,

  productos: items.map((item) => ({
    id: item.producto_id,

    cantidad: Number(item.cantidad),

    precio: Number(item.precio_venta),
  })),
};

      await api.post("/ventas", payload);

      toast.success("Venta registrada correctamente");

      setCliente("");

      setObservacion("");

      setItems([]);

      cargarProductos();
    } catch (error) {
      toast.error(error.message || "Error registrando venta");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ventas"
        subtitle="Registrar ventas y disminuir inventario"
      />

      <div
        className="
bg-white
rounded-xl
border
border-slate-200
p-6
shadow-sm
space-y-4
"
      >
        <div
          className="
flex
items-center
gap-2
pb-3
border-b
"
        >
          <FileText className="w-5 h-5 text-blue-600" />

          <h2 className="font-bold text-lg">Información de venta</h2>
        </div>

        <div
          className="
grid
grid-cols-1
md:grid-cols-3
gap-6
"
        >
         <Input
  label="Cliente *"
  placeholder="Nombre del cliente"
  value={cliente}
  onChange={(e) => setCliente(e.target.value)}
/>

          <Input
            label="Fecha"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
          />

          <Input
            label="Observación"
            placeholder="Ej: Venta mostrador"
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
          />
        </div>
      </div>

      <div
        className="
bg-white
rounded-xl
border
shadow-sm
overflow-hidden
"
      >
        <div
          className="
p-6
flex
justify-between
bg-slate-50
"
        >
          <h3 className="font-bold">Productos vendidos</h3>

          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Agregar producto
          </Button>
        </div>

        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4 text-left">Producto</th>

              <th>Stock</th>

              <th>Cantidad</th>

              <th>Precio</th>

              <th>Subtotal</th>

              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-400">
                  No hay productos agregados
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.producto_id}>
                  <td className="p-4">
                    <b>{item.nombre}</b>

                    <div className="text-xs text-slate-400">{item.codigo}</div>
                  </td>

                  <td>{item.stock_actual}</td>

                  <td>
                    <Input
                      type="number"
                      value={item.cantidad}
                      onChange={(e) =>
                        actualizarItem(
                          item.producto_id,
                          "cantidad",
                          Number(e.target.value),
                        )
                      }
                    />
                  </td>

                  <td>
                    <Input
                      type="number"
                      value={item.precio_venta}
                      onChange={(e) =>
                        actualizarItem(
                          item.producto_id,
                          "precio_venta",
                          Number(e.target.value),
                        )
                      }
                    />
                  </td>

                  <td>{formatCurrency(item.cantidad * item.precio_venta)}</td>

                  <td>
                    <button onClick={() => eliminarProducto(item.producto_id)}>
                      <Trash2 className="text-red-500" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div
          className="
p-6
flex
justify-between
items-center
bg-slate-50
"
        >
          <div>
            Total venta
            <h2 className="text-2xl font-black">
              {formatCurrency(totalGeneral)}
            </h2>
          </div>

          <Button loading={saving} onClick={guardarVenta}>
            Guardar Venta
          </Button>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Seleccionar producto"
      >
        <SearchBar
          value={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar producto"
        />

        <div
          className="
mt-4
max-h-80
overflow-y-auto
"
        >
          {productosDisponibles.map((p) => (
            <div
              key={p.id}
              className="
p-3
border-b
cursor-pointer
hover:bg-slate-50
"
              onClick={() => agregarProducto(p)}
            >
              <b>{p.nombre}</b>

              <div className="text-xs text-slate-500">
                Stock: {p.stock}
                <br />
                Venta:
                {formatCurrency(p.precio_venta)}
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
