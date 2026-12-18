"use client";

import React, { Children, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button, Layout, Menu, Typography } from "antd";

import {
  WalletOutlined,
  CreditCardOutlined,
  DollarOutlined,
  BankOutlined,
  AppstoreOutlined,
  InboxOutlined,
  TeamOutlined,
  TagsOutlined,
  ShopOutlined,
  LogoutOutlined,
  DashboardOutlined,
  TableOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { get, public_urls } from "@/src/urls";
import globals from "@/src/globals";

const { Sider } = Layout;
const { Text } = Typography;

const logout = () => {
  const _token = globals.getToken();

  fetch(get.logout + _token)
    .then((response) => response.json())
    .then((response) => {
      window.location.replace(public_urls.login);
    })
    .catch((err) => {
      console.log("error");
    });
};

// Configuración del menú
const menuItems = [
  {
    key: "/admin/a2/",
    icon: <DashboardOutlined />,
    label: (
      <Link href={public_urls.custom.delsol.index_min}>Panel Principal</Link>
    ),
  },
  /*{
    key: "/admin/cajas",
    icon: <BankOutlined />,
    label: <Link href={public_urls.custom.delsol.caja_min}>Cajas</Link>,
  },*/
  {
    key: "/admin/acreditaciones",
    icon: <DollarOutlined />,
    label: (
      <Link href={public_urls.custom.delsol.acreditaciones_min}>
        Acreditaciones
      </Link>
    ),
  },
  {
    key: "/admin/gastos",
    icon: <WalletOutlined />,
    label: <Link href={public_urls.custom.delsol.egresos_min}>Gastos</Link>,
  },
  {
    key: "tablas",
    icon: <TableOutlined />,
    label: "Tablas",
    children: [
      {
        key: "/admin/tarjetas",
        icon: <CreditCardOutlined />,
        label: <Link href={public_urls.custom.delsol.tarjetas_min}>Tarjetas</Link>,
      },
      {
        key: "/admin/conceptos_egreso",
        icon: <InfoCircleOutlined />,
        label: <Link href={public_urls.custom.delsol.conceptos_egreso_min}>Conceptos Egreso</Link>,
      },
      {
        key: "/admin/cuentas_bancarias",
        icon: <InfoCircleOutlined />,
        label: <Link href={public_urls.custom.delsol.cuentas_bancarias_min}>Cuentas Bancarias</Link>,
      },
      {
        key: "/admin/bancos",
        icon: <BankOutlined />,
        label: <Link href={public_urls.custom.delsol.bancos_min}>Bancos</Link>,
      },
    ],
  },
  /*{
    key: "/admin/gastos",
    icon: <WalletOutlined />,
    label: <Link href={public_urls.custom.delsol.ventas_min}>Ventas</Link>,
  },*/

  {
    key: "/admin/gastos",

    label: (
      <Button
        danger
        icon={<LogoutOutlined />}
        size="small"
        type="link"
        onClick={logout}
      >
        Salir
      </Button>
    ),
  },
];

const getSection = (pathname) => {
  if (
    pathname.startsWith("/admin/cajas") ||
    pathname.startsWith("/admin/acreditaciones") ||
    pathname.startsWith("/admin/gastos") ||
    pathname.startsWith("/admin/tarjetas")
  ) {
    return "finanzas";
  }

  if (
    pathname.startsWith("/admin/stock") ||
    pathname.startsWith("/admin/proveedores")
  ) {
    return "inventario";
  }

  if (
    pathname.startsWith("/admin/clientes") ||
    pathname.startsWith("/admin/listas-precios")
  ) {
    return "comercial";
  }

  return null;
};

export default function MenuAdministrativo() {
  const pathname = usePathname() || "";

  const [collapsed, setCollapsed] = useState(false);
  const [openKeys, setOpenKeys] = useState([]);

  const [selectedKey, setSelectedKey] = useState(null);

  useEffect(() => {
    const section = getSection(pathname);

    setOpenKeys(section ? [section] : []);
  }, [pathname]);

  const handleOpenChange = (keys) => {
    const rootKeys = ["finanzas", "inventario", "comercial"];

    const latestOpenKey = keys.find((key) => !openKeys.includes(key));

    if (latestOpenKey && rootKeys.includes(latestOpenKey)) {
      setOpenKeys([latestOpenKey]);
    } else {
      setOpenKeys(keys);
    }
  };

  // Permite resaltar también rutas internas,
  // por ejemplo /admin/clientes/123.
  /*
  const rutas = menuItems.flatMap((item) =>
    item.children.map((child) => child.key),
  );

  const selectedKey = rutas
    .filter((ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`))
    .sort((a, b) => b.length - a.length)[0];
*/
  return (
    <Sider
      width={250}
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      theme="light"
      style={{
        minHeight: "100vh",
        borderRight: "1px solid #f0f0f0",
      }}
    >
      <div
        style={{
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 12,
        }}
      >
        {collapsed ? (
          <ShopOutlined
            style={{
              fontSize: 24,
              color: "#1677ff",
            }}
          />
        ) : (
          <Text
            strong
            style={{
              fontSize: 16,
              color: "#1677ff",
            }}
          >
            Panel Administrativo
          </Text>
        )}
      </div>

      <Menu
        mode="inline"
        theme="light"
        items={menuItems}
        selectedKeys={selectedKey ? [selectedKey] : []}
        openKeys={collapsed ? [] : openKeys}
        onOpenChange={handleOpenChange}
        style={{
          borderRight: 0,
        }}
      />
    </Sider>
  );
}
