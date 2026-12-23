"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Image,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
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
} from "@ant-design/icons";

import dayjs from "dayjs";
import { ia_acreditaciones } from "@/src/config";

const { Title, Text } = Typography;
const { Dragger } = Upload;

const API_URL = ia_acreditaciones;
const MAX_SIZE = 10 * 1024 * 1024;
const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];

const formatoMoneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

const validarMovimiento = (item) => {
  const errores = [];

  if (
    !item.fecha ||
    !/^\d{4}-\d{2}-\d{2}$/.test(item.fecha) ||
    !dayjs(item.fecha, "YYYY-MM-DD", true).isValid()
  ) {
    errores.push("Fecha inválida");
  }

  if (
    typeof item.monto !== "string" ||
    !/^\d+(\.\d{1,6})?$/.test(item.monto) ||
    !Number.isFinite(Number(item.monto)) ||
    Number(item.monto) <= 0
  ) {
    errores.push("Importe inválido");
  }

  if (item.tipo_movimiento !== "ACREDITACION") {
    errores.push("El movimiento no está clasificado como acreditación");
  }

  return errores;
};

const normalizarRespuesta = (respuesta) => {
  const data = respuesta?.data ?? respuesta;

  if (!data || !Array.isArray(data.movimientos)) {
    throw new Error("El servidor devolvió una respuesta inválida");
  }

  return {
    banco_detectado: data.banco_detectado ?? null,
    observaciones: Array.isArray(data.observaciones)
      ? data.observaciones
      : [],
    movimientos: data.movimientos.map((item, index) => ({
      ...item,
      key: `movimiento-${index}`,
      fila: item.fila ?? index + 1,
      fecha: item.fecha ?? null,
      monto: item.monto == null ? null : String(item.monto),
      referencia: item.referencia ?? null,
      descripcion: item.descripcion ?? null,
      advertencias: Array.isArray(item.advertencias)
        ? item.advertencias
        : [],
    })),
  };
};

export default function AnalisisAcreditacionesPage() {
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analizando, setAnalizando] = useState(false);

  const [resultado, setResultado] = useState(null);
  const [movimientos, setMovimientos] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);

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
  };

  const seleccionarArchivo = (file) => {
    if (!TIPOS_PERMITIDOS.includes(file.type)) {
      message.error("Solo se permiten imágenes JPG, PNG o WEBP");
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
    if (!archivo) {
      message.warning("Selecciona una imagen");
      return;
    }

    const formData = new FormData();
    formData.append("imagen", archivo);

    setAnalizando(true);
    limpiarResultados();

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      const json = await response.json();

      alert(JSON.stringify(json))

      if (!response.ok || json.success === false) {
        throw new Error(json.message || "Error al analizar la imagen");
      }

      const datos = normalizarRespuesta(json);

      setResultado(datos);
      setMovimientos(datos.movimientos);

      const validos = datos.movimientos
        .filter(
          (item) =>
            validarMovimiento(item).length === 0 &&
            item.advertencias.length === 0 &&
            item.confianza === "alta"
        )
        .map((item) => item.key);

      setSeleccionados(validos);

      message.success("Análisis finalizado");
    } catch (error) {
      message.error(error.message);
    } finally {
      setAnalizando(false);
    }
  };

  const actualizarMovimiento = (key, campo, valor) => {
    setMovimientos((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, [campo]: valor } : item
      )
    );
  };

  const movimientosValidos = useMemo(
    () =>
      movimientos.filter(
        (item) => validarMovimiento(item).length === 0
      ),
    [movimientos]
  );

  const seleccionadosValidos = useMemo(
    () =>
      movimientosValidos.filter((item) =>
        seleccionados.includes(item.key)
      ),
    [movimientosValidos, seleccionados]
  );

  const totalSeleccionado = useMemo(
    () =>
      seleccionadosValidos.reduce(
        (total, item) => total + Number(item.monto),
        0
      ),
    [seleccionadosValidos]
  );

  const columns = [
    {
      title: "Fila",
      dataIndex: "fila",
      width: 65,
    },
    {
      title: "Fecha",
      dataIndex: "fecha",
      width: 155,
      render: (fecha, record) => (
        <DatePicker
          size="small"
          format="DD/MM/YYYY"
          value={
            fecha && dayjs(fecha, "YYYY-MM-DD", true).isValid()
              ? dayjs(fecha)
              : null
          }
          onChange={(value) =>
            actualizarMovimiento(
              record.key,
              "fecha",
              value ? value.format("YYYY-MM-DD") : null
            )
          }
        />
      ),
    },
    {
      title: "Importe",
      dataIndex: "monto",
      width: 155,
      render: (monto, record) => (
        <Input
          size="small"
          value={monto ?? ""}
          placeholder="0.00"
          onChange={(e) =>
            actualizarMovimiento(
              record.key,
              "monto",
              e.target.value
            )
          }
        />
      ),
    },
    {
      title: "Referencia",
      dataIndex: "referencia",
      width: 160,
      render: (referencia, record) => (
        <Input
          size="small"
          value={referencia ?? ""}
          onChange={(e) =>
            actualizarMovimiento(
              record.key,
              "referencia",
              e.target.value
            )
          }
        />
      ),
    },
    {
      title: "Descripción",
      dataIndex: "descripcion",
      width: 210,
      render: (descripcion, record) => (
        <Input
          size="small"
          value={descripcion ?? ""}
          onChange={(e) =>
            actualizarMovimiento(
              record.key,
              "descripcion",
              e.target.value
            )
          }
        />
      ),
    },
    {
      title: "Tipo",
      dataIndex: "tipo_movimiento",
      width: 175,
      render: (tipo, record) => (
        <Select
          size="small"
          style={{ width: "100%" }}
          value={tipo}
          onChange={(value) =>
            actualizarMovimiento(
              record.key,
              "tipo_movimiento",
              value
            )
          }
          options={[
            "ACREDITACION",
            "TRANSFERENCIA",
            "DEPOSITO",
            "DEBITO",
            "DESCONOCIDO",
          ].map((value) => ({ label: value, value }))}
        />
      ),
    },
    {
      title: "Validación",
      key: "validacion",
      width: 220,
      render: (_, record) => {
        const errores = validarMovimiento(record);
        const advertencias = record.advertencias || [];

        if (errores.length) {
          return (
            <Text type="danger" title={errores.join("; ")}>
              <WarningOutlined /> {errores.join(", ")}
            </Text>
          );
        }

        if (advertencias.length || record.confianza !== "alta") {
          return (
            <Tag color="orange" title={advertencias.join("; ")}>
              Revisar
            </Tag>
          );
        }

        return (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            Válido
          </Tag>
        );
      },
    },
  ];

  const exportarSeleccion = () => {
    if (!seleccionadosValidos.length) {
      message.warning("No hay movimientos válidos seleccionados");
      return;
    }

    const datos = {
      banco_detectado: resultado?.banco_detectado,
      movimientos: seleccionadosValidos.map(
        ({ key, advertencias, confianza, ...item }) => item
      ),
    };

    const blob = new Blob(
      [JSON.stringify(datos, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "acreditaciones-revisadas.json";
    enlace.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: 16 }}>
      <Title level={3}>
        <ScanOutlined /> Análisis de acreditaciones bancarias
      </Title>

      <Text type="secondary">
        Importa una fotografía, revisa los movimientos detectados
        y valida la información antes de registrarla.
      </Text>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={10}>
          <Card title="Imagen bancaria">
            <Dragger
              accept="image/jpeg,image/png,image/webp"
              maxCount={1}
              beforeUpload={seleccionarArchivo}
              fileList={
                archivo
                  ? [{ uid: "1", name: archivo.name, status: "done" }]
                  : []
              }
              onRemove={() => {
                setArchivo(null);
                limpiarResultados();
              }}
              disabled={analizando}
            >
              <p className="ant-upload-drag-icon">
                <CloudUploadOutlined />
              </p>
              <p>Seleccionar o arrastrar una fotografía</p>
              <Text type="secondary">
                JPG, PNG o WEBP. Máximo 10 MB.
              </Text>
            </Dragger>

            {preview && (
              <div style={{ marginTop: 20, textAlign: "center" }}>
                <Image
                  src={preview}
                  alt="Fotografía bancaria"
                  style={{
                    maxHeight: 400,
                    objectFit: "contain",
                  }}
                />
              </div>
            )}

            <Button
              type="primary"
              block
              size="large"
              icon={<ScanOutlined />}
              loading={analizando}
              disabled={!archivo}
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
                      children:
                        resultado.banco_detectado || "No identificado",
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
            >
              Reanalizar
            </Button>
          }
        >
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="Revisión obligatoria"
            description="Verifica los movimientos contra la fotografía. La validación no comprueba duplicados existentes en MySQL."
          />

          <Table
            rowKey="key"
            columns={columns}
            dataSource={movimientos}
            scroll={{ x: 1150 }}
            pagination={{ pageSize: 10 }}
            rowSelection={{
              selectedRowKeys: seleccionados,
              onChange: setSeleccionados,
              getCheckboxProps: (record) => ({
                disabled: validarMovimiento(record).length > 0,
              }),
            }}
          />

          <Row
            justify="space-between"
            align="middle"
            gutter={[16, 16]}
          >
            <Col>
              <Statistic
                title="Total seleccionado"
                value={totalSeleccionado}
                formatter={() => formatoMoneda.format(totalSeleccionado)}
              />
            </Col>

            <Col>
              <Space>
                <Button
                  type="primary"
                  disabled={!seleccionadosValidos.length}
                  onClick={exportarSeleccion}
                >
                  Exportar selección validada
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>
      )}
    </div>
  );
}