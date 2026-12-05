import React, { useMemo, useState } from "react";
import {
  Form,
  Input,
  Button,
  Card,
  Space,
  Row,
  Col,
  InputNumber,
  Divider,
  Typography,
  Table,
  message,
  Upload,
} from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";

const { Text } = Typography;

import {
  UploadOutlined,
  DownloadOutlined,
  SaveOutlined,
  FolderOpenOutlined,
} from "@ant-design/icons";

import { useEffect } from "react";

function createNode() {
  return {
    id: crypto.randomUUID(),
    prefijo: "",
    desde: 0,
    hasta: 0,
    paso: 1,
    decimales: 0,
    children: [],
  };
}

function formatNumber(value, decimals) {
  const formatted = Number(value).toFixed(decimals);

  if (Number(value) > 0) {
    return `+${formatted}`;
  }

  return formatted;
}

function buildValues(node) {
  const values = [];

  const desde = Number(node.desde);
  const hasta = Number(node.hasta);
  const paso = Math.abs(Number(node.paso));

  if (!paso) {
    return values;
  }

  if (desde <= hasta) {
    for (let current = desde; current <= hasta + 0.000001; current += paso) {
      values.push(formatNumber(current, node.decimales));
    }
  } else {
    for (let current = desde; current >= hasta - 0.000001; current -= paso) {
      values.push(formatNumber(current, node.decimales));
    }
  }

  return values;
}

function buildFromNode(node, currentText) {
  const values = buildValues(node);

  const result = [];

  for (const value of values) {
    const nodeText = currentText + node.prefijo + value;

    if (node.children && node.children.length) {
      let partial = [nodeText];

      for (const child of node.children) {
        const next = [];

        for (const p of partial) {
          next.push(...buildFromNode(child, p));
        }

        partial = next;
      }

      result.push(...partial);
    } else {
      result.push(nodeText);
    }
  }

  return result;
}

function generateCodes(prefix, dimensions) {
  let result = [prefix];

  for (const dimension of dimensions) {
    const next = [];

    for (const current of result) {
      next.push(...buildFromNode(dimension, current));
    }

    result = next;
  }

  return result;
}

function updateNode(nodes, nodeId, updater) {
  return nodes.map((node) => {
    if (node.id === nodeId) {
      return updater(node);
    }

    return {
      ...node,
      children: updateNode(node.children || [], nodeId, updater),
    };
  });
}

function removeNode(nodes, nodeId) {
  return nodes
    .filter((n) => n.id !== nodeId)
    .map((node) => ({
      ...node,
      children: removeNode(node.children || [], nodeId),
    }));
}

function DimensionNode({ node, level, onChange, onDelete, onAddChild }) {
  return (
    <Card
      size="small"
      style={{
        marginBottom: 12,
        marginLeft: level * 30,
      }}
    >
      <Row gutter={8}>
        <Col span={4}>
          <Input
            placeholder="Prefijo"
            value={node.prefijo}
            onChange={(e) =>
              onChange(node.id, {
                prefijo: e.target.value,
              })
            }
          />
        </Col>

        <Col span={4}>
          <InputNumber
            style={{
              width: "100%",
            }}
            value={node.desde}
            onChange={(value) =>
              onChange(node.id, {
                desde: value,
              })
            }
          />
        </Col>

        <Col span={4}>
          <InputNumber
            style={{
              width: "100%",
            }}
            value={node.hasta}
            onChange={(value) =>
              onChange(node.id, {
                hasta: value,
              })
            }
          />
        </Col>

        <Col span={4}>
          <InputNumber
            min={0.0001}
            style={{
              width: "100%",
            }}
            value={node.paso}
            onChange={(value) =>
              onChange(node.id, {
                paso: value,
              })
            }
          />
        </Col>

        <Col span={3}>
          <InputNumber
            min={0}
            max={6}
            style={{
              width: "100%",
            }}
            value={node.decimales}
            onChange={(value) =>
              onChange(node.id, {
                decimales: value,
              })
            }
          />
        </Col>

        <Col span={5}>
          <Space>
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              onClick={() => onAddChild(node.id)}
            >
              Subrango
            </Button>

            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => onDelete(node.id)}
            />
          </Space>
        </Col>
      </Row>

      {(node.children || []).map((child) => (
        <DimensionNode
          key={child.id}
          node={child}
          level={level + 1}
          onChange={onChange}
          onDelete={onDelete}
          onAddChild={onAddChild}
        />
      ))}
    </Card>
  );
}

export default function CodigoGeneratorForm() {
  const [prefijoBase, setPrefijoBase] = useState("");

  const [dimensions, setDimensions] = useState([]);

  const generatedCodes = useMemo(() => {
    return generateCodes(prefijoBase, dimensions);
  }, [prefijoBase, dimensions]);

  const handleChangeNode = (nodeId, values) => {
    setDimensions((old) =>
      updateNode(old, nodeId, (node) => ({
        ...node,
        ...values,
      })),
    );
  };

  const handleDeleteNode = (nodeId) => {
    setDimensions((old) => removeNode(old, nodeId));
  };

  const handleAddChild = (parentId) => {
    setDimensions((old) =>
      updateNode(old, parentId, (node) => ({
        ...node,
        children: [...node.children, createNode()],
      })),
    );
  };

  const handleAddDimension = () => {
    setDimensions((old) => [...old, createNode()]);
  };

  const handleGenerate = () => {
    message.success(`${generatedCodes.length} códigos generados`);

    console.log(generatedCodes);
  };

  useEffect(() => {
    const saved = localStorage.getItem("codigo-generator");

    if (!saved) return;

    try {
      const parsed = JSON.parse(saved);

      setPrefijoBase(parsed.prefijoBase || "");

      setDimensions(parsed.dimensions || []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "codigo-generator",
      JSON.stringify({
        prefijoBase,
        dimensions,
      }),
    );
  }, [prefijoBase, dimensions]);

  const exportGeneratedCodes = () => {
    const csv = "codigo\n" + generatedCodes.join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "codigos.csv";

    link.click();
  };

  const importJson = (file) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target.result);

        setPrefijoBase(config.prefijoBase || "");

        setDimensions(config.dimensions || []);

        message.success("Configuración cargada");
      } catch {
        message.error("JSON inválido");
      }
    };

    reader.readAsText(file);

    return false;
  };

  const exportJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            prefijoBase,
            dimensions,
          },
          null,
          2,
        ),
      ],
      {
        type: "application/json",
      },
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "estructura_codigos.json";

    link.click();
  };

  const importStructureCsv = (file) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const text = e.target.result;

      const lines = text.split("\n").filter(Boolean);

      lines.shift();

      const map = {};

      lines.forEach((line) => {
        const [id, parentId, prefijo, desde, hasta, paso, decimales] =
          line.split(",");

        map[id] = {
          id,
          prefijo,
          desde: Number(desde),
          hasta: Number(hasta),
          paso: Number(paso),
          decimales: Number(decimales),
          parentId,
          children: [],
        };
      });

      const roots = [];

      Object.values(map).forEach((node) => {
        if (node.parentId && map[node.parentId]) {
          map[node.parentId].children.push(node);
        } else {
          roots.push(node);
        }

        delete node.parentId;
      });

      setDimensions(roots);

      message.success("CSV importado");
    };

    reader.readAsText(file);

    return false;
  };

  const exportStructureCsv = () => {
    const rows = [
      ["id", "parentId", "prefijo", "desde", "hasta", "paso", "decimales"],
    ];

    const walk = (nodes, parentId = "") => {
      nodes.forEach((node) => {
        rows.push([
          node.id,
          parentId,
          node.prefijo,
          node.desde,
          node.hasta,
          node.paso,
          node.decimales,
        ]);

        walk(node.children || [], node.id);
      });
    };

    walk(dimensions);

    const csv = rows.map((row) => row.join(",")).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "estructura_codigos.csv";

    link.click();
  };

  return (
    <div
      style={{
        padding: 20,
      }}
    >
      <Card title="Generador de Códigos">
        <Form layout="vertical">
          <Form.Item label="Prefijo base">
            <Input
              value={prefijoBase}
              onChange={(e) => setPrefijoBase(e.target.value)}
            />
          </Form.Item>

          <Divider />

          <Space
            direction="vertical"
            style={{
              width: "100%",
            }}
          >
            {dimensions.map((node) => (
              <DimensionNode
                key={node.id}
                node={node}
                level={0}
                onChange={handleChangeNode}
                onDelete={handleDeleteNode}
                onAddChild={handleAddChild}
              />
            ))}

            <Button
              type="dashed"
              block
              icon={<PlusOutlined />}
              onClick={handleAddDimension}
            >
              Agregar dimensión
            </Button>
          </Space>

          <Divider />

          <Row>
            <Col span={24}>
              <Text strong>Total de códigos: {generatedCodes.length}</Text>
            </Col>
          </Row>

          <Divider />

          <Button type="primary" onClick={handleGenerate}>
            Generar
          </Button>
        </Form>
      </Card>

      <Divider />

      <Space
        wrap
        style={{
          marginBottom: 16,
        }}
      >
        <Button icon={<DownloadOutlined />} onClick={exportGeneratedCodes}>
          Exportar códigos
        </Button>

        <Button icon={<SaveOutlined />} onClick={exportStructureCsv}>
          Exportar CSV
        </Button>

        <Button icon={<SaveOutlined />} onClick={exportJson}>
          Exportar JSON
        </Button>

        <Upload
          beforeUpload={importStructureCsv}
          accept=".csv"
          showUploadList={false}
        >
          <Button icon={<UploadOutlined />}>Importar CSV</Button>
        </Upload>

        <Upload beforeUpload={importJson} accept=".json" showUploadList={false}>
          <Button icon={<FolderOpenOutlined />}>Importar JSON</Button>
        </Upload>
      </Space>

      <Table
        size="small"
        pagination={{
          pageSize: 20,
        }}
        rowKey={(record) => record.codigo}
        dataSource={generatedCodes.map((codigo) => ({
          codigo,
        }))}
        columns={[
          {
            title: "Código generado",
            dataIndex: "codigo",
          },
        ]}
      />
    </div>
  );
}
