import MyLayout from "@/components/layout/layout";
import LayoutVentas from "@/components/layout/layout_caja";
import MovimientosStockPanel from "@/components/movimientos_stock/MovimientoStockPanel";
import globals from "@/src/globals";

const index = () => {
    return (
        <div>
            <MovimientosStockPanel />
        </div>
    );
}

index.PageLayout = globals.esUsuarioDeposito() ? MyLayout : LayoutVentas;