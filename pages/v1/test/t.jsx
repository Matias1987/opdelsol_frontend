
import AcreditacionesPage from "@/components/admin/acreditaciones/AcreditacionesPage";
import EgresosView from "@/components/admin/egresos/dashboardEgresos";
import VentasKanban from "@/components/kanban_ventas/VentasKanban";
import LayoutAdmin from "@/components/layout/layout_admin";
import { Typography } from "antd";


export default function test() {

 
  return (
    <div>

      <AcreditacionesPage />
      <EgresosView />
    </div>
  );
}

test.PageLayout = LayoutAdmin;
