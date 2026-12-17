import EgresosView from "@/components/admin/egresos/dashboardEgresos";
import LayoutCustom1 from "@/components/layout/custom/layout_custom1";

export default function egresos(){
    return <>
    <EgresosView />
    </>
}

egresos.PageLayout = LayoutCustom1;