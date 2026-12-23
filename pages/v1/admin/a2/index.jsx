import KPIDashboardFinanciero from "@/components/admin/dashboard_components/KPIDashboardFinanciero";
import LayoutCustom1 from "@/components/layout/custom/layout_custom1";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { get } from "@/src/urls";
import { DatePicker, message, Spin } from "antd";

export default function index() {
  const [mes, setMes] = useState(dayjs());

  const [loading, setLoading] = useState(false);

  const [resumen, setResumen] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const cargarResumen = async () => {
      setLoading(true);
      setResumen(null);

      try {
        const mesSeleccionado = mes.format("YYYY-MM");

        const response = await fetch(
          `${get.dashboard_admin}?mes=${mesSeleccionado}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Error al cargar el resumen");
        }

        const datos = await response.json();

        if (!controller.signal.aborted) {
          setResumen(datos.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          message.error("No se pudo cargar el resumen financiero");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    cargarResumen();

    return () => controller.abort();
  }, [mes]);

  return (
    <>
      <div>
        <DatePicker
          picker="month"
          value={mes}
          onChange={(value) => {
            if (value) setMes(value);
          }}
          format="MMMM YYYY"
          style={{ marginBottom: 24 }}
        />
      </div>
      <Spin spinning={loading}>
        {resumen && <KPIDashboardFinanciero resumen={resumen} />}
      </Spin>
    </>
  );
}

index.PageLayout = LayoutCustom1;
