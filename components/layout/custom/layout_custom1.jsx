import { get, public_urls } from "@/src/urls";
import { Button, Layout } from "antd";
import { useEffect, useState } from "react";
import globals from "@/src/globals";
import MenuFoldOutlined from "@ant-design/icons/MenuFoldOutlined";
import MenuUnfoldOutlined from "@ant-design/icons/MenuUnfoldOutlined";

import MenuAdministrativo from "./menu_custom1";
import { useUserStatus } from "@/components/providers/UserContext";
const { Header } = Layout;

export default function LayoutCustom1({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const { userLogedIn } = useUserStatus();
  const { Content } = Layout;

  useEffect(() => {
    if (!userLogedIn) {
      window.location.replace(public_urls.login);
    }
    if (!(globals.esUsuarioAdmin() || globals.esUsuarioAdminMin())) {
      window.location.replace(public_urls.modo);
    }
  }, [userLogedIn]);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <MenuAdministrativo collapsed={collapsed} />
      <Layout>
        <Content
          style={{
            padding: 24,
            background: "#f5f5f5",
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
