"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Descriptions,
  Image,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  TimePicker,
  Tooltip,
  Typography,
  Upload,
  message,
} from "antd";
import {
  CloudUploadOutlined,
  ScanOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ReloadOutlined,
  CreditCardOutlined,
  UploadOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { ia_acreditaciones } from "@/src/config";
import SelectCuentaBancaria from "@/components/cuenta_bancarias/selectCuentaBancaria";
import { post_method } from "@/src/helpers/post_helper";

dayjs.extend(customParseFormat);

const { Title, Text } = Typography;
const { Dragger } = Upload;
const MAX_SIZE = 10 * 1024 * 1024;
const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const TIPOS_MOVIMIENTO = [
  "ACREDITACION",
  "TRANSFERENCIA",
  "DEPOSITO",
  "DEBITO",
  "DESCONOCIDO",
];
const formatoMoneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const normalizarId = (valor) => {
  if (
    valor === null ||
    valor === undefined ||
    valor === "" ||
    typeof valor === "boolean"
  )
    return null;
  if (typeof valor !== "string" && typeof valor !== "number") return null;
  if (typeof valor === "string" && !/^[1-9]\d*$/.test(valor)) return null;
  const id = Number(valor);
  return Number.isSafeInteger(id) && id > 0 && id <= 2147483647 ? id : null;
};

const fechaValida = (fecha) =>
  typeof fecha === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
  dayjs(fecha, "YYYY-MM-DD", true).isValid();

const horaValida = (hora) =>
  hora == null ||
  (typeof hora === "string" && /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(hora));

const normalizarMonto = (monto) => {
  if (typeof monto !== "string") return null;
  const valor = monto.trim();
  if (!/^\d+(\.\d{1,6})?$/.test(valor)) return null;
  const [entero, decimal = ""] = valor.split(".");
  const parteEntera = entero.replace(/^0+(?=\d)/, "");
  if (parteEntera.length > 14) return null;
  const parteDecimal = decimal.padEnd(6, "0");
  if (!/[1-9]/.test(parteEntera + parteDecimal)) return null;
  return `${parteEntera}.${parteDecimal}`;
};

const validarMovimiento = (item, tarjetas) => {
  const errores = [];
  if (!fechaValida(item.fecha)) errores.push("Fecha inválida");
  if (!horaValida(item.hora)) errores.push("Hora inválida");
  if (!normalizarMonto(item.monto)) errores.push("Importe inválido");
  if (item.tipo_movimiento !== "ACREDITACION")
    errores.push("No es una acreditación");
  const id = normalizarId(item.fk_tarjeta);
  if (id === null || !tarjetas.some((t) => t.value === id))
    errores.push("Selecciona una tarjeta válida");
  return errores;
};

const normalizarRespuesta = (respuesta, idTarjetaDefault) => {
  const data = respuesta?.data ?? respuesta;
  if (!data || !Array.isArray(data.movimientos))
    throw new Error("Respuesta de análisis inválida");
  return {
    banco_detectado: data.banco_detectado ?? null,
    observaciones: Array.isArray(data.observaciones) ? data.observaciones : [],
    movimientos: data.movimientos.map((item, index) => ({
      ...item,
      key: `movimiento-${index}`,
      fila: item.fila ?? index + 1,
      fecha: item.fecha ?? null,
      hora: item.hora ?? null,
      monto: item.monto == null ? null : String(item.monto),
      referencia: item.referencia == null ? null : String(item.referencia),
      descripcion: item.descripcion ?? null,
      tipo_movimiento: item.tipo_movimiento ?? "DESCONOCIDO",
      fk_tarjeta: idTarjetaDefault,
      advertencias: Array.isArray(item.advertencias) ? item.advertencias : [],
    })),
  };
};

export default function AnalisisAcreditacionesPage({
  endpointTarjetas = "/api/tarjetas",
  endpointImportacion = "/api/acreditaciones/importar",
  idTarjetaDefault = null,
  modoPrueba = false,
}) {
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analizando, setAnalizando] = useState(false);
  const [importando, setImportando] = useState(false);
  const importacionEnCurso = useRef(false);
  const [modalImportacionOpen, setModalImportacionOpen] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [movimientos, setMovimientos] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);
  const [tarjetas, setTarjetas] = useState([]);
  const [loadingTarjetas, setLoadingTarjetas] = useState(false);
  const [tarjetaDefault, setTarjetaDefault] = useState(
    normalizarId(idTarjetaDefault),
  );
  const [ocultarNoValidos, setOcultarNoValidos] = useState(false);
  const [cuentaBancaria, setCuentaBancaria] = useState(null);
  const bloqueado = analizando || importando;
  const idCuenta = normalizarId(cuentaBancaria);

  useEffect(
    () => setTarjetaDefault(normalizarId(idTarjetaDefault)),
    [idTarjetaDefault],
  );

  const cargarTarjetas = useCallback(
    async (signal) => {
      setLoadingTarjetas(true);
      try {
        const response = await fetch(endpointTarjetas, { signal });
        if (!response.ok) throw new Error("No se pudieron cargar las tarjetas");
        const json = await response.json();
        const registros = Array.isArray(json) ? json : json?.data;
        if (!Array.isArray(registros))
          throw new Error("Formato de tarjetas inválido");
        const opciones = registros
          .map((item) => ({
            value: normalizarId(item.idtarjeta),
            label: item.nombre,
          }))
          .filter(
            (item) =>
              item.value !== null &&
              typeof item.label === "string" &&
              item.label.trim(),
          );
        if (!signal.aborted) setTarjetas(opciones);
      } catch (error) {
        if (!signal.aborted) {
          setTarjetas([]);
          message.error(error.message);
        }
      } finally {
        if (!signal.aborted) setLoadingTarjetas(false);
      }
    },
    [endpointTarjetas],
  );

  useEffect(() => {
    const controller = new AbortController();
    cargarTarjetas(controller.signal);
    return () => controller.abort();
  }, [cargarTarjetas]);

  const tarjetaDefaultValida = tarjetas.some((t) => t.value === tarjetaDefault);

  useEffect(() => {
    if (!archivo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(archivo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  const limpiarResultados = () => {
    setResultado(null);
    setMovimientos([]);
    setSeleccionados([]);
    setModalImportacionOpen(false);
    setOcultarNoValidos(false);
  };

  const seleccionarArchivo = (file) => {
    if (bloqueado) return Upload.LIST_IGNORE;
    if (!TIPOS_PERMITIDOS.includes(file.type)) {
      message.error("Solo JPG, PNG o WEBP");
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_SIZE) {
      message.error("La imagen no puede superar los 10 MB");
      return Upload.LIST_IGNORE;
    }
    setArchivo(file);
    limpiarResultados();
    return false;
  };

  const analizarImagen = async () => {
    if (bloqueado) return;
    if (!archivo) {
      message.warning("Selecciona una imagen");
      return;
    }
    if (loadingTarjetas || !tarjetas.length) {
      message.warning("El catálogo de tarjetas no está disponible");
      return;
    }
    const formData = new FormData();
    formData.append("imagen", archivo);
    setAnalizando(true);
    limpiarResultados();
    try {
      const response = await fetch(ia_acreditaciones, {
        method: "POST",
        body: formData,
      });
      const json = await response.json();
      if (!response.ok || json.success === false)
        throw new Error(json.message || "Error al analizar la imagen");
      const datos = normalizarRespuesta(
        json,
        tarjetaDefaultValida ? tarjetaDefault : null,
      );
      setResultado(datos);
      setMovimientos(datos.movimientos);
      setSeleccionados(
        datos.movimientos
          .filter(
            (item) =>
              validarMovimiento(item, tarjetas).length === 0 &&
              item.advertencias.length === 0 &&
              item.confianza === "alta",
          )
          .map((item) => item.key),
      );
      message.success("Análisis finalizado");
    } catch (error) {
      message.error(error.message);
    } finally {
      setAnalizando(false);
    }
  };

  const actualizarMovimiento = (key, campo, valor) => {
    if (bloqueado) return;
    setMovimientos((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, [campo]: valor } : item,
      ),
    );
  };

  const aplicarTarjetaATodos = () => {
    if (bloqueado || !tarjetaDefaultValida) return;
    setMovimientos((prev) =>
      prev.map((item) => ({ ...item, fk_tarjeta: tarjetaDefault })),
    );
    message.success("Tarjeta aplicada a todos los movimientos");
  };

  const movimientosValidos = useMemo(
    () =>
      movimientos.filter(
        (item) => validarMovimiento(item, tarjetas).length === 0,
      ),
    [movimientos, tarjetas],
  );
  const movimientosVisibles = ocultarNoValidos
    ? movimientosValidos
    : movimientos;
  const seleccionadosValidos = useMemo(
    () => movimientosValidos.filter((item) => seleccionados.includes(item.key)),
    [movimientosValidos, seleccionados],
  );
  const totalSeleccionado = useMemo(
    () =>
      seleccionadosValidos.reduce(
        (total, item) => total + Number(item.monto),
        0,
      ),
    [seleccionadosValidos],
  );
  const resumenPorTarjeta = useMemo(() => {
    const grupos = new Map();
    seleccionadosValidos.forEach((item) => {
      const id = Number(item.fk_tarjeta);
      if (!grupos.has(id))
        grupos.set(id, {
          id,
          nombre:
            tarjetas.find((t) => t.value === id)?.label || `Tarjeta #${id}`,
          cantidad: 0,
          total: 0,
        });
      const grupo = grupos.get(id);
      grupo.cantidad++;
      grupo.total += Number(item.monto);
    });
    return [...grupos.values()];
  }, [seleccionadosValidos, tarjetas]);

  const columns = [
    { title: "Fila", dataIndex: "fila", key: "fila", width: 65 },
    {
      title: "Fecha",
      dataIndex: "fecha",
      key: "fecha",
      width: 155,
      render: (fecha, record) => (
        <DatePicker
          size="small"
          format="DD/MM/YYYY"
          disabled={bloqueado}
          value={fechaValida(fecha) ? dayjs(fecha) : null}
          onChange={(value) =>
            actualizarMovimiento(
              record.key,
              "fecha",
              value ? value.format("YYYY-MM-DD") : null,
            )
          }
        />
      ),
    },
    {
      title: "Hora",
      dataIndex: "hora",
      key: "hora",
      width: 135,
      render: (hora, record) => (
        <TimePicker
          size="small"
          format="HH:mm:ss"
          disabled={bloqueado}
          value={
            hora && horaValida(hora) ? dayjs(hora, "HH:mm:ss", true) : null
          }
          onChange={(value) =>
            actualizarMovimiento(
              record.key,
              "hora",
              value ? value.format("HH:mm:ss") : null,
            )
          }
        />
      ),
    },
    {
      title: "Importe",
      dataIndex: "monto",
      key: "monto",
      width: 155,
      render: (monto, record) => (
        <Input
          size="small"
          disabled={bloqueado}
          value={monto ?? ""}
          placeholder="0.00"
          onChange={(e) =>
            actualizarMovimiento(record.key, "monto", e.target.value)
          }
        />
      ),
    },
    {
      title: "Referencia",
      dataIndex: "referencia",
      key: "referencia",
      width: 160,
      render: (referencia, record) => (
        <Input
          size="small"
          disabled={bloqueado}
          value={referencia ?? ""}
          onChange={(e) =>
            actualizarMovimiento(record.key, "referencia", e.target.value)
          }
        />
      ),
    },
    {
      title: "Descripción",
      dataIndex: "descripcion",
      key: "descripcion",
      width: 210,
      render: (descripcion, record) => (
        <Input
          size="small"
          disabled={bloqueado}
          value={descripcion ?? ""}
          onChange={(e) =>
            actualizarMovimiento(record.key, "descripcion", e.target.value)
          }
        />
      ),
    },
    {
      title: (
        <Space>
          <CreditCardOutlined />
          Tarjeta
        </Space>
      ),
      dataIndex: "fk_tarjeta",
      key: "fk_tarjeta",
      width: 220,
      render: (fk_tarjeta, record) => (
        <Select
          size="small"
          style={{ width: "100%" }}
          placeholder="Seleccionar tarjeta"
          showSearch
          allowClear
          optionFilterProp="label"
          loading={loadingTarjetas}
          disabled={bloqueado || loadingTarjetas}
          options={tarjetas}
          value={fk_tarjeta ?? undefined}
          onChange={(value) =>
            actualizarMovimiento(record.key, "fk_tarjeta", value ?? null)
          }
        />
      ),
    },
    {
      title: "Tipo",
      dataIndex: "tipo_movimiento",
      key: "tipo_movimiento",
      width: 175,
      render: (tipo, record) => (
        <Select
          size="small"
          style={{ width: "100%" }}
          disabled={bloqueado || true}
          value={tipo}
          options={TIPOS_MOVIMIENTO.map((value) => ({ label: value, value }))}
          onChange={(value) =>
            actualizarMovimiento(record.key, "tipo_movimiento", value)
          }
        />
      ),
    },
    {
      title: "Validación",
      key: "validacion",
      width: 230,
      render: (_, record) => {
        const errores = validarMovimiento(record, tarjetas);
        if (errores.length)
          return (
            <Tooltip title={errores.join("; ")}>
              <Text type="danger">
                <WarningOutlined /> {errores.join(", ")}
              </Text>
            </Tooltip>
          );
        if (record.advertencias?.length || record.confianza !== "alta")
          return (
            <Tooltip
              title={
                record.advertencias?.join("; ") ||
                "Revisar información detectada"
              }
            >
              <Tag color="orange">Revisar</Tag>
            </Tooltip>
          );
        return (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            Válido
          </Tag>
        );
      },
    },
  ];

  const construirPayload = () => ({
    idcuenta: idCuenta,
    movimientos: seleccionadosValidos.map((item) => ({
      fecha: item.fecha,
      hora: item.hora ?? null,
      monto: normalizarMonto(item.monto),
      fk_tarjeta: Number(item.fk_tarjeta),
      referencia:
        typeof item.referencia === "string"
          ? item.referencia.trim() || null
          : null,
      descripcion:
        typeof item.descripcion === "string"
          ? item.descripcion.trim() || null
          : null,
      tipo_movimiento: item.tipo_movimiento,
    })),
  });

  const validarAntesDeEnviar = () => {
    if (idCuenta === null) {
      message.warning("Selecciona una cuenta bancaria válida");
      return false;
    }
    if (!seleccionadosValidos.length) {
      message.warning("No hay acreditaciones válidas seleccionadas");
      return false;
    }
    return true;
  };

  const exportarSeleccion = () => {
    if (!validarAntesDeEnviar()) return;
    const datos = {
      banco_detectado: resultado?.banco_detectado,
      ...construirPayload(),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" }),
    );
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "acreditaciones-revisadas.json";
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importarAcreditaciones = async () => {
    if (importacionEnCurso.current || !validarAntesDeEnviar()) return;
    
    const payload = construirPayload();
    if (modoPrueba) {
      console.log("JSON para Postman:", JSON.stringify(payload, null, 2));
      message.info(
        "Modo prueba: no se enviaron acreditaciones. Revisa la consola.",
      );
      return;
    }
    importacionEnCurso.current = true;
    setImportando(true);
    try {
      post_method(endpointImportacion, payload, (response) => {
        message.success(
          `acreditaciones importadas correctamente`,
        );
        limpiarResultados();
        setArchivo(null);
        setImportando(false);
      });
      /*const response = await fetch(endpointImportacion, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok || json.success !== true)
        throw new Error(
          json.errores?.join("; ") ||
            json.message ||
            "Error al importar acreditaciones",
        );*/
    } catch (error) {
      message.error(error.message);
      setImportando(false);
    } finally {
      importacionEnCurso.current = false;
      
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <Title level={3}>
        <ScanOutlined /> Análisis de acreditaciones bancarias
      </Title>
      <Text type="secondary">
        Importa una fotografía, revisa los movimientos detectados y valida la
        información antes de registrarla.
      </Text>
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={10}>
          <Card title="Imagen bancaria">
            <Dragger
              accept="image/jpeg,image/png,image/webp"
              maxCount={1}
              beforeUpload={seleccionarArchivo}
              disabled={bloqueado}
              fileList={
                archivo
                  ? [{ uid: "1", name: archivo.name, status: "done" }]
                  : []
              }
              onRemove={() => {
                if (bloqueado) return false;
                setArchivo(null);
                limpiarResultados();
                return true;
              }}
            >
              <p className="ant-upload-drag-icon">
                <CloudUploadOutlined />
              </p>
              <p>Seleccionar o arrastrar una fotografía</p>
              <Text type="secondary">JPG, PNG o WEBP. Máximo 10 MB.</Text>
            </Dragger>
            {preview && (
              <div style={{ marginTop: 20, textAlign: "center" }}>
                <Image
                  src={preview}
                  alt="Fotografía bancaria"
                  style={{ maxHeight: 400, objectFit: "contain" }}
                />
              </div>
            )}
            <Button
              type="primary"
              block
              size="large"
              icon={<ScanOutlined />}
              loading={analizando}
              disabled={
                bloqueado || !archivo || loadingTarjetas || !tarjetas.length
              }
              onClick={analizarImagen}
              style={{ marginTop: 20 }}
            >
              Analizar imagen con IA
            </Button>
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card title="Resultado del análisis">
            {!resultado ? (
              <Alert
                type="info"
                showIcon
                message="Sin resultados"
                description="Carga una imagen y ejecuta el análisis."
              />
            ) : (
              <>
                <Descriptions
                  column={1}
                  items={[
                    {
                      key: "banco",
                      label: "Banco detectado",
                      children: resultado.banco_detectado || "No identificado",
                    },
                    {
                      key: "cantidad",
                      label: "Movimientos detectados",
                      children: movimientos.length,
                    },
                  ]}
                />
                <Row gutter={[12, 12]}>
                  <Col xs={12}>
                    <Statistic
                      title="Movimientos válidos"
                      value={movimientosValidos.length}
                    />
                  </Col>
                  <Col xs={12}>
                    <Statistic
                      title="Seleccionados"
                      value={seleccionadosValidos.length}
                    />
                  </Col>
                </Row>
                {resultado.observaciones.length > 0 && (
                  <Alert
                    style={{ marginTop: 16 }}
                    type="warning"
                    showIcon
                    message="Observaciones del análisis"
                    description={resultado.observaciones.join("; ")}
                  />
                )}
              </>
            )}
          </Card>
          <Card title="Cuenta bancaria" style={{ marginTop: 16 }}>
            <SelectCuentaBancaria
              callback={(id) => {
                if (!bloqueado) setCuentaBancaria(normalizarId(id));
              }}
              width="100%"
            />
            {idCuenta === null && (
              <Text type="secondary">
                Selecciona la cuenta de destino antes de importar.
              </Text>
            )}
          </Card>
        </Col>
      </Row>
      {resultado && (
        <Card
          title="Movimientos detectados"
          style={{ marginTop: 20 }}
          extra={
            <Button
              icon={<ReloadOutlined />}
              onClick={analizarImagen}
              loading={analizando}
              disabled={bloqueado}
            >
              Reanalizar
            </Button>
          }
        >
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 20 }}
            message="Revisión obligatoria"
            description="Verifica los movimientos contra la fotografía. No se realiza una comprobación de duplicados."
          />
          <Card size="small" style={{ marginBottom: 20 }}>
            <Row gutter={[16, 16]} align="bottom">
              <Col xs={24} sm={12} md={8}>
                <Text strong>
                  <CreditCardOutlined /> Tarjeta predeterminada
                </Text>
                <Select
                  style={{ width: "100%", marginTop: 8 }}
                  placeholder="Seleccionar tarjeta"
                  showSearch
                  allowClear
                  optionFilterProp="label"
                  loading={loadingTarjetas}
                  disabled={bloqueado}
                  options={tarjetas}
                  value={tarjetaDefault ?? undefined}
                  onChange={(value) => setTarjetaDefault(normalizarId(value))}
                />
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Button
                  icon={<CreditCardOutlined />}
                  disabled={
                    bloqueado || !tarjetaDefaultValida || !movimientos.length
                  }
                  onClick={aplicarTarjetaATodos}
                >
                  Aplicar a todas
                </Button>
              </Col>
              <Col xs={24} md={8}>
                <Text type="secondary">
                  Puedes modificar la tarjeta de cada acreditación.
                </Text>
              </Col>
            </Row>
          </Card>
          <Row
            justify="space-between"
            align="middle"
            gutter={[12, 12]}
            style={{ marginBottom: 16 }}
          >
            <Col>
              <Checkbox
                checked={ocultarNoValidos}
                onChange={(e) => setOcultarNoValidos(e.target.checked)}
              >
                Ocultar filas no válidas para importación
              </Checkbox>
            </Col>
            <Col>
              <Text type="secondary">
                Mostrando {movimientosVisibles.length} de {movimientos.length}{" "}
                movimientos
              </Text>
            </Col>
          </Row>
          <Table
            rowKey="key"
            columns={columns}
            dataSource={movimientosVisibles}
            scroll={{ x: 1500 }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50"],
            }}
            rowSelection={{
              selectedRowKeys: seleccionados,
              preserveSelectedRowKeys: true,
              onChange: (keys) => {
                if (bloqueado) return;
                setSeleccionados(
                  movimientos
                    .filter(
                      (item) =>
                        keys.includes(item.key) &&
                        validarMovimiento(item, tarjetas).length === 0,
                    )
                    .map((item) => item.key),
                );
              },
              getCheckboxProps: (record) => ({
                disabled:
                  bloqueado || validarMovimiento(record, tarjetas).length > 0,
              }),
            }}
          />
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col>
              <Statistic
                title="Total seleccionado"
                value={totalSeleccionado}
                formatter={() => formatoMoneda.format(totalSeleccionado)}
              />
            </Col>
            <Col>
              <Space wrap>
                <Button
                  icon={<DownloadOutlined />}
                  disabled={bloqueado || !seleccionadosValidos.length}
                  onClick={exportarSeleccion}
                >
                  Exportar JSON
                </Button>
                <Button
                  type="primary"
                  icon={<UploadOutlined />}
                  disabled={
                    bloqueado ||
                    !seleccionadosValidos.length ||
                    idCuenta === null
                  }
                  onClick={() => setModalImportacionOpen(true)}
                >
                  Importar acreditaciones
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>
      )}
      <Modal
        title="Confirmar importación"
        open={modalImportacionOpen}
        onCancel={() => {
          if (!importando) setModalImportacionOpen(false);
        }}
        onOk={importarAcreditaciones}
        okText={modoPrueba ? "Ver JSON de prueba" : "Confirmar importación"}
        cancelText="Cancelar"
        confirmLoading={importando}
        okButtonProps={{
          disabled:
            !seleccionadosValidos.length || idCuenta === null || importando,
        }}
        cancelButtonProps={{ disabled: importando }}
        closable={!importando}
        maskClosable={!importando}
        width={650}
      >
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 20 }}
          message={
            modoPrueba
              ? "Modo de prueba activado"
              : "Se registrarán movimientos financieros"
          }
          description={
            modoPrueba
              ? "No se enviarán datos al servidor. El JSON aparecerá en la consola."
              : "Comprueba importes, fechas, referencias, descripciones, cuenta y tarjetas. No se comprueban duplicados."
          }
        />
        <Descriptions
          bordered
          column={1}
          size="small"
          items={[
            {
              key: "cantidad",
              label: "Acreditaciones",
              children: seleccionadosValidos.length,
            },
            {
              key: "total",
              label: "Importe total",
              children: formatoMoneda.format(totalSeleccionado),
            },
            {
              key: "banco",
              label: "Banco detectado",
              children: resultado?.banco_detectado || "No identificado",
            },
            {
              key: "cuenta",
              label: "ID cuenta bancaria",
              children: idCuenta ?? "No seleccionada",
            },
          ]}
        />
        <Title level={5} style={{ marginTop: 24 }}>
          Resumen por tarjeta
        </Title>
        <Table
          size="small"
          pagination={false}
          rowKey="id"
          dataSource={resumenPorTarjeta}
          columns={[
            { title: "Tarjeta", dataIndex: "nombre" },
            { title: "Cantidad", dataIndex: "cantidad", align: "center" },
            {
              title: "Importe",
              dataIndex: "total",
              align: "right",
              render: (valor) => formatoMoneda.format(valor),
            },
          ]}
        />
      </Modal>
    </div>
  );
}
