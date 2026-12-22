import MyLayout from "@/components/layout/layout";
import LayoutVentas from "@/components/layout/layout_caja";
import MovimientosStockPanel from "@/components/movimientos_stock/MovimientoStockPanel";
import globals from "@/src/globals";
import { get } from "@/src/urls";
import { useEffect, useState } from "react";

export default function index() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 50,
    total: 0,
  });
  const buscar = async (
    filtros,
    page = pagination.current,
    pageSize = pagination.pageSize,
  ) => {
    try {
      setLoading(true);

      const params = { page, pageSize };

      if (filtros.fechas?.length === 2) {
        params.fechaDesde = filtros.fechas[0].format("YYYY-MM-DD");

        params.fechaHasta = filtros.fechas[1].format("YYYY-MM-DD");
      }

      if (filtros.sucursalId) {
        params.sucursalId = filtros.sucursalId;
      }

      if (filtros.productoId) {
        params.productoId = filtros.productoId;
      }

      if (filtros.usuarioId) {
        params.usuarioId = filtros.usuarioId;
      }

      if (filtros.tipo) {
        params.tipo = filtros.tipo;
      }

      if (filtros.referenciaId) {
        params.referenciaId = filtros.referenciaId;
      }

      if (filtros.referenciaTabla) {
        params.referenciaTabla = filtros.referenciaTabla;
      }
      const url = `${get.lista_movimiento_stock}?${new URLSearchParams(params)}`;

      //alert(url);

      const response = await fetch(url);

      // alert(`status: ${response.status}`);
      // alert(`ok: ${response.ok}`);

      if (!response.ok) {
        throw new Error("Error al obtener movimientos");
      }

      const _data = await response.json();

      //alert(`${JSON.stringify(_data)}`);

      /**
       * {
  "ok": true,
  "movimientos": {
    "total": 21,
    "page": 1,
    "pageSize": 50,
    "rows": [
      {
        "idmovimiento": 42,
        "fecha": "2026-12-07T15:42:10.000Z",
        "codigo_idcodigo": 3362,
        "sucursal_idsucursal": 6,
        "usuario_idusuario": 5,
        "tipo": "VENTA",
        "cantidad": "-2.00",
        "stock_anterior": "99913.00",
        "stock_nuevo": "99911.00",
        "referencia_tabla": "venta",
        "referencia_id": 91322,
        "observaciones": null,
        "producto": "ESF -0.50 CIL 0.00ORGANICO BLANCO STOCK",
        "sucursal": "ALBERDI",
        "usuario": "ventas"
      },
      
    ]
  }
}
       */

      setData(_data.movimientos.rows);
      setPagination({
        current: _data.movimientos.page,
        pageSize: _data.movimientos.pageSize,
        total: _data.movimientos.total,
      });
    } catch (error) {
      console.error(error);

      message.error("Error al cargar movimientos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buscar({
      fechas: null,
      sucursalId: undefined,
      productoId: undefined,
      usuarioId: undefined,
      tipo: undefined,
      referenciaId: undefined,
      referenciaTabla: undefined,
    });
  }, []);

  return (
    <div>
      <MovimientosStockPanel
        onBuscar={async (filtros) => {
          await buscar(filtros);
        }}
        data={data}
        loading={loading}
        pagination={pagination}
        onRecargar={async (filtros) => {
          await buscar(filtros);
        }}
      />
    </div>
  );
}

index.PageLayout = globals.esUsuarioDeposito() ? MyLayout : LayoutVentas;
