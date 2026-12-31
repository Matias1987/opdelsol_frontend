import DashboardGastosSucursal from "@/components/gastos/dashboardSucursal";
import LayoutVentasV2 from "@/components/layout/layout_ventas_v2";
import globals from "@/src/globals";


export default function ListaGastos() {
  return <DashboardGastosSucursal idsucursal={globals.obtenerSucursal()} usarFFParaGastos={globals.usarFFParaGastos()} />
}

ListaGastos.PageLayout = LayoutVentasV2;
