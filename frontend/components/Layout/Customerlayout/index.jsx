// frontend/components/Layout/Customerlayout/index.jsx
import React, { useState, useMemo } from "react";
import {
  BranchesOutlined,
  DashboardOutlined,
  DollarCircleOutlined,
  GiftOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { Button, Layout, Menu, theme } from "antd";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Cookies from "universal-cookie";

const cookies = new Cookies();
const { Header, Sider, Content } = Layout;

const Customerlayout = ({ children }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // logout logic
  const logoutFunc = () => {
    sessionStorage.removeItem("userInfo");
    cookies.remove("authToken", { path: "/" });
    navigate("/");
  };

  // menu items — customer-facing
  const items = useMemo(
    () => [
      {
        key: "/customer",
        icon: <DashboardOutlined />,
        label: <Link to="/customer">Dashboard</Link>,
      },
      {
        key: "/customer/transaction",
        icon: <BranchesOutlined />,
        label: <Link to="/customer/transaction">Transaction</Link>,
      },
      {
        key: "/customer/logout",
        icon: <LogoutOutlined />,
        label: (
          <Button
            type="text"
            className="!text-gray-300 !font-semibold"
            onClick={logoutFunc}
          >
            Logout
          </Button>
        ),
      },
      {
        key: "/customer/branding",
        icon: <GiftOutlined />,
        label: <Link to="/customer/branding">Branding</Link>,
      },
      {
        key: "/customer/branch",
        icon: <BranchesOutlined />,
        label: <Link to="/customer/branch">Branch</Link>,
      },
      {
        key: "/customer/currency",
        icon: <DollarCircleOutlined />,
        label: <Link to="/customer/currency">Currency</Link>,
      },
      {
        key: "/customer/new-customer",
        icon: <UserOutlined />,
        label: <Link to="/customer/new-customer">New customer</Link>,
      },
    ],
    []
  );

  const [collapsed, setCollapsed] = useState(false);

  const selectedKey =
    items.find((i) => pathname === i.key || pathname.startsWith(i.key))?.key ??
    "/customer";

  // Ant Design theme token
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <Layout className="!min-h-screen">
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div className="demo-logo-vertical" />
        <Menu theme="dark" mode="inline" selectedKeys={[selectedKey]} items={items} />
      </Sider>

      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed((c) => !c)}
            style={{
              fontSize: "16px",
              width: 64,
              height: 64,
            }}
          />
        </Header>

        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default Customerlayout;
