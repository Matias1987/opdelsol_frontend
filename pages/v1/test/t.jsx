
import AcreditacionesPage from "@/components/admin/acreditaciones/AcreditacionesPage";
import EgresosView from "@/components/admin/egresos/dashboardEgresos";
import LayoutAdmin from "@/components/layout/layout_admin";


export default function test() {

 
  return (
    <div>
      <AcreditacionesPage />
      <EgresosView />
    </div>
  );
}

test.PageLayout = LayoutAdmin;
