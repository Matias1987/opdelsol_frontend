import CodeGrid from "@/components/etc/CodeGrid";
import EditarCodigoIndiv from "@/components/forms/deposito/EditarCodigoIndiv";
import EditarStockIndiv from "@/components/forms/deposito/EditarStockIndiv";
import globals from "@/src/globals";
import { post_method } from "@/src/helpers/post_helper";
import { get, post } from "@/src/urls";
import { Button, Card, Col, Modal, Row } from "antd";
import { useEffect, useState } from "react";
import TagsLote from "@/components/etiquetas/TagsLote";
import DetalleStock from "@/components/forms/deposito/detalle/DetalleStock";
import SideMenuListaStock from "@/components/deposito/lista_stock_sidemenu";
import StockTable from "@/components/deposito/lista_stock_table";
import EditarCodigoGrupo from "@/components/forms/deposito/EditarCodigoGrupo";
import EditarPreciosSubgruposForm from "../forms/deposito/EditarPreciosSubgruposForm";
import SucursalSelect from "../SucursalSelect";
import CodeGridHTMLTipos from "../etc/CodeGridHTMLTipos";
import GridBifocalesTipos from "../etc/GridBifocalesTipos";
import GridMonofTipos from "../etc/GridMonofTipos";
import IconViewSubgrupoSelector from "./iconViewSubgrupoSelector";
import CloseOutlined from "@ant-design/icons/CloseOutlined";
import DetalleSubgrupo from "../DetalleSubgrupo";
import AdministradorImagenes from "../etc/imagen/administrador_imagenes";
import CantidadIdealForm from "./CargaCantidadIdeal";

const ModificarStock = ({ dataDef, defIdFamilia, familiaEnabled }) => {
  const [usuarioDep, setUsuarioDep] = useState(false);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [valueChanged, setValueChanged] = useState(false);
  const [idsucursal, setIdSucursal] = useState(globals.obtenerSucursal());
  const [nombreSucursal, setNombreSucursal] = useState("");
  const [idsubgrupo, setIdSubgrupo] = useState(-1);
  const [listId, setListId] = useState(0);
  const [popupTagsOpen, setPopupTagsOpen] = useState(false);
  const [popupDetalleOpen, setPopupDetalleOpen] = useState(false);
  const [popupEditarStockIndvOpen, setPopupEditarStockIndvOpen] =
    useState(false);
  const [popupEditarCodigoLoteOpen, setPopupEditarCodigoLoteOpen] =
    useState(false);
  const [popupEditarCodigoIndvOpen, setPopupEditarCodigoIndvOpen] =
    useState(false);
  const [selectedIdCodigo, setSelectedIdCodigo] = useState(-1);
  const [open, setOpen] = useState(false);
  const [menuFolded, setMenuFolded] = useState(true);

  const [filtros, setFiltros] = useState(null);

  const [gridEnabled, setGridEnabled] = useState(false);

  const [codesChanged, setCodesChanged] = useState(false);

  const [factura, setFactura] = useState(null);

  const [popupEditarPreciosOpen, setEditarPopupPreciosOpen] = useState(false);

  const [sucuralSelectEnabled, setSucursalSelectEnabled] = useState(false);

  const [popupImagenesOpen, setPopupImagenesOpen] = useState(false);

  const [popupEditarCantidadIdealOpen, setPopupEditarCantidadIdealOpen] =
    useState(false);

  const [defIdSubgrupo, setDefIdSubgrupo] = useState(null);
  //const regexp_bif = /^([0-9\.]{0,})([A-Z_]+)(_)([\-|\+]?[0-9\.]+)(_)(L|R)(_ADD_)([0-9\.]+)/;
  const regexp_bif = /(_)(L|R)(_ADD_)/;
  const regexp_monof = /^([A-Z_0-9\.]+)(_)([0-9\.]+)($)/;
  const regexp_terminados = /ESF(\-|\+)([0-9\.]+)CIL(\-|\+)([0-9\.]+).*$/;

  const get_grid = () => {
    if (data.length < 1) {
      return (
        <div
          style={{
            padding: "16px",
            fontWeight: "500",
            fontSize: "1.1em",
            color: "#1215E5",
            textAlign: "center",
          }}
        >
          <i></i>
        </div>
      );
    }

    if (gridEnabled) {
      const demo_code = data[0].codigo;

      if (regexp_terminados.test(demo_code)) {
        return (
          <CodeGridHTMLTipos
            reload={valueChanged}
            idsubgrupo={idsubgrupo}
            idsucursal={idsucursal}
          />
        );
      }

      if (regexp_bif.test(demo_code)) {
        return (
          <GridBifocalesTipos
            codigosSrc={data}
            key={codesChanged}
            idsucursal={idsucursal}
            onHasToUpdate={(_) => {
              setValueChanged(!valueChanged);
            }}
          />
        );
      }

      if (regexp_monof.test(demo_code)) {
        return (
          <GridMonofTipos
            codigosSrc={data}
            key={codesChanged}
            idsucursal={idsucursal}
            onHasToUpdate={(_) => {
              setValueChanged(!valueChanged);
            }}
          />
        );
      }
    }

    return (
      <StockTable
        shouldUpdateImg={valueChanged ? "1" : "0"}
        title={<DetalleSubgrupo idsubgrupo={idsubgrupo} />}
        data={data}
        loading={loading}
        onMenuOptionSelected={onMenuOptionSelected}
        onItemCBChecked={onItemCBChecked}
        onActivarCodigosClick={(_) => {
          if (!confirm("Establecer códigos como activos?")) {
            return;
          }
          cambiar_estados_codigos(1);
        }}
        onDesactivarCodigosClick={(_) => {
          if (!confirm("Establecer códigos como inactivos?")) {
            return;
          }
          cambiar_estados_codigos(0);
        }}
        onEditarEtiquetasClick={(_) => {
          setPopupTagsOpen(true);
        }}
        onEditarSeleccionClick={(_) => {
          setPopupEditarCodigoLoteOpen(true);
        }}
      />
    );
  };

  const onMenuOptionSelected = (key, idcodigo) => {
    switch (+key) {
      case 1:
        setSelectedIdCodigo(idcodigo);
        setPopupDetalleOpen(true);
        break;
      case 2:
        setSelectedIdCodigo(idcodigo);
        setPopupEditarStockIndvOpen(true);
        break;
      case 3:
        setSelectedIdCodigo(idcodigo);
        setPopupEditarCodigoIndvOpen(true);
        break;
      case 4:
        setSelectedIdCodigo(idcodigo);
        setEditarPopupPreciosOpen(true);
        break;
      case 5:
        setSelectedIdCodigo(idcodigo);
        setPopupImagenesOpen(true);
        break;
      case 6:
        setSelectedIdCodigo(idcodigo);
        setPopupEditarCantidadIdealOpen(true);
        break;
      default:
        break;
    }
  };

  const onItemCBChecked = (e, idcodigo) => {
    setData((_data) =>
      _data.map((d) =>
        d.idcodigo == idcodigo ? { ...d, checked: e.target.checked } : d,
      ),
    );
  };

  const cambiar_estados_codigos = (activo) => {
    post_method(
      get.cambiar_estado_codigo_activo,
      {
        activo: activo,
        codigos: data.filter((d) => d.checked).map((c) => c.idcodigo),
      },
      (response) => {
        setValueChanged(!valueChanged);
      },
    );
  };

  const procesar_filtros = (data) => {
    var __filtros = {};

    data.filtros.forEach((t) => {
      __filtros[t.tipo] = t.valor;
      if (t.tipo == "subgrupo") {
        setIdSubgrupo(t.valor);
      }
    });

    return {
      sucursal: idsucursal,
      codigo_contenga_a:
        typeof __filtros["codigo_contenga_a"] === "undefined"
          ? ""
          : __filtros["codigo_contenga_a"],
      grupo_contenga_a:
        typeof __filtros["grupo_contenga_a"] === "undefined"
          ? ""
          : __filtros["grupo_contenga_a"],
      codigo_igual_a:
        typeof __filtros["codigo_igual_a"] === "undefined"
          ? ""
          : __filtros["codigo_igual_a"],
      precio_mayor_a:
        typeof __filtros["precio_mayor_a"] === "undefined"
          ? ""
          : __filtros["precio_mayor_a"],
      precio_menor_a:
        typeof __filtros["precio_menor_a"] === "undefined"
          ? ""
          : __filtros["precio_menor_a"],
      precio_igual_a:
        typeof __filtros["precio_igual_a"] === "undefined"
          ? ""
          : __filtros["precio_igual_a"],
      cantidad_igual_a:
        typeof __filtros["cantidad_igual_a"] === "undefined"
          ? ""
          : __filtros["cantidad_igual_a"],
      cantidad_mayor_a:
        typeof __filtros["cantidad_mayor_a"] === "undefined"
          ? ""
          : __filtros["cantidad_mayor_a"],
      cantidad_menor_a:
        typeof __filtros["cantidad_menor_a"] === "undefined"
          ? ""
          : __filtros["cantidad_menor_a"],
      descripcion:
        typeof __filtros["detalles"] === "undefined"
          ? ""
          : __filtros["detalles"],
      subgrupo:
        typeof __filtros["subgrupo"] === "undefined"
          ? ""
          : __filtros["subgrupo"],
      grupo:
        typeof __filtros["grupo"] === "undefined" ? "" : __filtros["grupo"],
      subfamilia:
        typeof __filtros["subfamilia"] === "undefined"
          ? ""
          : __filtros["subfamilia"],
      familia:
        typeof __filtros["familia"] === "undefined" ? "" : __filtros["familia"],
      order: "",
      etiquetas: data.tags || "",
    };
  };

  useEffect(() => {
    setSucursalSelectEnabled(globals.esUsuarioDeposito());
    setUsuarioDep(globals.esUsuarioDeposito());
    load(filtros);
  }, [valueChanged]);

  const load = (filtro_data) => {
    if (!filtro_data) {
      return;
    }
    if ((filtro_data?.filtros || []).length < 1) {
      return;
    }
    setLoading(true);
    const data = procesar_filtros(filtro_data);
    post_method(post.search.filtro_stock, data, (response) => {
      if (response.data.length < 1) {
        alert("No se encontraron codigos con los filtros seleccionados.");
        setData([]);
      } else {
        setData(
          response.data.map((row) => ({
            key: row.idcodigo,
            codigo: row.codigo,
            ruta: row.ruta,
            cantidad: row.cantidad,
            idcodigo: row.idcodigo,
            precio: row.precio,
            descripcion: row.descripcion,
            checked: false,
            familia: row.familia,
            subfamilia: row.subfamilia,
            grupo: row.grupo,
            subgrupo: row.subgrupo,
            modo_precio: row.modo_precio,
            idsubgrupo: row.idsubgrupo,
            etiquetas: row.etiquetas,
            activo: row.activo,
            stock_ideal: row.stock_ideal,
            stock_critico: row.stock_critico,
          })),
        );
      }

      setLoading(false);
      setListId(listId + 1);
      setCodesChanged(!codesChanged);
    });
  };

  return (
    <>
      <Card
        size="small"
        title="Editar Stock"
        style={{ boxShadow: "5px 8px 24px 5px rgba(208, 216, 243, 0.6)" }}
      >
        <Row>
          <Col span={24}>
            <Row>
              <Col span={24}>
                <SucursalSelect
                  disabled={!sucuralSelectEnabled}
                  addNullOption={false}
                  size="large"
                  idsucursal={idsucursal}
                  callback={(_idsucursal, _sucursal_nombre) => {
                    setIdSucursal(_idsucursal);
                    if (idsucursal != _idsucursal) {
                      setData([]);
                    }

                    setNombreSucursal(_sucursal_nombre);
                  }}
                />
              </Col>
            </Row>
          </Col>
        </Row>
        <Row>
          <Col
            style={{ padding: "6px", width: menuFolded ? "100px" : "260px" }}
          >
            <SideMenuListaStock
              familiaEnabled={familiaEnabled}
              defIdFamilia={defIdFamilia}
              key={defIdSubgrupo}
              defIdSubgrupo={defIdSubgrupo}
              loading={loading}
              onMenuUnfoldedClick={(_) => {
                setMenuFolded(false);
              }}
              onMenuFoldedClick={(_) => {
                setMenuFolded(true);
              }}
              callback={(data) => {
                if (data.filtros.length > 0) {
                  setGridEnabled(false);
                  if (data.filtros[0].tipo == "subgrupo") {
                    setGridEnabled(true);
                  }
                }

                setFiltros(data);
                setValueChanged(!valueChanged);
              }}
              folded={menuFolded}
            />
          </Col>
          <Col style={{ width: menuFolded ? "100%" : "70%", padding: "6px" }}>
            <Row>
              <Col span={24}>
                {data.length > 0 ? (
                  <div style={{ padding: "8px" }}>
                    <Button
                      size="small"
                      type="link"
                      danger
                      onClick={(_) => {
                        setData([]);
                        setFiltros(null);
                      }}
                    >
                      <CloseOutlined />{" "}
                      <span style={{ fontStyle: "italic" }}>
                        {" "}
                        Limpiar Resultados de B&uacute;squeda
                      </span>
                    </Button>
                  </div>
                ) : (
                  <>
                    <IconViewSubgrupoSelector
                      title={dataDef?.title}
                      idInicial={dataDef?.idInicial}
                      tipoInicial={dataDef?.tipoInicial}
                      nombreInicial={dataDef?.nombreInicial}
                      callback={(_idsubgrupo) => {
                        if (null === _idsubgrupo) {
                          setData([]);
                          return;
                        }
                        setDefIdSubgrupo(_idsubgrupo);
                      }}
                    />
                  </>
                )}
              </Col>
            </Row>
            <Row key={data}>
              <Col span={24}>{get_grid()}</Col>
            </Row>
          </Col>
        </Row>
      </Card>
      {/** region modales */}
      <Modal
        footer={null}
        width={"80%"}
        title="Editar Etiquetas"
        open={popupTagsOpen}
        destroyOnClose
        onCancel={() => {
          setPopupTagsOpen(false);
        }}
      >
        <TagsLote
          codigos={data
            .filter((d) => d.checked)
            .map((c) => ({ codigo: c.codigo, idcodigo: c.idcodigo }))}
          callback={() => {
            setPopupTagsOpen(false);
            setValueChanged(!valueChanged);
          }}
        />
      </Modal>
      {/** DETALLE POPUP */}
      <Modal
        destroyOnClose
        open={popupDetalleOpen}
        footer={null}
        onCancel={() => {
          setPopupDetalleOpen(false);
        }}
        width={"850px"}
      >
        <DetalleStock
          idcodigo={selectedIdCodigo}
          idsucursal={idsucursal}
          callback={() => {
            setPopupDetalleOpen(false);
            setValueChanged(!valueChanged);
          }}
        />
      </Modal>
      {/** EDITAR STOCK INDV. */}
      <Modal
        destroyOnClose
        open={popupEditarStockIndvOpen}
        footer={null}
        onCancel={() => {
          setPopupEditarStockIndvOpen(false);
          setValueChanged(!valueChanged);
        }}
        width={"900px"}
      >
        <EditarStockIndiv
          factura={factura}
          idcodigo={selectedIdCodigo}
          idsucursal={idsucursal}
          callback={() => {
            setPopupEditarStockIndvOpen(false);
            setValueChanged(!valueChanged);
          }}
        />
      </Modal>
      <Modal
        width={"80%"}
        footer={null}
        destroyOnClose
        open={popupEditarCodigoIndvOpen}
        onCancel={(_) => {
          setPopupEditarCodigoIndvOpen(false);
        }}
      >
        <EditarCodigoIndiv
          idcodigo={selectedIdCodigo}
          buttonText={<>Editar C&oacute;digo</>}
          callback={() => {
            setValueChanged(!valueChanged);
            setPopupEditarCodigoIndvOpen(false);
          }}
        />
      </Modal>
      <Modal
        footer={null}
        width={"1100px"}
        open={open}
        key={idsubgrupo}
        destroyOnClose={true}
        onCancel={() => {
          setOpen(false);
          setValueChanged(!valueChanged);
        }}
      >
        <CodeGrid
          idsubgrupo={idsubgrupo}
          width={640}
          height={480}
          idsucursal={idsucursal}
        />
      </Modal>
      <Modal
        open={popupEditarCodigoLoteOpen}
        footer={null}
        title=""
        onCancel={(_) => setPopupEditarCodigoLoteOpen(false)}
        destroyOnClose
        width={"800px"}
      >
        <EditarCodigoGrupo
          callback={(_) => {
            setPopupEditarCodigoLoteOpen(false);
            setValueChanged(!valueChanged);
          }}
          codigos={data
            .filter((d) => d.checked)
            .map((c) => ({ codigo: c.codigo, idcodigo: c.idcodigo }))}
        />
      </Modal>
      <Modal
        width={"60%"}
        title={
          <i style={{ color: "#555555", fontSize: ".9em" }}>
            Editar Precios Tipo:&nbsp;<b>{"Subgrupo"}</b>
            &nbsp;&nbsp;&nbsp;ID:&nbsp;<b>{idsubgrupo || "0"}</b>
          </i>
        }
        open={popupEditarPreciosOpen}
        onCancel={() => {
          setEditarPopupPreciosOpen(false);
        }}
        footer={null}
        destroyOnClose
      >
        <Row>
          <Col span={24}>
            <Row>
              <Col span={24}>
                <span style={{ fontSize: ".8em" }}>
                  Modifica C&oacute;digos cuyos precios son por SUBGRUPO
                </span>
              </Col>
            </Row>
            <br />
            <EditarPreciosSubgruposForm
              fkcategoria={idsubgrupo || "0"}
              categoria={"subgrupo"}
              callback={() => {
                setEditarPopupPreciosOpen(false);
                setValueChanged(!valueChanged);
              }}
            />
          </Col>
        </Row>
      </Modal>
      <Modal
        open={popupImagenesOpen}
        footer={null}
        width={"80%"}
        destroyOnClose
        onCancel={() => setPopupImagenesOpen(false)}
      >
        <Row>
          <Col span={24}>
            <AdministradorImagenes
              idcodigo={selectedIdCodigo}
              record={null}
              callback={(_) => {
                setValueChanged(!valueChanged);
              }}
            />
          </Col>
        </Row>
      </Modal>
      <Modal
        open={popupEditarCantidadIdealOpen}
        footer={null}
        width={"60%"}
        destroyOnClose
        onCancel={() => setPopupEditarCantidadIdealOpen(false)}
      >
        <Row>
          <Col span={24}>
            <CantidadIdealForm
              productoId={selectedIdCodigo}
              idsucursal={idsucursal}
              callback={(_) => {
                setValueChanged(!valueChanged);
                setPopupEditarCantidadIdealOpen(false);
              }}
            />
          </Col>
        </Row>
      </Modal>
      {/** endregion modales */}
    </>
  );
};

export default ModificarStock;
