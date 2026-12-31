import fetchConRetryYTimeout from "@/src/helpers/get_helper";
import { post_method } from "@/src/helpers/post_helper";
import { get, post } from "@/src/urls";
const ffApi = {

    obtenerSucursales: () => fetchConRetryYTimeout(get.sucursales),

  agregarFondoFijo: (data, callback) =>{
    post_method(post.insert.fondo_fijo, data,(response)=>{
        callback();
    })
  },

  obtenerFondosFijos: async () =>{
  //  alert(`${get.obtener_fondos_fijos}0`)
    const resp = await fetch(
      `${get.obtener_fondos_fijos}0`
    )
    const _r = await resp.json()
    //alert(JSON.stringify(_r))
    return _r.map(ff=>({
        nombre: ff.nombre,
        id: ff.idcaja,
        saldo: ff.saldo,
        saldoMinimo: ff.saldo_minimo,
        estado: ff.estado,
        montoInicial: 0, 
        idsucursal: ff.idsucursal,
    }))

},
  obtenerMovimientosSucursal: async (params, signal) =>
    await fetch(
      `${get.get_operaciones_fondo_fijo}?${params.toString()}`,
      signal,
    ),

  obtenerUltimosMovimientos:  async() => {},
};

export default ffApi;