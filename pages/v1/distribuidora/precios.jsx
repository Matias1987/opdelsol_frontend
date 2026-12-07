import DashboardCajaV2 from "@/components/forms/caja/caja_dashboard";
import LayoutDistribuidora from "@/components/layout/layout_distribuidora";
import ListaPreciosMayorista from "@/components/lista_precios/listaPreciosMayorista";

export default function caja(){
    return <ListaPreciosMayorista />
}

caja.PageLayout = LayoutDistribuidora;