'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import ReportCard from '@/components/reportes/ReportCard';
import DateFilter from '@/components/reportes/DateFilter';
import SalesChart from '@/components/reportes/SalesChart';
import ExportPDF from '@/components/reportes/ExportPDF';
import { BarChart3 } from 'lucide-react';

const money = (valor) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(valor || 0);
};

export default function ReportesPage() {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [initialReportGenerated, setInitialReportGenerated] = useState(false);

  const [reporte, setReporte] = useState({
    ventas: 0,
    ganancia: 0,
    productos: 0,
    cantidadVentas: 0,
    grafica: [],
    topProductos: [],
    detallesVentas: [] // Array con detalles de cada venta
  });

  // Cargar datos iniciales
  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  // Auto-generar reporte cuando los datos se carguen
  useEffect(() => {
    if (!isLoadingData && ventas.length > 0 && !initialReportGenerated) {
      generarReporte();
      setInitialReportGenerated(true);
    }
  }, [isLoadingData, initialReportGenerated]);

  // Auto-generar reporte cuando cambien los filtros de fecha
  useEffect(() => {
    if (!isLoadingData && ventas.length > 0 && initialReportGenerated) {
      generarReporte();
    }
  }, [desde, hasta]);

  const cargarDatosIniciales = async () => {
    try {
      setIsLoadingData(true);

      const ventasData = await api.get('/ventas');
        console.log("VENTAS API:", ventasData);
      const productosData = await api.get('/productos');

      setVentas(Array.isArray(ventasData) ? ventasData : []);
      setProductos(Array.isArray(productosData) ? productosData : []);

      console.log('[v0] Datos cargados:', { ventasData, productosData });
    } catch (error) {
      console.error('[v0] Error cargando datos iniciales:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Generar reporte filtrado
  const generarReporte = async () => {
    console.log('[v0] Iniciando generación de reporte con filtros:', { desde, hasta });
    console.log("VENTAS STATE:", ventas);
    try {
      setIsLoading(true);

      let ventasFiltradas = [...ventas];

      // Aplicar filtros de fecha
      if (desde) {
        ventasFiltradas = ventasFiltradas.filter(
          (v) => new Date(v.fecha) >= new Date(desde)
        );
      }

      if (hasta) {
        ventasFiltradas = ventasFiltradas.filter(
          (v) => new Date(v.fecha) <= new Date(hasta)
        );
      }

      console.log('[v0] Ventas filtradas:', ventasFiltradas.length);

      let totalVentas = 0;
      let ganancia = 0;
      let totalProductos = 0;
      let productosVendidos = {};
      let detallesVentasCompletos = []; // Guardar detalles completos de cada venta
      console.log("Ventas filtradas:", ventasFiltradas);
      // Obtener detalles de todas las ventas en paralelo
      const detallesPromesas = ventasFiltradas.map((venta) =>
        api.get(`/ventas/${venta.id}/detalles`).catch((error) => {
          console.error(`[v0] Error obteniendo detalles de venta ${venta.id}:`, error);
          return [];
        })
      );

      const detallesArray = await Promise.all(detallesPromesas);

      // Procesar todos los detalles
      detallesArray.forEach((detallesVenta, index) => {
        if (Array.isArray(detallesVenta) && detallesVenta.length > 0) {
          const venta = ventasFiltradas[index];
          totalVentas += Number(venta.total || 0);

          // Guardar venta completa con sus detalles
          let ventaGanancia = 0;
          const productosEnVenta = [];

          detallesVenta.forEach((det) => {
            const producto = productos.find((p) => p.id === det.producto_id);

            if (producto) {
              const cantidad = Number(det.cantidad);
              totalProductos += cantidad;

              const gananciaProducto = (Number(producto.precio_venta) - Number(producto.precio_compra)) * cantidad;
              ventaGanancia += gananciaProducto;
              ganancia += gananciaProducto;

              productosEnVenta.push({
                nombre: producto.nombre,
                cantidad,
                precioVenta: Number(producto.precio_venta),
                precioCompra: Number(producto.precio_compra),
                subtotal: Number(producto.precio_venta) * cantidad,
                ganancia: gananciaProducto
              });

              if (!productosVendidos[producto.nombre]) {
                productosVendidos[producto.nombre] = 0;
              }

              productosVendidos[producto.nombre] += cantidad;
            }
          });

          // Agregar venta completa a detalles
          detallesVentasCompletos.push({
            id: venta.id,
            fecha: venta.fecha,
            total: Number(venta.total),
            ganancia: ventaGanancia,
            productos: productosEnVenta,
            cantidadProductos: productosEnVenta.reduce((sum, p) => sum + p.cantidad, 0)
          });
        }
      });

      // Calcular top productos
      const topProductos = Object.entries(productosVendidos)
        .map(([nombre, cantidad]) => ({
          nombre,
          cantidad
        }))
        .sort((a, b) => b.cantidad - a.cantidad)
        .slice(0, 5);

      // Preparar datos para gráfica (mantener fecha original para ExportPDF)
      const graficaData = ventasFiltradas.map((v) => ({
        fecha: v.fecha, // Mantener fecha original (2025-01-01)
        fechaFormato: new Date(v.fecha).toLocaleDateString('es-CO'), // Para mostrar en gráfico
        total: Number(v.total)
      }));

      console.log('[v0] Reporte generado:', {
        totalVentas,
        ganancia,
        totalProductos,
        cantidadVentas: ventasFiltradas.length,
        topProductosCount: topProductos.length,
        graficaLength: graficaData.length
      });

      setReporte({
        ventas: totalVentas,
        ganancia,
        productos: totalProductos,
        cantidadVentas: ventasFiltradas.length,
        topProductos,
        grafica: graficaData,
        detallesVentas: detallesVentasCompletos
      });
    } catch (error) {
      console.error('[v0] Error generando reporte:', error);
      alert('Error al generar el reporte');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-100 rounded-lg">
            <BarChart3 className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900">Reportes de Ventas</h1>
        </div>
        <p className="text-slate-600 text-lg">
          Analiza el rendimiento de tu negocio en tiempo real
        </p>
      </div>

      {/* Contenedor principal */}
      <div className="space-y-6">
        {/* Filtro de fechas */}
        <DateFilter
          desde={desde}
          hasta={hasta}
          setDesde={setDesde}
          setHasta={setHasta}
        />

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ReportCard
            title="Ventas Totales"
            value={money(reporte.ventas)}
            icon="💰"
          />
          <ReportCard
            title="Ganancia Neta"
            value={money(reporte.ganancia)}
            icon="📈"
          />
          <ReportCard
            title="Productos Vendidos"
            value={reporte.productos.toLocaleString('es-CO')}
            icon="📦"
          />
          <ReportCard
            title="Cantidad de Ventas"
            value={reporte.cantidadVentas.toLocaleString('es-CO')}
            icon="🧾"
          />
        </div>

        {/* Gráfica */}
        <div>
          <SalesChart
            data={reporte.grafica}
            isLoading={isLoading || isLoadingData}
          />
        </div>

        {/* Botón descargar PDF */}
        <div className="flex justify-end">
          <ExportPDF
            reporte={reporte}
            detallesVentas={reporte.detallesVentas || []}
            dateRange={{ desde, hasta }}
          />
        </div>
      </div>
    </div>
  );
}
