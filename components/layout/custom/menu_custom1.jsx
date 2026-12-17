"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Layout, Menu, Typography } from "antd";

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
} from "@ant-design/icons";

const { Sider } = Layout;
const { Text } = Typography;

// Configuración del menú
const menuItems = [
  {
    key: "finanzas",
    icon: <WalletOutlined />,
    label: "Finanzas",
    children: [
      {
        key: "/admin/cajas",
        icon: <BankOutlined />,
        label: <Link href="/admin/cajas">Cajas</Link>,
      },
      {
        key: "/admin/acreditaciones",
        icon: <DollarOutlined />,
        label: (
          <Link href="/admin/acreditaciones">
            Acreditaciones
          </Link>
        ),
      },
      {
        key: "/admin/gastos",
        icon: <WalletOutlined />,
        label: <Link href="/admin/gastos">Gastos</Link>,
      },
      {
        key: "/admin/tarjetas",
        icon: <CreditCardOutlined />,
        label: <Link href="/admin/tarjetas">Tarjetas</Link>,
      },
    ],
  },

  {
    key: "comercial",
    icon: <TagsOutlined />,
    label: "Comercial",
    children: [
      {
        key: "/admin/clientes",
        icon: <TeamOutlined />,
        label: <Link href="/admin/clientes">Clientes</Link>,
      },
      {
        key: "/admin/listas-precios",
        icon: <TagsOutlined />,
        label: (
          <Link href="/admin/listas-precios">
            Listas de precios
          </Link>
        ),
      },
    ],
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

  useEffect(() => {
    const section = getSection(pathname);

    setOpenKeys(section ? [section] : []);
  }, [pathname]);

  const handleOpenChange = (keys) => {
    const rootKeys = [
      "finanzas",
      "inventario",
      "comercial",
    ];

    const latestOpenKey = keys.find(
      (key) => !openKeys.includes(key)
    );

    if (latestOpenKey && rootKeys.includes(latestOpenKey)) {
      setOpenKeys([latestOpenKey]);
    } else {
      setOpenKeys(keys);
    }
  };

  // Permite resaltar también rutas internas,
  // por ejemplo /admin/clientes/123.
  const rutas = menuItems.flatMap((item) =>
    item.children.map((child) => child.key)
  );

  const selectedKey = rutas
    .filter(
      (ruta) =>
        pathname === ruta ||
        pathname.startsWith(`${ruta}/`)
    )
    .sort((a, b) => b.length - a.length)[0];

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
