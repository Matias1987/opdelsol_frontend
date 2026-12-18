import ListaBancos from "@/components/admin/ListaBancos";
import LayoutCustom1 from "@/components/layout/custom/layout_custom1";

export default function bancos(){
    return <>
       <ListaBancos />
    </>
}

bancos.PageLayout = LayoutCustom1;  