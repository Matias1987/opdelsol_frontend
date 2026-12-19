import React, { useMemo } from "react";
import {
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Row,
  Col,
  Card,
  Button,
  Space,
  Typography,
  Divider,
  Alert,
} from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  BankOutlined,
  CreditCardOutlined,
} from "@ant-design/icons";

const { TextArea } = Input;
const { Text } = Typography;

const TIPOS_ORIGEN = {
  TARJETA: "TARJETA",
  OBRA_SOCIAL: "OBRA_SOCIAL",
};

const MEDIOS_PAGO = {
  TRANSFERENCIA: "TRANSFERENCIA",
  CHEQUE: "CHEQUE",
};

const CAMPOS_CHEQUE = [
  "numero_cheque",
  "tipo_cheque",
  "banco_emisor",
  "titular",
  "cuit_librador",
  "fecha_emision",
  "fecha_pago",
];

const normalizarMonto = (valor) => {
  const numero = Number(valor);

  if (!Number.isFinite(numero) || numero < 0) {
    return 0;
  }

  return Math.round(numero * 100);
};

const formatearMoneda = (centavos) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(centavos / 100);

const FormularioAcreditacion = ({
  form,
  tipoOrigen = TIPOS_ORIGEN.TARJETA,
  cuentas = [],
  tarjetas = [],
  obrasSociales = [],
  loadingCatalogos = false,
  onFinish,
}) => {
  const esObraSocial = tipoOrigen === TIPOS_ORIGEN.OBRA_SOCIAL;

  const monto = Form.useWatch("monto", form);
  const pagos = Form.useWatch("pagos", form) || [];

  const resumen = useMemo(() => {
    const montoTotal = normalizarMonto(monto);

    let totalTransferencias = 0;
    let totalCheques = 0;
    let cantidadTransferencias = 0;
    let cantidadCheques = 0;

    pagos.forEach((pago) => {
      if (!pago) return;

      const importe = normalizarMonto(pago.monto);

      switch (pago.medio_pago) {
        case MEDIOS_PAGO.TRANSFERENCIA:
          totalTransferencias += importe;
          cantidadTransferencias++;
          break;

        case MEDIOS_PAGO.CHEQUE:
          totalCheques += importe;
          cantidadCheques++;
          break;

        default:
          break;
      }
    });

    const totalPagos = totalTransferencias + totalCheques;
    const diferencia = montoTotal - totalPagos;

    return {
      montoTotal,
      totalTransferencias,
      totalCheques,
      cantidadTransferencias,
      cantidadCheques,
      totalPagos,
      diferencia,
      coincide:
        montoTotal > 0 &&
        diferencia === 0 &&
        pagos.length > 0 &&
        pagos.every((pago) =>
          [MEDIOS_PAGO.TRANSFERENCIA, MEDIOS_PAGO.CHEQUE].includes(
            pago?.medio_pago,
          ),
        ),
    };
  }, [monto, pagos]);

  const handleValuesChange = (changedValues) => {
    if (!changedValues.pagos) return;

    const pagosActuales = form.getFieldValue("pagos") || [];

    const pagosLimpios = pagosActuales.map((pago) => {
      if (!pago) return pago;

      if (pago.medio_pago === MEDIOS_PAGO.TRANSFERENCIA) {
        const { cheque, ...resto } = pago;
        return resto;
      }

      if (pago.medio_pago === MEDIOS_PAGO.CHEQUE) {
        const { fk_cuenta_bancaria, ...resto } = pago;
        return resto;
      }

      return pago;
    });

    // Solo actualiza si existen campos incompatibles.
    const requiereLimpieza = pagosActuales.some(
      (pago) =>
        (pago?.medio_pago === MEDIOS_PAGO.TRANSFERENCIA &&
          pago.cheque !== undefined) ||
        (pago?.medio_pago === MEDIOS_PAGO.CHEQUE &&
          pago.fk_cuenta_bancaria !== undefined),
    );

    if (requiereLimpieza) {
      form.setFieldValue("pagos", pagosLimpios);
    }
  };

  const handleFinish = (values) => {
    const montoTotal = normalizarMonto(values.monto);

    const totalPagos = (values.pagos || []).reduce(
      (total, pago) => total + normalizarMonto(pago.monto),
      0,
    );

    if (!values.pagos?.length || montoTotal <= 0 || montoTotal !== totalPagos) {
      return;
    }

    const pagosNormalizados = values.pagos.map((pago) => {
      if (pago.medio_pago === MEDIOS_PAGO.CHEQUE) {
        return {
          medio_pago: MEDIOS_PAGO.CHEQUE,
          monto: pago.monto,
          cheque: {
            ...pago.cheque,
            fecha_emision: pago.cheque.fecha_emision.format("YYYY-MM-DD"),
            fecha_pago: pago.cheque.fecha_pago.format("YYYY-MM-DD"),
          },
        };
      }

      return {
        medio_pago: MEDIOS_PAGO.TRANSFERENCIA,
        monto: pago.monto,
        fk_cuenta_bancaria: pago.fk_cuenta_bancaria,
      };
    });

    const payload = {
      ...values,
      tipo_origen: tipoOrigen,
      fecha: values.fecha.format("YYYY-MM-DD"),
      fk_tarjeta: esObraSocial ? null : values.fk_tarjeta,
      fk_obra_social: esObraSocial ? values.fk_obra_social : null,
      pagos: pagosNormalizados,
    };

    onFinish?.(payload);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      onValuesChange={handleValuesChange}
      initialValues={{
        pagos: [
          {
            medio_pago: MEDIOS_PAGO.TRANSFERENCIA,
          },
        ],
      }}
    >
      <Divider orientation="left">Datos de la acreditación</Divider>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            label="Fecha"
            name="fecha"
            rules={[
              {
                required: true,
                message: "Seleccione una fecha",
              },
            ]}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item
            label="Monto total"
            name="monto"
            rules={[
              {
                required: true,
                message: "Ingrese el monto",
              },
              {
                type: "number",
                min: 0.01,
                message: "El monto debe ser mayor a cero",
              },
            ]}
          >
            <InputNumber
              min={0.01}
              precision={2}
              controls={false}
              addonBefore="$"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>
      </Row>

      {esObraSocial ? (
        <Form.Item
          label="Obra social"
          name="fk_obra_social"
          rules={[
            {
              required: true,
              message: "Seleccione una obra social",
            },
          ]}
        >
          <Select
            showSearch
            loading={loadingCatalogos}
            optionFilterProp="label"
            options={obrasSociales.map((obra) => ({
              value: obra.idobrasocial,
              label: obra.nombre,
            }))}
          />
        </Form.Item>
      ) : (
        <Form.Item
          label="Tarjeta"
          name="fk_tarjeta"
          rules={[
            {
              required: true,
              message: "Seleccione una tarjeta",
            },
          ]}
        >
          <Select
            showSearch
            loading={loadingCatalogos}
            optionFilterProp="label"
            options={tarjetas.map((tarjeta) => ({
              value: tarjeta.idtarjeta,
              label: tarjeta.nombre,
            }))}
          />
        </Form.Item>
      )}

      <Divider orientation="left">Detalle de pagos</Divider>

      <Form.List
        name="pagos"
        rules={[
          {
            validator: async (_, pagos) => {
              if (!pagos || pagos.length === 0) {
                throw new Error("Debe agregar al menos un medio de pago");
              }

              if (!esObraSocial && pagos.length !== 1) {
                throw new Error("Las tarjetas admiten una única transferencia");
              }

              if (
                !esObraSocial &&
                pagos.some(
                  (pago) => pago?.medio_pago !== MEDIOS_PAGO.TRANSFERENCIA,
                )
              ) {
                throw new Error("Las tarjetas solo admiten transferencias");
              }
            },
          },
        ]}
      >
        {(fields, { add, remove }, { errors }) => (
          <>
            {fields.map((field, index) => {
              const medio =
                pagos[index]?.medio_pago || MEDIOS_PAGO.TRANSFERENCIA;

              const esCheque = medio === MEDIOS_PAGO.CHEQUE;

              return (
                <Card
                  key={field.key}
                  size="small"
                  style={{
                    marginBottom: 16,
                    borderRadius: 8,
                  }}
                  title={
                    <Space>
                      {esCheque ? <CreditCardOutlined /> : <BankOutlined />}
                      <span>Pago {index + 1}</span>
                    </Space>
                  }
                  extra={
                    esObraSocial &&
                    fields.length > 1 && (
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => remove(field.name)}
                      >
                        Eliminar
                      </Button>
                    )
                  }
                >
                  <Row gutter={16}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        label="Medio de pago"
                        name={[field.name, "medio_pago"]}
                        rules={[
                          {
                            required: true,
                            message: "Seleccione un medio",
                          },
                        ]}
                      >
                        <Select
                          disabled={!esObraSocial}
                          options={[
                            {
                              value: MEDIOS_PAGO.TRANSFERENCIA,
                              label: "Transferencia bancaria",
                            },
                            ...(esObraSocial
                              ? [
                                  {
                                    value: MEDIOS_PAGO.CHEQUE,
                                    label: "Cheque",
                                  },
                                ]
                              : []),
                          ]}
                        />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12}>
                      <Form.Item
                        label="Importe"
                        name={[field.name, "monto"]}
                        rules={[
                          {
                            required: true,
                            message: "Ingrese el importe",
                          },
                          {
                            type: "number",
                            min: 0.01,
                            message: "El importe debe ser mayor a cero",
                          },
                        ]}
                      >
                        <InputNumber
                          min={0.01}
                          precision={2}
                          controls={false}
                          addonBefore="$"
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  {!esCheque && (
                    <Form.Item
                      label="Cuenta bancaria"
                      name={[field.name, "fk_cuenta_bancaria"]}
                      rules={[
                        {
                          required: true,
                          message: "Seleccione una cuenta bancaria",
                        },
                      ]}
                    >
                      <Select
                        showSearch
                        loading={loadingCatalogos}
                        optionFilterProp="label"
                        options={cuentas.map((cuenta) => ({
                          value: cuenta.id_cuenta_bancaria,
                          label: cuenta.alias,
                        }))}
                      />
                    </Form.Item>
                  )}

                  {esCheque && (
                    <>
                      <Divider orientation="left" plain>
                        Datos del cheque
                      </Divider>

                      <Row gutter={16}>
                        <Col xs={24} sm={12}>
                          <Form.Item
                            label="Número de cheque"
                            name={[field.name, "cheque", "numero_cheque"]}
                            rules={[
                              {
                                required: true,
                                message: "Ingrese el número",
                              },
                            ]}
                          >
                            <Input maxLength={30} />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                          <Form.Item
                            label="Tipo de cheque"
                            name={[field.name, "cheque", "tipo_cheque"]}
                            rules={[
                              {
                                required: true,
                                message: "Seleccione el tipo",
                              },
                            ]}
                          >
                            <Select
                              options={[
                                {
                                  value: "COMUN",
                                  label: "Común",
                                },
                                {
                                  value: "DIFERIDO",
                                  label: "Pago diferido",
                                },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Form.Item
                        label="Banco emisor"
                        name={[field.name, "cheque", "banco_emisor"]}
                        rules={[
                          {
                            required: true,
                            message: "Ingrese el banco emisor",
                          },
                        ]}
                      >
                        <Input />
                      </Form.Item>

                      <Row gutter={16}>
                        <Col xs={24} sm={12}>
                          <Form.Item
                            label="Fecha de emisión"
                            name={[field.name, "cheque", "fecha_emision"]}
                            rules={[
                              {
                                required: true,
                                message: "Seleccione la fecha",
                              },
                            ]}
                          >
                            <DatePicker
                              format="DD/MM/YYYY"
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                          <Form.Item
                            label="Fecha de pago"
                            name={[field.name, "cheque", "fecha_pago"]}
                            dependencies={[
                              ["pagos", field.name, "cheque", "fecha_emision"],
                            ]}
                            rules={[
                              {
                                required: true,
                                message: "Seleccione la fecha",
                              },
                              ({ getFieldValue }) => ({
                                validator(_, value) {
                                  const fechaEmision = getFieldValue([
                                    "pagos",
                                    field.name,
                                    "cheque",
                                    "fecha_emision",
                                  ]);

                                  if (
                                    !value ||
                                    !fechaEmision ||
                                    !value.isBefore(fechaEmision, "day")
                                  ) {
                                    return Promise.resolve();
                                  }

                                  return Promise.reject(
                                    new Error(
                                      "La fecha de pago no puede ser anterior a la emisión",
                                    ),
                                  );
                                },
                              }),
                            ]}
                          >
                            <DatePicker
                              format="DD/MM/YYYY"
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col xs={24} sm={12}>
                          <Form.Item
                            label="Titular / Librador"
                            name={[field.name, "cheque", "titular"]}
                            rules={[
                              {
                                required: true,
                                message: "Ingrese el titular",
                              },
                            ]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={12}>
                          <Form.Item
                            label="CUIT del librador"
                            name={[field.name, "cheque", "cuit_librador"]}
                          >
                            <Input maxLength={13} />
                          </Form.Item>
                        </Col>
                      </Row>
                    </>
                  )}
                </Card>
              );
            })}

            <Form.ErrorList errors={errors} />

            {esObraSocial && (
              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() =>
                  add({
                    medio_pago: MEDIOS_PAGO.TRANSFERENCIA,
                  })
                }
              >
                Agregar medio de pago
              </Button>
            )}
          </>
        )}
      </Form.List>

      <Card
        size="small"
        title="Resumen de acreditación"
        style={{
          marginTop: 20,
          marginBottom: 20,
          borderRadius: 8,
        }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <Card
              size="small"
              style={{
                backgroundColor: "#f0f5ff",
                borderColor: "#adc6ff",
                height: "100%",
              }}
            >
              <Space align="center">
                <BankOutlined
                  style={{
                    fontSize: 22,
                    color: "#1677ff",
                  }}
                />

                <div>
                  <Text type="secondary">Transferencias bancarias</Text>

                  <Typography.Title
                    level={4}
                    style={{
                      margin: "4px 0",
                      color: "#1677ff",
                    }}
                  >
                    {formatearMoneda(resumen.totalTransferencias)}
                  </Typography.Title>

                  <Text type="secondary">
                    {resumen.cantidadTransferencias}{" "}
                    {resumen.cantidadTransferencias === 1
                      ? "transferencia"
                      : "transferencias"}
                  </Text>
                </div>
              </Space>
            </Card>
          </Col>

          {esObraSocial && (
            <Col xs={24} sm={12}>
              <Card
                size="small"
                style={{
                  backgroundColor: "#f6ffed",
                  borderColor: "#b7eb8f",
                  height: "100%",
                }}
              >
                <Space align="center">
                  <CreditCardOutlined
                    style={{
                      fontSize: 22,
                      color: "#389e0d",
                    }}
                  />

                  <div>
                    <Text type="secondary">Cheques recibidos</Text>

                    <Typography.Title
                      level={4}
                      style={{
                        margin: "4px 0",
                        color: "#389e0d",
                      }}
                    >
                      {formatearMoneda(resumen.totalCheques)}
                    </Typography.Title>

                    <Text type="secondary">
                      {resumen.cantidadCheques}{" "}
                      {resumen.cantidadCheques === 1 ? "cheque" : "cheques"}
                    </Text>
                  </div>
                </Space>
              </Card>
            </Col>
          )}
        </Row>

        <Divider style={{ margin: "20px 0" }} />

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Text type="secondary">Importe de la acreditación</Text>

            <Typography.Title level={5}>
              {formatearMoneda(resumen.montoTotal)}
            </Typography.Title>
          </Col>

          <Col xs={24} sm={8}>
            <Text type="secondary">Total distribuido</Text>

            <Typography.Title level={5}>
              {formatearMoneda(resumen.totalPagos)}
            </Typography.Title>
          </Col>

          <Col xs={24} sm={8}>
            <Text type="secondary">Diferencia</Text>

            <Typography.Title
              level={5}
              style={{
                color: resumen.diferencia === 0 ? "#389e0d" : "#cf1322",
              }}
            >
              {formatearMoneda(resumen.diferencia)}
            </Typography.Title>
          </Col>
        </Row>

        <Alert
          style={{ marginTop: 16 }}
          type={resumen.coincide ? "success" : "warning"}
          showIcon
          message={
            resumen.coincide
              ? "Los importes coinciden correctamente"
              : "Los importes no coinciden"
          }
          description={
            resumen.coincide
              ? undefined
              : "La suma de los medios de pago debe coincidir con el importe total de la acreditación."
          }
        />
      </Card>

      <Divider />

      <Form.Item label="Referencia" name="referencia">
        <Input />
      </Form.Item>

      <Form.Item label="Observaciones" name="observaciones">
        <TextArea rows={4} />
      </Form.Item>

      <Button
        type="primary"
        htmlType="submit"
        block
        disabled={!resumen.coincide}
      >
        Guardar acreditación
      </Button>
    </Form>
  );
};

export default FormularioAcreditacion;
