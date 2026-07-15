"use client";

import { useEffect, useState, useMemo } from "react";
import { Search, Eye, Trash2, Download } from "lucide-react";
import { api } from "@/lib/api";
import PageHeader from "@/components/ui/PageHeader";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";

import { useToast } from "@/components/ui/Toats";

const formatCurrency = (n) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(Number(n || 0));

export default function HistorialVentasPage() {
  const toast = useToast();

  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("todas");
  const [detalle, setDetalle] = useState([]);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
  const [modal, setModal] = useState(false);
const [paginaActual, setPaginaActual] = useState(1);
const ventasPorPagina = 10;
  const cargarVentas = async () => {
    try {
      setLoading(true);
      const data = await api.get("/ventas");
      console.log("VENTAS BACKEND:", data);
      setVentas(Array.isArray(data) ? data : data?.ventas || []);
    } catch (error) {
      console.error(error);
      toast.error("Error cargando ventas");
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
      cargarVentas();
    }, []);
  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, filtro]);
  const ventasFiltradas = useMemo(() => {
    let resultado = [...ventas];

    if (busqueda.trim()) {
      const texto = busqueda.toLowerCase();
      resultado = resultado.filter(
        (v) =>
          v.numero?.toLowerCase().includes(texto) ||
          v.cliente?.toLowerCase().includes(texto),
      );
    }

    const hoy = new Date();

    if (filtro === "hoy") {
      resultado = resultado.filter((v) => {
        const fecha = new Date(v.fecha);
        return fecha.toDateString() === hoy.toDateString();
      });
    }

    if (filtro === "ayer") {
      const ayer = new Date();
      ayer.setDate(hoy.getDate() - 1);
      resultado = resultado.filter((v) => {
        const fecha = new Date(v.fecha);
        return fecha.toDateString() === ayer.toDateString();
      });
    }

    if (filtro === "mes") {
      resultado = resultado.filter((v) => {
        const fecha = new Date(v.fecha);
        return (
          fecha.getMonth() === hoy.getMonth() &&
          fecha.getFullYear() === hoy.getFullYear()
        );
      });
    }

    return resultado;
  }, [ventas, busqueda, filtro]);
      const totalPaginas = Math.ceil(ventasFiltradas.length / ventasPorPagina);

    const indiceInicial = (paginaActual - 1) * ventasPorPagina;
    const indiceFinal = indiceInicial + ventasPorPagina;

    const ventasPaginadas = ventasFiltradas.slice(
      indiceInicial,
      indiceFinal
    );

  const verDetalle = async (venta) => {
    try {
      const data = await api.get(`/ventas/${venta.id}/detalles`);
      setDetalle(Array.isArray(data) ? data : []);
      setVentaSeleccionada(venta);
      setModal(true);
    } catch (error) {
      console.error(error);
      toast.error("Error cargando detalle");
    }
  };

  const eliminarVenta = async (id) => {
    if (!confirm("¿Eliminar esta venta? El stock será devuelto.")) return;

    try {
      await api.delete(`/ventas/${id}`);
      toast.success("Venta eliminada");
      cargarVentas();
    } catch (error) {
      console.error(error);
      toast.error("Error eliminando venta");
    }
  };

  const totalVentas = ventasFiltradas.reduce(
    (sum, v) => sum + Number(v.total || 0),
    0,
  );

  return (
    <div className="space-y-6">
      

      <div className="bg-white rounded-xl border p-6">
        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm">Buscar</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4" />
              <Input
                className="pl-10"
                placeholder="Número o cliente"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-sm">Filtro</label>
            <select
              className="w-full border rounded-lg p-2"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            >
              <option value="todas">Todas</option>
              <option value="hoy">Hoy</option>
              <option value="ayer">Ayer</option>
              <option value="mes">Este mes</option>
            </select>
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <p>Total vendido</p>
            <h2 className="font-black text-xl">{formatCurrency(totalVentas)}</h2>
          </div>

          <div className="bg-slate-50 rounded-lg p-4">
            <p>Cantidad ventas</p>
            <h2 className="font-black text-xl">{ventasFiltradas.length}</h2>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4 text-left">Número</th>
              <th>Cliente</th>
              <th>Fecha</th>
              <th>Productos</th>
              <th>Total</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="p-8 text-center">
                  Cargando...
                </td>
              </tr>
            ) : ventasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-8 text-center text-slate-400">
                  No hay ventas
                </td>
              </tr>
            ) : (
             ventasPaginadas.map((v) => (
                <tr key={v.id} className="border-t">
                  <td className="p-4 font-bold">{v.numero}</td>
                  <td>{v.cliente || "Sin cliente"}</td>
                  <td>
                    {v.fecha ? new Date(v.fecha).toLocaleDateString() : "-"}
                  </td>
                  <td>{v.cantidad_productos || 0}</td>
                  <td className="font-bold">{formatCurrency(v.total)}</td>
                  <td>
                    <div className="flex gap-3">
                      <button onClick={() => verDetalle(v)}>
                        <Eye className="text-blue-600" />
                      </button>
                      <button onClick={() => eliminarVenta(v.id)}>
                        <Trash2 className="text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between p-4 border-t">
  <span className="text-sm text-slate-600">
    Mostrando {indiceInicial + 1} -{" "}
    {Math.min(indiceFinal, ventasFiltradas.length)} de{" "}
    {ventasFiltradas.length} ventas
  </span>

  <div className="flex gap-2">
    <button
      onClick={() => setPaginaActual((p) => p - 1)}
      disabled={paginaActual === 1}
      className="px-3 py-2 rounded border disabled:opacity-50"
    >
      Anterior
    </button>

    {Array.from({ length: totalPaginas }, (_, i) => (
      <button
        key={i}
        onClick={() => setPaginaActual(i + 1)}
        className={`px-3 py-2 rounded border ${
          paginaActual === i + 1
            ? "bg-blue-600 text-white"
            : "bg-white"
        }`}
      >
        {i + 1}
      </button>
    ))}

    <button
      onClick={() => setPaginaActual((p) => p + 1)}
      disabled={paginaActual === totalPaginas}
      className="px-3 py-2 rounded border disabled:opacity-50"
    >
      Siguiente
    </button>
  </div>
</div>
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={`Detalle ${ventaSeleccionada?.numero || ""}`}
      >
        <div className="space-y-4">
          {detalle.map((d) => (
            <div
              key={d.id}
              className="border rounded-lg p-3 flex justify-between"
            >
              <div>
                <b>{d.nombre}</b>
                <p className="text-xs text-slate-500">Código: {d.codigo}</p>
              </div>
              <div>
                Cantidad: {d.cantidad}
                <br />
                {formatCurrency(d.precio_venta)}
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
