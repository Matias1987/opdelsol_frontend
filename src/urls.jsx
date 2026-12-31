const { local_base_url, remote_base_url } = require("./config");

const public_urls = {
  login: local_base_url + "usuario/login/login",
  auth: local_base_url + "usuario/auth/",
  modo: local_base_url + "Modo",

  dashboard_venta: local_base_url + "ventas/",
  dashboard_caja: local_base_url + "caja/",
  dashboard_laboratorio: local_base_url + "laboratorio/",
  dashboard_distribuidora: local_base_url + "distribuidora/",
  dashboard: local_base_url,

  nuevo_envio: local_base_url + "deposito/envio/nuevo_envio",
  lista_stock: local_base_url + "deposito/stock/listados/lista_stockv3",
  agregar_stock: local_base_url + "deposito/stock/agregar_stock_lote_v3",
  editar_multiplicadores:
    local_base_url + "deposito/stock/modificar_precios_categoria/",
  lista_subgrupos: local_base_url + "deposito/stock/listados/lista_subgrupos/",
  dashboard_deposito: local_base_url + "deposito/",
  dashboard_deposito_min: local_base_url + "deposito/index_min",
  arbol_codigos: local_base_url + "deposito/arbol_codigos",
  editar_precios: local_base_url + "deposito/stock/editar_precios",
  bajar_envios: local_base_url + "deposito/envio/descargar_envio",
  lista_control_stock: local_base_url + "deposito/control_stock/lista",
  nuevo_control_stock: local_base_url + "deposito/control_stock/carga",
  lista_codigos: local_base_url + "deposito/stock/listados/lista_codigos",
  imprimir_codigos: local_base_url + "deposito/imprimir_codigos",

  //ventas:
  venta_directa: local_base_url + "ventas/Directa",
  venta_lclab: local_base_url + "ventas/LCLab",
  venta_lcstock: local_base_url + "ventas/LCStock",
  venta_multilab: local_base_url + "ventas/MultifLab",
  venta_monoflab: local_base_url + "ventas/MonofLab",
  venta_recetastock: local_base_url + "ventas/RecetaStockV2",
  lista_clientes_ventas: local_base_url + "ventas/listados/ListaClientesVentas",
  informe_ventas_dia_min: local_base_url + "ventas/informes/ventas_dias_min",
  ventas_vendedor: local_base_url + "ventas/informes/ventas_vendedor",
  totales_venta_vendedores: local_base_url + "ventas/informes/t_ventas_v",
  venta_multiple: local_base_url + "ventas/VentaM",
  //caja
  lista_caja: local_base_url + "caja/lista_caja",
  caja_diaria: local_base_url + "caja/caja_diaria",
  cargar_gasto: local_base_url + "caja/CargaGasto/",
  lista_gastos: local_base_url + "caja/ListaGastos/",
  lista_cobros_sucursal: local_base_url + "caja/ListaCobros/",
  cierre_caja: local_base_url + "caja/",
  inicio_caja: local_base_url + "caja/",
  caja_admin: local_base_url + "caja/panelCajaAdmin/",
  listado_caja: local_base_url + "caja/",
  ventas_ingresadas: local_base_url + "caja/ventas_ingresadas",
  ventas_pendientes: local_base_url + "caja/ventas_pendientes",
  ventas_pendientes_lab: local_base_url + "caja/ventas_en_laboratorio",
  ventas_terminadas: local_base_url + "caja/ventas_terminadas",
  ventas_entregadas: local_base_url + "caja/ventas_entregadas",
  ventas_anuladas: local_base_url + "caja/ventas_anuladas",
  lista_clientes_caja: local_base_url + "caja/ListaClientesCaja",
  clientes_morosos: local_base_url + "caja/clientes_morosos",

  caja_distribuidora: local_base_url + "distribuidora/caja",

  //laboratorio
  lista_operaciones_laboratorio:
    local_base_url + "laboratorio/lista_operaciones_laboratorio",
  lista_operaciones_total: local_base_url + "laboratorio",
  lista_operaciones_calibrado:
    local_base_url + "laboratorio/lista_operaciones_calibrado",
  lista_operaciones_pedidos:
    local_base_url + "laboratorio/lista_operaciones_pedidos",
  lista_operaciones_terminadas_taller:
    local_base_url + "laboratorio/lista_operaciones_terminadas_taller",
  lista_stock_taller: local_base_url + "laboratorio/stock_tallerv2",
  laboratorio_agregar_factura: local_base_url + "laboratorio/agregar_factura",
  laboratorio_lista_facturas: local_base_url + "laboratorio/facturas",

  ventas_medicos: local_base_url + "informes/medicos/ventas_medicos",
  //admin
  lista_ventas_dia_vendedor: local_base_url + "admin/lista_ventas_dia",
  listausuarios: local_base_url + "admin/listausuarios",
  admin_sucursales: local_base_url + "admin/lista_sucursales",
  admin_medicos: local_base_url + "admin/lista_medicos",
  admin_tarjetas: local_base_url + "admin/lista_tarjetas",
  admin_bancos: local_base_url + "admin/lista_bancos",
  admin_mutuales: local_base_url + "admin/lista_mutuales",
  admin_clientes: local_base_url + "admin/clientes",
  dashboard_adm_prov: local_base_url + "admin/prov/",
  adm_prov_facturas: local_base_url + "admin/prov/facturas",
  adm_prov_cargar_factura: local_base_url + "admin/prov/cargar_factura",
  adm_prov_lista_prov: local_base_url + "admin/prov/lista_proveedores_adm",
  adm_prov_pagos: local_base_url + "admin/prov/pagos",
  adm_prov_remitos: local_base_url + "admin/prov/remitos",
  lista_conceptos_gastos: local_base_url + "admin/lista_conceptos_gastos",
  informe_cobros_tarjetas: local_base_url + "admin/ict",
  lista_cajas_admin: local_base_url + "admin/lista_cajas",
  panel_proveedores: local_base_url + "admin/panel_proveedores",
  panel_ventas: local_base_url + "admin/ventas",
  descuentos_adm: local_base_url + "admin/descuentos",
  stock_admin: local_base_url + "admin/stock_sucursal_admin/",
  eventos_admin: local_base_url + "admin/eventos/",
  dashboard_admin: local_base_url + "admin/",
  dashboard_admin_min_v2: local_base_url + "admin/a2/",
  informe_stock_sucursal: local_base_url + "informes/stock/stock_sucursal",

  nueva_venta_distribuidora: local_base_url + "trabajos/nuevo",
  index_distribuidora: local_base_url + "trabajos/index",
  lista_operaciones_distribuidora: local_base_url + "trabajos/listado",
  lista_clientes_distribuidora: local_base_url + "distribuidora/clientes",
  productos_distribuidora: local_base_url + "distribuidora/productos",
  precios_distribuidora: local_base_url + "distribuidora/precios",
  venta_multiple_min: local_base_url + "ventas/VentaM",

  custom: {
    copex: {
      monto_ventas_mes: local_base_url + "admin/custm/oexp/monto_ventas_mes",
      taller: local_base_url + "deposito/stock/crsv2/stock_cristales",
    },
    delsol: {
      cajas: local_base_url + "admin/custm/dsolch/panel_admin_caja",

      acreditaciones_min: local_base_url + "admin/a2/acreditaciones",
      caja_min: local_base_url + "admin/a2/caja",
      egresos_min: local_base_url + "admin/a2/egresos",
      index_min: local_base_url + "admin/a2/",
      ventas_min: local_base_url + "admin/a2/ventas",
      tarjetas_min: local_base_url + "admin/a2/tarjetas",
      conceptos_egreso_min: local_base_url + "admin/a2/conceptos_egreso",
      cuentas_bancarias_min: local_base_url + "admin/a2/cuentas_bancarias",
      bancos_min: local_base_url + "admin/a2/bancos",
    },
  },
};

const informes = {
  envio: local_base_url + "informes/envio/",
  codigos: local_base_url + "deposito/imprimir_codigos/",
  codigos_envio: local_base_url + "deposito/imprimir_codigos/",
};

const post = {
  login: remote_base_url + "usuarios/login/",
  codigo_por_codigo: remote_base_url + "codigos/porcodigo/",
  obtener_stock_ventas: remote_base_url + "stock/obtener_stock_ventas/",
  obtener_cliente_dni: remote_base_url + "clientes/getPorDNI/",
  cargar_envio: remote_base_url + "envio/cargarEnvio/",
  venta_estado_sucursal: remote_base_url + "ventas/venta_estado_sucursal/",
  obtener_lista_cobros: remote_base_url + "cobros/lista/",
  cambiar_estado_venta: remote_base_url + "ventas/cambiar_estado/",

  caja_exists: remote_base_url + "caja/exists/",
  totales_venta_vendedor: remote_base_url + "ventas/inf/v/totales_v/",
  totales_venta_sucursal:
    remote_base_url + "ventas/inf/v/lista_ventas_sucursal_mes/",
  totales_ventas_medicos: remote_base_url + "medicos/ventas_medico_totales/",
  lista_ventas_medico: remote_base_url + "medicos/ventas_medico/",
  obtener_caja_sucursal_dia: remote_base_url + "admin/obtener_caja_s_dia/",
  obtener_codigos_filtro: remote_base_url + "codigos/codigos_filtros/",
  obtener_totales_ventas_vendedor_dia:
    remote_base_url + "admin/obtener_totales_ventas_vendedor_dia/",
  obtener_ventas_dia_vendedor:
    remote_base_url + "admin/obtener_ventas_dia_vendedor/",
  gr_ventas_dia_totales: remote_base_url + "admin/gr/ventas_dia_totales/",
  eventos: remote_base_url + "evt/get/",

  obtener_grilla_stock: remote_base_url + "stock/obtener_grilla_stock/",
  obtener_grilla_pedido: remote_base_url + "stock/obtener_grilla_pedido/",
  obtener_grilla_uso: remote_base_url + "mod_sob/consumo-subgrupo-mes/",

  totales_stock_ventas_periodo:
    remote_base_url + "admin/inf/stock/ventas/periodo/",
  obtener_ventas_taller: remote_base_url + "tl/",
  obtener_items_ventas_taller: remote_base_url + "tl/items/op/",
  lista_anotaciones: remote_base_url + "anot/lista/anot/",
  obtener_ventas_por_tipo_producto:
    remote_base_url + "admin/obtener_ventas_por_tipo_producto/",

  lista_tag: remote_base_url + "tag/lista/",
  lista_categoria_tag: remote_base_url + "tag/categoria/lista/",
  lista_tags_codigo: remote_base_url + "tag/lista/tag/codigo/",
  rem_t_c: remote_base_url + "tag/rem/tag/cod/",
  obtener_ventas_subgrupo: remote_base_url + "ventas/obtener/ventas/subgrupo/",
  obtener_uso_items_adic_subgrupo_periodo:
    remote_base_url + "adic/obtener/uso/items/adic/subgrupo/periodo/",
  obtener_lista_ventas_sucursal_periodo:
    remote_base_url + "admin/obtener/ventas/sucursal/periodo/",
  total_ventas_periodo_sucursal:
    remote_base_url + "admin/total/ventas/periodo/sucursal/",

  desactivar_tarjeta: remote_base_url + "tarjetas/de/t/",
  desactivar_banco: remote_base_url + "bancos/de/b/",
  desactivar_medico: remote_base_url + "medicos/d/m/",

  ficha_proveedor: remote_base_url + "proveedores/prov/ficha/",

  user_credentials: remote_base_url + "usuarios/perm/u/s/",

  obtener_factura_por_nro: remote_base_url + "facturas/detalle/factura/nro",

  obtener_subfamilias_de_familias:
    remote_base_url + "subfamilia/obtener/subfamilias/familias/",

  buscar_stock_envios: remote_base_url + "envio/search/stock/for/envio/", //"stock/search_stock_envio/",//idsucursal/idsucursal_destino/search_value

  obtener_facturas_filtros:
    remote_base_url + "facturas/obtener/fact/uras/filtros/",

  o_c_m: remote_base_url + "clientes/g/cl/m/",

  tarea_g: remote_base_url + "t//t/g/",

  sorteo_get: remote_base_url + "srt/srt/",
  sorteo_get_participantes: remote_base_url + "srt/get/p/dis/",

  upload_image: remote_base_url + "img/upload/",
  register_image: remote_base_url + "img/register/",
  obtener_images: remote_base_url + "img/",
  remove_image: remote_base_url + "img/remove_image/",
  marcar_defaut: remote_base_url + "img/marcar_default/",

  obtener_objetivo_sucursal: remote_base_url + "objs/list",
  obtener_progreso_sucursal_objetivo: remote_base_url + "objs/get/progress",
  get_settings: remote_base_url + "stt/ls/",

  get_ultima_graduacion:
    remote_base_url + "clientes/get/ultimas/graduaciones/cliente/",

  total_tarjetas_periodo:
    remote_base_url + "admin/obtener/totales/tarjetas/periodo/",

  informe_stock_totales: remote_base_url + "infstck/inf/t/st/",

  pagos_atrasados_proveedores:
    remote_base_url + "proveedores/pagos_atrasados_proveedores/",

  cobros_tarjeta_dia: remote_base_url + "tarjetas/cobros/t/",

  cuotas_pendientes_tarjetas: remote_base_url + "tarjetas/ctas_p/t/",

  obtener_cajas_fecha: remote_base_url + "caja/caja/fecha/",

  cambiar_estado_caja: remote_base_url + "caja/c/estado/",

  saldo_proveedores_lista: remote_base_url + "infp/info/l/sdo/",

  informe_monto_ventas_periodo: remote_base_url + "infvtas/inf/vtas/mes/",

  informe_monto_medicos_periodo: remote_base_url + "infvtas/inf/vtas/med/",

  informe_cobro_cuotas_mes: remote_base_url + "infcaja/ls/total/cc/m/",

  informe_gastos_mes: remote_base_url + "infcaja/ls/total/g/m/",

  informe_ventas_filtros: remote_base_url + "infvtas/inf/vtas/ff/",

  informe_taller_cantidades_periodo: remote_base_url + "tl/inf/cons/per/",

  detalle_consumo_codigo: remote_base_url + "tl/det/cons/cod/",

  contadores_estado_taller: remote_base_url + "tl/cont/est/tal/",

  anuar_gasto: remote_base_url + "gastos/anular/",

  agregar_stock_quick: remote_base_url + "stock_ext/quick_add/",

  dist_stock: remote_base_url + "stock_ext/dist/stock/",

  total_cobros_tipo_periodo:
    remote_base_url + "admin/total/cobros/tipo/periodo/",

  modificar_mutual_activo: remote_base_url + "mutuales/modif/activo/",

  obtener_facturas_saldo: remote_base_url + "facturas/obtener/facturas/saldo/",

  obtener_grilla_cristales: remote_base_url + "sc/get/grid/",

  obtener_stock_cristales: remote_base_url + "sc/get/stock/",

  obtener_ventas_vendedor_mes: remote_base_url + "ventas/inf/v/lista_vtas_mes/",

  generar_arequest: remote_base_url + "aarr/",

  check_req_status: remote_base_url + "aarr/chs/",

  lista_precios_codigos: remote_base_url + "codigos_ext/lp/",

  entrega_venta_distrib: remote_base_url + "tm/marcar_entregado/",

  monedas_existentes_proveedor:
    remote_base_url + "proveedores/monedas_existentes/",

  descuentos_subgrupo_cliente: remote_base_url + "dc/obtener/",

  pagos_no_saldados: remote_base_url + "proveedores/pagos_no_saldados/",

  asignar_pagos: remote_base_url + "proveedores/agregar_pago_compra/",

  obtener_cm_saldo: remote_base_url + "proveedores/obtener_cm_saldo/",

  agregar_sg_a_g: remote_base_url + "subgrupos/add/to/grupo/",

  descuentos_cliente: remote_base_url + "dc/obtener/dto/cliente/",

  rm_g_has_sg: remote_base_url + "subgrupos/rm/g_has_sg/",

  total_ventas_categorias_periodo:
    remote_base_url + "admin/total/ventas/categorias/periodo/",

  obtener_cant_vtas_vendedor_cat:
    remote_base_url + "infvtas/cant/vtas/vendedor/cat/",

  inf_monto_ing_cat: remote_base_url + "infcaja/monto/ing/cat/",
  inf_monto_eg_cat: remote_base_url + "infcaja/monto/eg/cat/",
  inf_ls_eg_ig: remote_base_url + "infcaja/ls/eg/ig/",
  inf_saldo_total_proveedores: remote_base_url + "infp/info/l/sdo/general/",
  obtener_codigo_sg_grad:
    remote_base_url + "codigos_ext/obtener_codigo_sg_grad/",

  obtener_subgrupos_tipo_venta:
    remote_base_url + "subgrupos/obtener/subgrupos/tipo_venta/",

  anular_pedido: remote_base_url + "pedidos/anular/",
  search: {
    filtro_stock: remote_base_url + "stock/filtro_stock/",
  },
  insert: {
    optica: remote_base_url + "op/",
    stock_lote: remote_base_url + "stock/agregar_stock/lote/",
    familia: remote_base_url + "familia/",
    subfamilia: remote_base_url + "subfamilia/",
    grupo: remote_base_url + "grupos/",
    subgrupo: remote_base_url + "subgrupos/",
    codigo: remote_base_url + "codigos/",
    stock: remote_base_url + "stock/",
    envio: remote_base_url + "envio/",
    factura: remote_base_url + "facturas/",
    proveedor: remote_base_url + "proveedores/",
    sucursal: remote_base_url + "sucursales/",
    baja_desperfecto: remote_base_url + "bajadesperfecto/",
    cliente: remote_base_url + "clientes/",
    medico: remote_base_url + "medicos/",
    mutual: remote_base_url + "mutuales/",
    venta: remote_base_url + "ventas/",
    cobro: remote_base_url + "cobros/",
    carga_manual: remote_base_url + "cargamanual/",
    gasto: remote_base_url + "gastos/",
    caja: remote_base_url + "caja/",

    destinatario: remote_base_url + "cliente/destinatario/",
    mensajes: remote_base_url + "mensajes/",
    pagare: remote_base_url + "pagares/",
    session: remote_base_url + "usuarios/adds/",
    llamada_cliente: remote_base_url + "llamadas/",
    evento: remote_base_url + "evt/",
    item_adicional: remote_base_url + "adic/",
    control_stock: remote_base_url + "cs/",
    u_permisos_a_u: remote_base_url + "usuarios/perm/u/a/m/",
    usuario: remote_base_url + "usuarios/",
    pedido: remote_base_url + "tl/ped/",
    anotacion: remote_base_url + "anot/",
    tag: remote_base_url + "tag/",
    categoria_tag: remote_base_url + "tag/categoria/",
    tag_codigo: remote_base_url + "tag/tag/codigo/",
    banco: remote_base_url + "bancos/",
    tarjeta: remote_base_url + "tarjetas/",
    cm_proveedor: remote_base_url + "proveedores/agregar/cm/proveedor/",
    pago_proveedor: remote_base_url + "proveedores/agregar/pago/proveedor/",
    tarea_: remote_base_url + "t/t/add/",
    registrar_cambio_venta_item: remote_base_url + "cb/add/cambio/item/",
    generar_sorteo: remote_base_url + "srt/gen/",
    establecer_objetivo_sucursal: remote_base_url + "objs/",
    settings: remote_base_url + "stt/",
    concepto_gasto: remote_base_url + "conceptogastos/",
    fondo_fijo: remote_base_url + "ff/",
    egreso: remote_base_url + "egresos/",
    ingreso: remote_base_url + "ingresos/",
    modificacion_ingreso_caja: remote_base_url + "ccmm/transferencia/a/master/",
    transferencia_a_ff: remote_base_url + "ccmm/transferencia/a/ff/",
    egreso_cm: remote_base_url + "ccmm/agregar_egreso/",
    insertar_codigos: remote_base_url + "codigos_ext/insertar_codigos/",
    insert_cuenta_bancaria: remote_base_url + "cuentas_bancarias/",
    insert_stock_cristal_grid: remote_base_url + "sc/insert/grid/",
    insert_cliente_opinion: remote_base_url + "opinion/add/",
    descuento_cliente: remote_base_url + "dc/",
    insert_venta_multiple: remote_base_url + "tm/",
    insert_pedido: remote_base_url + "pedidos/",
    comentario_cliente: remote_base_url + "opinion/add/",
    agregar_acreditacion: remote_base_url + "acreditacion/crear",
    agregar_acreditacion_lote: remote_base_url + "acreditacion/importar/",
    fondo_fijo: remote_base_url + "ff/",
    transferencia: remote_base_url + "transferencias/",
    transferencia_desde_cc: remote_base_url + "transferencias/desde_cc/",
    gasto_ff: remote_base_url + "ff/gasto/",
  },
  update: {
    optica: remote_base_url + "op/mod/",
    familia: remote_base_url + "familia/",
    subfamilia: remote_base_url + "subfamilia/",
    grupo: remote_base_url + "grupos/",
    subgrupo: remote_base_url + "subgrupos/",
    subgrupo_2: remote_base_url + "subgrupos/m/modif_sg/",
    codigo: remote_base_url + "codigo/",
    stock: remote_base_url + "stock/",
    envio: remote_base_url + "envio/",
    factura: remote_base_url + "facturas/",
    proveedor: remote_base_url + "proveedores/",
    sucursal: remote_base_url + "sucursales/edit/",
    modificar_multiplicador:
      remote_base_url + "subgrupos/modificar_multiplicador/",
    incrementar_cantidad: remote_base_url + "stock/m/incrementar_cantidad/",
    descontar_cantidad_por_codigo:
      remote_base_url + "stock/m/descontar_cantidad_por_codigo/",
    cambiar_venta_sucursal_deposito:
      remote_base_url + "ventas/cambiar_venta_sucursal_deposito/",
    inc_cantidades_stock_venta:
      remote_base_url + "ventas/inc_cantidades_stock_venta/",
    desc_cantidades_stock_venta:
      remote_base_url + "ventas/desc_cantidades_stock_venta/",
    modificar_precios_defecto_subgrupo:
      remote_base_url + "subgrupos/modificar_precios_defecto/",
    modificar_cantidad_categoria:
      remote_base_url + "stock/m/modificar_cantidad_categoria/",
    verificar_cantidades_productos:
      remote_base_url + "stock/verificar_cantidades_productos/",

    bloquear_cliente: remote_base_url + "clientes/bloquear/",
    update_perm_request_status: remote_base_url + "usuarios/update_s/",
    update_cliente: remote_base_url + "clientes/edit_c/",
    editar_codigo: remote_base_url + "codigos/editar_c/",
    modificar_cantidad_stock: remote_base_url + "stock/modificar_cantidad/",

    cambiar_destinatario: remote_base_url + "ventas/cambiar_destinatario/",
    cambiar_responsable: remote_base_url + "ventas/cambiar_responsable/",

    anular_cobros: remote_base_url + "cobros/anular_cobro/",
    anular_carga_manual: remote_base_url + "cargamanual/anular/",
    modificar_carga_manual: remote_base_url + "cargamanual/update/",

    modificar_cantidad_lista:
      remote_base_url + "stock/modificar_cantidad_lista/",

    editar_lote_codigos: remote_base_url + "codigos/editar_lote/",

    marcar_como_calibrando: remote_base_url + "tl/c/est/dep/cal/",
    marcar_como_terminado: remote_base_url + "tl/c/est/dep/ter/",
    marcar_como_laboratorio: remote_base_url + "tl/c/est/dep/lab/",
    editar_cantidad_ideal: remote_base_url + "codigos/cod/editar/stock/ideal/",
    mover_subgrupos: remote_base_url + "subgrupos/m/v/sg/",
    mover_grupos: remote_base_url + "grupos/mover/",
    cl_a_f_l: remote_base_url + "cl/a/f/l/",
    sorteo_set_ganador: remote_base_url + "srt/set/wn/",
    editar_medico: remote_base_url + "medicos/ed/it/m/",
    modificar_precio_indv_codigos:
      remote_base_url + "codigos_ext/modificar/precios/indv/cat/",
    modificar_cantidad_critica:
      remote_base_url + "codigos_ext/modificar/cant/critica/",
    pin_medico: remote_base_url + "medicos/pin/",
    activar_cuenta_bancaria: remote_base_url + "cuentas_bancarias/activar/",
    update_venta: remote_base_url + "ventas/save/modif/v/",
    cambiar_estado_descuento: remote_base_url + "dc/cambiar/estado/",
    anular_venta_multiple: remote_base_url + "tm/anular/",

    modificar_cantidad_ideal:
      remote_base_url + "stock/modificar_cantidad_ideal/",
  },
};

const get = {
  opticas: remote_base_url + "op/",
  obtener_usuarios_permisos:
    remote_base_url + "usuarios/l/a/s/obtener_usuarios_permisos/",
  lista_codigos_categoria: remote_base_url + "codigos/lista_por_categoria/", ///:idfamilia/:idsubfamilia/:idgrupo/:idsubgrupo
  lista_familia: remote_base_url + "familia/",
  lista_subgrupo: remote_base_url + "subgrupos/listado/subgrupos/",
  lista_envio_stock: remote_base_url + "enviostock/",
  detalle_envio: remote_base_url + "envio/",
  lista_envios: remote_base_url + "envio/",
  envio_pendientes: remote_base_url + "envio/envio_pendientes/",
  detalle_stock: remote_base_url + "stock/detalle/",
  sucursales: remote_base_url + "sucursales/",
  search_codigos: remote_base_url + "codigos/search/",
  detalle_codigo: remote_base_url + "codigos/",
  lista_stock: remote_base_url + "stock/",
  lista_subfamilias: remote_base_url + "subfamilia/",
  buscar_stock: remote_base_url + "stock/search/",
  lista_grupos: remote_base_url + "grupos/",
  lista_codigos: remote_base_url + "codigos/",
  check_login: remote_base_url + "usuarios/l/checklogin/",
  logout: remote_base_url + "usuarios/l/logout/",
  familia_menu_opt: remote_base_url + "familia/menu/options/",
  subfamilia_menu_opt: remote_base_url + "subfamilia/optionsforfamilia/",
  lista_proveedores: remote_base_url + "proveedores/",
  lista_stock_porsubgrupo: remote_base_url + "stock/porsubgrupo",
  lista_facturas: remote_base_url + "facturas/",
  optionsforfamilia: remote_base_url + "subfamilia/optionsforfamilia/",
  optionsforsubfamilia: remote_base_url + "grupos/optionsforsubfamilia/",
  optionsforgrupo: remote_base_url + "subgrupos/optionsforgrupo/",
  codigosOptSubgrupo: remote_base_url + "codigos/optforsubgrupo/",
  sucursal_details: remote_base_url + "sucursales/",
  cod_sin_stock_s: remote_base_url + "stock/cod_sin_stock_s/",
  stock_exists: remote_base_url + "stock/exists/",
  descripcion_cat_subgrupo:
    remote_base_url + "subgrupos/descripcion_cat_subgrupo/", //:subgrupoId

  obtener_stock_sucursal: remote_base_url + "stock/stock_sucursal/", //:idsucursal/:idcodigo
  stock_codigo_sucursales: remote_base_url + "stock/stock_sucursales/", //:idcodigo
  obtener_envios_codigo: remote_base_url + "envio/envio_codigo/", //:idcodigo

  obtener_lista_baja_desperfectos: remote_base_url + "bajadesperfecto/",

  detalle_factura: remote_base_url + "facturas/df/", //idfactura
  elementos_factura: remote_base_url + "facturas/elementos/", //idfactura

  obtener_detalle_subgrupo: remote_base_url + "subgrupos/", //subgrupoId

  //ventas
  obtener_stock_detalles_venta: remote_base_url + "stock/detalle_stock_venta/", //:idsucursal/:idcodigo

  //clientes
  cliente_por_id: remote_base_url + "clientes/",
  lista_clientes: remote_base_url + "clientes/",
  lista_clientes_muestra: remote_base_url + "clientes/lista/muestra/",
  lista_clientes_m: remote_base_url + "clientes/lista/mayorista/",
  operaciones_cliente: remote_base_url + "clientes/operaciones/",
  buscar_cliente: remote_base_url + "clientes/buscar/",
  saldo_ctacte: remote_base_url + "clientes/saldo/ctacte/", //:idcliente
  saldo_ctacte_optica: remote_base_url + "op/obtener/saldo/cliente/optica/",
  actualizar_saldo_en_cobro:
    remote_base_url + "clientes/actualizar_saldo_en_cobro/", //:idcobro

  desbloquear_cliente: remote_base_url + "clientes/desbloquear/", //:idcliente

  lista_mutuales: remote_base_url + "mutuales/",
  lista_mutuales_todos: remote_base_url + "mutuales/todos/",
  obtener_mutual: remote_base_url + "mutuales/", //:idmutual
  buscar_mutual: remote_base_url + "mutuales/buscar/", //:value

  lista_medicos: remote_base_url + "medicos/",
  lista_medicos_opt: remote_base_url + "medicos/o/p/t/",
  obtener_medico: remote_base_url + "medicos/", //:idmedico
  buscar_medico: remote_base_url + "medicos/buscar/", //:value

  venta: remote_base_url + "ventas/", //:idventa
  detalle_cliente: remote_base_url + "clientes/",
  get_venta_mp: remote_base_url + "ventas/get_venta_mp/", //idVenta
  get_venta_mp_ctacte: remote_base_url + "ventas/get_venta_mp_ctacte/", //idVenta

  obtener_venta_items: remote_base_url + "ventas/get_venta_items/", //idventa

  actualizar_saldo_cliente:
    remote_base_url + "clientes/actualizar_saldo_cliente/", //clienteId

  //cobros
  detalle_cobro: remote_base_url + "cobros/", //idcobro
  lista_mp_cobro: remote_base_url + "cobros/mp/", //idcobro

  //gastos
  conceptos_gasto: remote_base_url + "conceptogastos/",
  lista_gastos_sucursal: remote_base_url + "gastos/g_s/", //:idsucursal
  lista_gastos_caja: remote_base_url + "gastos/g_c/", //:idcaja

  //caja
  caja: remote_base_url + "caja/c/", //idsucursal
  cerrar_caja: remote_base_url + "caja/cerrar/", //idcaja
  informe_caja: remote_base_url + "caja/inf/",
  lista_caja_sucursal: remote_base_url + "caja/lista/",
  caja_id: remote_base_url + "caja/", //idsucursal
  caja_abierta: remote_base_url + "caja/caja_abierta/",

  //tarjetas
  lista_tarjetas: remote_base_url + "tarjetas/",

  lista_bancos: remote_base_url + "bancos/",

  stock_full: remote_base_url + "stock/get/subgrupos/full/list/",

  //transferencias

  //transferencias_enviadas: remote_base_url + "transferencias/enviadas/", //idsucursal
  //transferencias_recibidas: remote_base_url + "transferencias/recibidas/", //idsucursal

  detalle_usuario: remote_base_url + "usuarios/", //:idusuario

  obtener_lista_cobros_admin:
    remote_base_url + "admin/obtener_lista_cobros_admin/",
  obtener_lista_envios_admin:
    remote_base_url + "admin/obtener_lista_envios_admin/",
  obtener_lista_gastos_admin:
    remote_base_url + "admin/obtener_lista_gastos_admin/",
  obtener_lista_ventas_admin:
    remote_base_url + "admin/obtener_lista_ventas_admin/",
  // total_tarjetas_periodo: remote_base_url + "admin/obtener/totales/tarjetas/periodo/",

  mensajes: remote_base_url + "mensajes/",

  obtener_pagare: remote_base_url + "ventas/obtener_datos_pagare/",
  obtener_pagares_cliente: remote_base_url + "ventas/obtener_lista_pagares/",

  obtener_categorias_productos_venta:
    remote_base_url + "ventas/obtener_categorias_productos_venta/",

  obtener_interes_cuota: remote_base_url + "ic/",

  obtener_localidades_provincia:
    remote_base_url + "localidad/obtener_localidades_provincia/",

  obtener_provincias: remote_base_url + "localidad/obtener_provincias/",

  cliente_ventas_gral: remote_base_url + "clientes/ventas_gral/",

  check_session: remote_base_url + "usuarios/checks/",

  lista_request: remote_base_url + "usuarios/l/sessions/",

  admin_totales_sucursal: remote_base_url + "admin/resumen_op_sucursal/", //:idcaja

  lista_subgrupos_subfamilia:
    remote_base_url + "subgrupos/subgrupos_subfamilia/",

  lista_llamadas_cliente: remote_base_url + "llamadas/",

  lista_usuarios: remote_base_url + "usuarios/",

  carga_manual: remote_base_url + "cargamanual/",

  items_adicional_venta: remote_base_url + "adic/",

  obtener_lista_controles: remote_base_url + "cs/",

  anular_envio: remote_base_url + "envio/anular/envio/",

  obtener_anotaciones: remote_base_url + "anot/",
  obtener_anotacion: remote_base_url + "anot/", //:idanotacion

  detalle_proveedor: remote_base_url + "proveedores/",

  listado_subgrupos_filtros:
    remote_base_url + "subgrupos/listado/subgrupos/fitros/",

  obtener_optica: remote_base_url + "op/", //:idoptica

  default_product_image: remote_base_url + "img/def/",

  resumen_caja: remote_base_url + "caja/resumen/caja/s/",

  cambiar_estado_codigo_activo:
    remote_base_url + "codigos/cambiar/estado/codigo/",

  ejemplo_codigo: "codigos/ej/cod/",

  listado_caja_sucursales_pendientes:
    remote_base_url + "caja/listado_caja_sucursales_pendientes/",

  cm_listado_caja_sucursales: remote_base_url + "caja/listado_caja_sucursales/",

  cajas_ls: remote_base_url + "ccmm/cajas/p/s",

  caja_m_balance: remote_base_url + "ccmm/blc/",

  conceptos_gasto: remote_base_url + "conceptogastos/",

  lista_ff: remote_base_url + "ff/",

  get_id_ccmm: remote_base_url + "ccmm/",

  get_vendedores: remote_base_url + "usuarios/l/vendedores/",

  montos_adic_factura: remote_base_url + "facturas/mont/adic/fact/",

  obtener_cuenta_bancarias: remote_base_url + "cuentas_bancarias/",

  obtener_tipos_cuentas: remote_base_url + "cuentas_bancarias/tipos_cuentas/",

  obtener_cantidades_ventas_taller:
    remote_base_url + "infvtas/inf/vtas/taller/cantidades/",

  obtener_codigos_cristales: remote_base_url + "sc/get/codigos/",

  obtener_opiniones: remote_base_url + "opinion/",

  obtener_ventas_tm: remote_base_url + "tm/ls/s/",

  obtener_venta_tm: remote_base_url + "tm/",

  obtener_items_trabajo: remote_base_url + "tm/items/",

  obtener_lista_descuentos: remote_base_url + "dc/",

  subgrupo_por_grupo_v2: remote_base_url + "subgrupos/subgrupo_por_grupo_v2/",

  venta_mayorista_bases: remote_base_url + "codigos/l/venta_mayorista_bases/",

  venta_mayorista_stock: remote_base_url + "codigos/l/venta_mayorista_stock/",

  trabajos_venta: remote_base_url + "tm/get/trabajos/venta/",
  obtener_trabajo: remote_base_url + "tm/get/trabajo/",

  //pedidos
  lista_stock_pedidos: remote_base_url + "pedidos/",
  detalle_pedido: remote_base_url + "pedidos/",

  //movil
  lista_operaciones_movil: remote_base_url + "movil/operaciones",

  //movimiento stock
  lista_movimiento_stock: remote_base_url + "movimiento_stock/listar",

  marcar_operacion_movil_cancelado: remote_base_url + "movil/marcar_cancelada/",

  marcar_operacion_movil_finalizado:
    remote_base_url + "movil/marcar_terminado/",

  listado_acreditaciones: remote_base_url + "acreditacion/listar",

  listado_acreditaciones_mes: remote_base_url + "acreditacion/listar/mes",

  listado_egresos_mes: remote_base_url + "egresos/lista_mes",

  dashboard_admin: remote_base_url + "dashboard_admin/financiero/",

  monedas: remote_base_url + "monedas/",

  get_operaciones_fondo_fijo: remote_base_url + "ff/operaciones",

  obtener_fondos_fijos: remote_base_url + "ff/",

  //obtener_ff: remote_base_url + "ff/",

  obtener_gastos_caja_ff: remote_base_url + "ff/gastosff/",

  cerrar_ff: remote_base_url + "ff/cerrar/",

  transferencias_recibidas: remote_base_url + "transferencias/recibidas/",

  transferencias_enviadas: remote_base_url + "transferencias/enviadas/",
};

module.exports = {
  post,
  get,
  informes,
  public_urls,
  local_base_url,
};
