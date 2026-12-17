import AcreditacionesPage from "@/components/admin/acreditaciones/AcreditacionesPage";
import EgresosView from "@/components/admin/egresos/dashboardEgresos";
import VentasKanban from "@/components/kanban_ventas/VentasKanban";
import LayoutCustom1 from "@/components/layout/custom/layout_custom1";
import LayoutAdmin from "@/components/layout/layout_admin";
import { Tabs, Typography } from "antd";

export default function test() {
  return (
    <div>
      <Tabs
        defaultActiveKey="2"
        onChange={(_) => {}}
        items={[
          {
            key: "1",
            label: "Acreditaciones",
            children: <AcreditacionesPage />,
          },
          {
            key: "2",
            label: "Egresos",
            children: <EgresosView />,
          },
        ]}
      />
    </div>
  );
}

test.PageLayout = LayoutCustom1;
