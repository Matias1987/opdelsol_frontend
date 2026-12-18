import CuentasBancariasPage from "@/components/admin/cuentasBancarias";
import LayoutCustom1 from "@/components/layout/custom/layout_custom1";
import fetchConRetryYTimeout from "@/src/helpers/get_helper";
import { get } from "@/src/urls";
import { useEffect, useState } from "react";

export default function cuentas_bancarias() {
  const [bancos, setBancos] = useState([]);
  const [tiposCuenta, setTiposCuenta] = useState([]);
  const [monedas, setMonedas] = useState([]);

  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);

    const bancosResponse = await fetchConRetryYTimeout(get.lista_bancos);
    //alert(JSON.stringify(bancosResponse));
    const tiposCuentaResponse = await fetchConRetryYTimeout(
      get.obtener_tipos_cuentas,
    );
    //alert(JSON.stringify(tiposCuentaResponse));
    const monedasResponse = await fetchConRetryYTimeout(get.monedas);
    //alert(JSON.stringify(monedasResponse));

    setBancos(
      bancosResponse.data.map((b) => ({
        fk_banco: b.idbanco,
        nombre: b.nombre,
        label: b.nombre,
        value: b.idbanco,
      })),
    );

    setMonedas(
      monedasResponse.data.map((m) => ({
        label: m,
        balue: m,
      })),
    );

    setTiposCuenta(
      tiposCuentaResponse.data.map((tc) => ({
        label: tc.nombre,
        value: tc.nombre,
      })),
    );

    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  return loading ? (
    <></>
  ) : (
    <CuentasBancariasPage
      bancosOptions={bancos}
      monedasOptions={monedas}
      tiposCuentaOptions={tiposCuenta}
    />
  );
}

cuentas_bancarias.PageLayout = LayoutCustom1;
