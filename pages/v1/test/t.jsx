import AcreditacionesPage from "@/components/admin/acreditaciones/AcreditacionesPage";
import AnalisisAcreditacionesPage from "@/components/admin/acreditaciones/AnalisisAcreditacionesPage";
import EgresosView from "@/components/admin/egresos/dashboardEgresos";
import FondosFijosDashboard from "@/components/fondo_fijo/fondosFijosDashboard";
import Transferencia from "@/components/caja_master/transferencia";
import InventarioControl from "@/components/control_inventario/dashboard";
import VentasKanban from "@/components/kanban_ventas/VentasKanban";
import LayoutCustom1 from "@/components/layout/custom/layout_custom1";
import LayoutAdmin from "@/components/layout/layout_admin";
import { get, post } from "@/src/urls";
import { Tabs, Typography } from "antd";

export default function test() {
  return (
    <div>
      {/*<AnalisisAcreditacionesPage
        endpointTarjetas={get.lista_tarjetas}
        endpointImportacion={post.insert.agregar_acreditacion_lote}
        idTarjetaDefault={14}
        modoPrueba={false}
      />*/}

      <FondosFijosDashboard />

    </div>
  );
}

test.PageLayout = LayoutCustom1;
